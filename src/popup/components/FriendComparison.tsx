import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, RefreshCw, ChevronDown, ChevronUp, TrendingUp, Calendar, Award, Trophy } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, BarElement, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { UserProfile } from '../../services/leetcode.service';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

interface FriendData {
  username: string;
  profile: UserProfile | null;
  loading: boolean;
  error: string;
  expanded: boolean;
}

const FriendComparison: React.FC = () => {
  const [friends, setFriends] = useState<FriendData[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    setLoading(true);
    chrome.storage.sync.get(['friend_usernames'], async (result) => {
      const usernames: string[] = result.friend_usernames || [];
      
      const friendsData = await Promise.all(
        usernames.map(async (username) => {
          try {
            const response = await chrome.runtime.sendMessage({
              action: 'getUserProfile',
              username,
            });
            
            return {
              username,
              profile: response.success ? response.data : null,
              loading: false,
              error: response.success ? '' : 'Failed to load profile',
              expanded: false,
            };
          } catch (error: any) {
            return {
              username,
              profile: null,
              loading: false,
              error: error.message || 'Failed to load profile',
              expanded: false,
            };
          }
        })
      );

      setFriends(friendsData);
      setLoading(false);
    });
  };

  const addFriend = async () => {
    if (!newUsername.trim()) return;

    const existingFriend = friends.find((f) => f.username === newUsername);
    if (existingFriend) {
      alert('Friend already added!');
      return;
    }

    const newFriend: FriendData = {
      username: newUsername,
      profile: null,
      loading: true,
      error: '',
      expanded: false,
    };

    setFriends([...friends, newFriend]);
    setNewUsername('');

    
    const usernames = [...friends.map((f) => f.username), newUsername];
    chrome.storage.sync.set({ friend_usernames: usernames });

    
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'getUserProfile',
        username: newUsername,
      });

      setFriends((prev) =>
        prev.map((f) =>
          f.username === newUsername
            ? {
                ...f,
                profile: response.success ? response.data : null,
                loading: false,
                error: response.success ? '' : 'Failed to load profile',
              }
            : f
        )
      );
    } catch (error: any) {
      setFriends((prev) =>
        prev.map((f) =>
          f.username === newUsername
            ? { ...f, loading: false, error: error.message || 'Failed to load profile' }
            : f
        )
      );
    }
  };

  const removeFriend = (username: string) => {
    const updatedFriends = friends.filter((f) => f.username !== username);
    setFriends(updatedFriends);

    const usernames = updatedFriends.map((f) => f.username);
    chrome.storage.sync.set({ friend_usernames: usernames });
  };

  const toggleExpand = (username: string) => {
    setFriends((prev) =>
      prev.map((f) =>
        f.username === username ? { ...f, expanded: !f.expanded } : f
      )
    );
  };

  const forceRefreshAll = async () => {
    setRefreshing(true);
    
    
    chrome.storage.sync.get(['friend_usernames'], async (result) => {
      const usernames: string[] = result.friend_usernames || [];
      
      const keysToRemove: string[] = [];
      usernames.forEach((username) => {
        const statsKey = `leetcode_user_${username}`;
        const profileKey = `leetcode_profile_${username}`;
        keysToRemove.push(statsKey, `${statsKey}_timestamp`, profileKey, `${profileKey}_timestamp`);
      });
      
      if (keysToRemove.length > 0) {
        chrome.storage.local.remove(keysToRemove, async () => {
          await loadFriends();
          setRefreshing(false);
        });
      } else {
        setRefreshing(false);
      }
    });
  };

  const getContributionChart = (profile: UserProfile) => {
    
    const totalContributions = profile.contributions.reduce((sum, c) => sum + c.count, 0);
    console.log('Contribution data for', profile.realName, ':', {
      totalContributions,
      days: profile.contributions.length,
      sample: profile.contributions.slice(0, 5),
    });

    return {
      labels: profile.contributions.map((c) => {
        const date = new Date(c.date);
        return `${date.getMonth() + 1}/${date.getDate()}`;
      }),
      datasets: [
        {
          label: 'Submissions',
          data: profile.contributions.map((c) => c.count),
          borderColor: '#FFA116',
          backgroundColor: 'rgba(255, 161, 22, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    };
  };

  const getProblemDistribution = (profile: UserProfile) => {
    const easy = profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0;
    const medium = profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0;
    const hard = profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0;

    return {
      labels: ['Easy', 'Medium', 'Hard'],
      datasets: [
        {
          label: 'Problems Solved',
          data: [easy, medium, hard],
          backgroundColor: ['#00B8A3', '#FFC01E', '#EF4743'],
          borderWidth: 0,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `Submissions: ${context.parsed.y}`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#9ca3af',
          maxRotation: 45,
          minRotation: 45,
          font: {
            size: 10,
          },
        },
        grid: {
          color: '#374151',
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: '#9ca3af',
          stepSize: 1,
          precision: 0,
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#d1d5db',
        },
        grid: {
          display: false,
        },
      },
      y: {
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-leetcode-orange"></div>
          <p className="mt-4 text-gray-400">Loading friends...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
      <div className="card">
        <div className="flex items-center space-x-2 mb-3 md:mb-4">
          <Users className="text-leetcode-orange" size={18} />
          <h2 className="text-base md:text-lg font-bold">Friend Comparison</h2>
        </div>

        <div className="flex space-x-2 mb-3 md:mb-4">
          <input
            type="text"
            placeholder="Enter username"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addFriend()}
            className="input flex-1 text-sm"
          />
          <button onClick={addFriend} className="btn-primary px-2 md:px-3" aria-label="Add friend" title="Add friend">
            <Plus size={18} />
          </button>
          <button 
            onClick={forceRefreshAll} 
            disabled={refreshing}
            className="btn-secondary px-2 md:px-3" 
            aria-label="Force refresh all friends (clears cache)" 
            title="Force refresh all friends (clears 1-hour cache)"
          >
            <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>

        {friends.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Users size={48} className="mx-auto mb-2 opacity-50" />
            <p>No friends added yet</p>
            <p className="text-sm">Add LeetCode usernames to compare stats</p>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((friend) => (
              <div
                key={friend.username}
                className="bg-leetcode-darker border border-gray-700 rounded-lg overflow-hidden"
              >
                {}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-800 transition-colors"
                  onClick={() => !friend.loading && friend.profile && toggleExpand(friend.username)}
                >
                  <div className="flex items-center space-x-3 flex-1">
                    {friend.profile?.avatar && (
                      <img
                        src={friend.profile.avatar}
                        alt={friend.profile.realName || friend.username}
                        className="w-12 h-12 rounded-full border-2 border-leetcode-orange"
                      />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-lg">{friend.profile?.realName || friend.username}</p>
                      <p className="text-xs text-gray-400">@{friend.username}</p>
                    </div>
                  </div>

                  {friend.loading ? (
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-leetcode-orange"></div>
                  ) : friend.error ? (
                    <span className="text-xs text-red-400">{friend.error}</span>
                  ) : friend.profile ? (
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="text-leetcode-easy font-semibold">
                          {friend.profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0}E
                        </span>
                        <span className="text-leetcode-medium font-semibold">
                          {friend.profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0}M
                        </span>
                        <span className="text-leetcode-hard font-semibold">
                          {friend.profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0}H
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFriend(friend.username);
                        }}
                        className="text-red-400 hover:text-red-300 p-1"
                        aria-label="Remove friend"
                        title="Remove friend"
                      >
                        <Trash2 size={18} />
                      </button>
                      {friend.expanded ? (
                        <ChevronUp size={20} className="text-gray-400" />
                      ) : (
                        <ChevronDown size={20} className="text-gray-400" />
                      )}
                    </div>
                  ) : null}
                </div>

                {}
                {friend.expanded && friend.profile && (
                  <div className="border-t border-gray-700 p-4 space-y-4 animate-fadeIn">
                    {}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-leetcode-dark rounded-lg p-3 border border-gray-700">
                        <div className="flex items-center space-x-2 text-leetcode-orange mb-1">
                          <TrendingUp size={16} />
                          <span className="text-xs text-gray-400">Ranking</span>
                        </div>
                        <p className="text-lg font-bold">#{friend.profile.ranking.toLocaleString()}</p>
                      </div>
                      <div className="bg-leetcode-dark rounded-lg p-3 border border-gray-700">
                        <div className="flex items-center space-x-2 text-green-400 mb-1">
                          <Calendar size={16} />
                          <span className="text-xs text-gray-400">Streak</span>
                        </div>
                        <p className="text-lg font-bold">{friend.profile.streak} days</p>
                      </div>
                      <div className="bg-leetcode-dark rounded-lg p-3 border border-gray-700">
                        <div className="flex items-center space-x-2 text-blue-400 mb-1">
                          <Award size={16} />
                          <span className="text-xs text-gray-400">Reputation</span>
                        </div>
                        <p className="text-lg font-bold">{friend.profile.reputation}</p>
                      </div>
                    </div>

                    {}
                    {friend.profile.contestData && (
                      <div className="bg-leetcode-dark rounded-lg p-4 border border-gray-700">
                        <div className="flex items-center space-x-2 mb-3">
                          <Trophy className="text-yellow-500" size={16} />
                          <h4 className="text-sm font-semibold text-gray-300">Contest Stats</h4>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-xs text-gray-400">Rating</p>
                            <p className="text-lg font-bold text-yellow-500">
                              {friend.profile.contestData.contestRating}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Global Rank</p>
                            <p className="text-lg font-bold">
                              #{friend.profile.contestData.contestGlobalRanking.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Attended</p>
                            <p className="text-lg font-bold">{friend.profile.contestData.contestAttend}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400">Top %</p>
                            <p className="text-lg font-bold text-green-400">
                              {friend.profile.contestData.contestTopPercentage}%
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {}
                    <div className="bg-leetcode-dark rounded-lg p-4 border border-gray-700">
                      <h4 className="text-sm font-semibold mb-3 text-gray-300">Problem Distribution</h4>
                      <div className="chart-height-150">
                        <Bar data={getProblemDistribution(friend.profile)} options={barChartOptions} />
                      </div>
                    </div>

                    {}
                    <div className="bg-leetcode-dark rounded-lg p-4 border border-gray-700">
                      <h4 className="text-sm font-semibold mb-3 text-gray-300">
                        Contribution Activity (Last 30 Days)
                      </h4>
                      <div className="chart-height-180">
                        <Line data={getContributionChart(friend.profile)} options={chartOptions} />
                      </div>
                      <div className="flex justify-between mt-3 pt-3 border-t border-gray-700 text-xs">
                        <div>
                          <span className="text-gray-400">Total: </span>
                          <span className="text-white font-semibold">
                            {friend.profile.contributions.reduce((sum, c) => sum + c.count, 0)} submissions
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Active Days: </span>
                          <span className="text-white font-semibold">
                            {friend.profile.contributions.filter((c) => c.count > 0).length} / 30
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400">Avg/Day: </span>
                          <span className="text-white font-semibold">
                            {(friend.profile.contributions.reduce((sum, c) => sum + c.count, 0) / 30).toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {}
                    {friend.profile.recentSubmissions.length > 0 && (
                      <div className="bg-leetcode-dark rounded-lg p-4 border border-gray-700">
                        <h4 className="text-sm font-semibold mb-3 text-gray-300">Recent Submissions</h4>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {friend.profile.recentSubmissions.map((submission, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between bg-leetcode-darker rounded p-2 text-sm"
                            >
                              <div className="flex-1">
                                <a
                                  href={`https://leetcode.com/problems/${submission.titleSlug}/`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:underline"
                                >
                                  {submission.title}
                                </a>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(parseInt(submission.timestamp) * 1000).toLocaleDateString()} • {submission.lang}
                                </p>
                              </div>
                              <span className={`text-xs px-2 py-1 rounded ${
                                submission.statusDisplay === 'Accepted' 
                                  ? 'bg-green-600/20 text-green-400' 
                                  : 'bg-red-600/20 text-red-400'
                              }`}>
                                {submission.statusDisplay}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendComparison;
