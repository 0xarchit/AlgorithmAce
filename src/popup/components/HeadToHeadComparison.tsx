import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Award, Trophy, Flame, Calendar, Target, Users, Minus } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler, BarElement } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { UserProfile } from '../../services/leetcode.service';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const HeadToHeadComparison: React.FC = () => {
  const [myProfile, setMyProfile] = useState<UserProfile | null>(null);
  const [opponentUsername, setOpponentUsername] = useState('');
  const [opponentProfile, setOpponentProfile] = useState<UserProfile | null>(null);
  const [friends, setFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMyProfile();
    loadFriends();
  }, []);

  const loadMyProfile = async () => {
    chrome.storage.sync.get(['leetcode_username'], async (result) => {
      if (result.leetcode_username) {
        try {
          const response = await chrome.runtime.sendMessage({
            action: 'getUserProfile',
            username: result.leetcode_username,
          });
          if (response.success) {
            setMyProfile(response.data);
          }
        } catch (err: any) {
          console.error('Failed to load my profile:', err);
        }
      }
    });
  };

  const loadFriends = () => {
    chrome.storage.sync.get(['friend_usernames'], (result) => {
      setFriends(result.friend_usernames || []);
    });
  };

  const loadOpponent = async (username: string) => {
    if (!username.trim()) {
      setOpponentProfile(null);
      return;
    }

    setLoading(true);
    setError('');
    setOpponentUsername(username);

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'getUserProfile',
        username,
      });
      if (response.success) {
        setOpponentProfile(response.data);
      } else {
        setError('Failed to load opponent profile');
        setOpponentProfile(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load opponent profile');
      setOpponentProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const getTotalSolved = (profile: UserProfile) => {
    return profile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'All')?.count || 0;
  };

  const getContributionComparisonChart = () => {
    if (!myProfile || !opponentProfile) return null;

    return {
      labels: myProfile.contributions.map((c) => {
        const date = new Date(c.date);
        return `${date.getMonth() + 1}/${date.getDate()}`;
      }),
      datasets: [
        {
          label: myProfile.realName,
          data: myProfile.contributions.map((c) => c.count),
          borderColor: '#FFA116',
          backgroundColor: 'rgba(255, 161, 22, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: opponentProfile.realName,
          data: opponentProfile.contributions.map((c) => c.count),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
      ],
    };
  };

  const getProblemComparisonChart = () => {
    if (!myProfile || !opponentProfile) return null;

    const myEasy = myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0;
    const myMedium = myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0;
    const myHard = myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0;

    const oppEasy = opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0;
    const oppMedium = opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0;
    const oppHard = opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0;

    return {
      labels: ['Easy', 'Medium', 'Hard'],
      datasets: [
        {
          label: myProfile.realName,
          data: [myEasy, myMedium, myHard],
          backgroundColor: 'rgba(255, 161, 22, 0.8)',
          borderColor: '#FFA116',
          borderWidth: 1,
        },
        {
          label: opponentProfile.realName,
          data: [oppEasy, oppMedium, oppHard],
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: '#3B82F6',
          borderWidth: 1,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          color: '#9ca3af',
          font: {
            size: 11,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.dataset.label}: ${context.parsed.y}`;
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
            size: 9,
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
        display: true,
        position: 'top' as const,
        labels: {
          color: '#9ca3af',
          font: {
            size: 11,
          },
        },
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
        beginAtZero: true,
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };

  if (!myProfile) {
    return (
      <div className="p-4">
        <div className="card text-center">
          <p className="text-gray-400 mb-4">Set your LeetCode username in Settings to use this feature</p>
          <button
            onClick={() => {
              chrome.storage.local.set({ requested_view: 'settings' });
            }}
            className="btn-secondary"
          >
            Go to Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <Users className="text-leetcode-orange" size={20} />
          <h2 className="text-lg font-bold">Head-to-Head Comparison</h2>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Select opponent to compare with:
          </label>
          <div className="flex space-x-2">
            <select
              value={opponentUsername}
              onChange={(e) => loadOpponent(e.target.value)}
              className="input flex-1"
              disabled={loading}
              aria-label="Select opponent from friends list"
            >
              <option value="">-- Select a user --</option>
              {friends.map((friend) => (
                <option key={friend} value={friend}>
                  {friend}
                </option>
              ))}
            </select>
            <div className="text-gray-400 text-xs self-center">or</div>
            <input
              type="text"
              placeholder="Enter username"
              value={opponentUsername}
              onChange={(e) => setOpponentUsername(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && loadOpponent(opponentUsername)}
              className="input flex-1"
              disabled={loading}
            />
            <button
              onClick={() => loadOpponent(opponentUsername)}
              className="btn-primary"
              disabled={loading || !opponentUsername.trim()}
            >
              {loading ? 'Loading...' : 'Compare'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-700 text-red-400 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}
      </div>

      {opponentProfile && (
        <>
          {}
          <div className="grid grid-cols-2 gap-4">
            {}
            <div className="card bg-gradient-to-br from-leetcode-dark to-leetcode-darker border-2 border-leetcode-orange">
              <div className="flex items-center space-x-3 mb-3">
                <img
                  src={myProfile.avatar}
                  alt={myProfile.realName}
                  className="w-12 h-12 rounded-full border-2 border-leetcode-orange"
                />
                <div>
                  <h3 className="font-bold text-lg">{myProfile.realName}</h3>
                  <p className="text-sm text-gray-400">@{myProfile.username}</p>
                </div>
              </div>
              <div className="text-center bg-leetcode-orange/10 rounded-lg py-2">
                <p className="text-2xl font-bold text-leetcode-orange">{getTotalSolved(myProfile)}</p>
                <p className="text-xs text-gray-400">Problems Solved</p>
              </div>
            </div>

            {}
            <div className="card bg-gradient-to-br from-leetcode-dark to-leetcode-darker border-2 border-blue-500">
              <div className="flex items-center space-x-3 mb-3">
                <img
                  src={opponentProfile.avatar}
                  alt={opponentProfile.realName}
                  className="w-12 h-12 rounded-full border-2 border-blue-500"
                />
                <div>
                  <h3 className="font-bold text-lg">{opponentProfile.realName}</h3>
                  <p className="text-sm text-gray-400">@{opponentProfile.username}</p>
                </div>
              </div>
              <div className="text-center bg-blue-500/10 rounded-lg py-2">
                <p className="text-2xl font-bold text-blue-400">{getTotalSolved(opponentProfile)}</p>
                <p className="text-xs text-gray-400">Problems Solved</p>
              </div>
            </div>
          </div>

          {}
          <div className="card">
            <h3 className="text-lg font-bold mb-4">📊 Statistics Comparison</h3>
            <div className="space-y-3">
              {}
              <ComparisonRow
                label="Global Ranking"
                myValue={myProfile.ranking}
                opponentValue={opponentProfile.ranking}
                icon={<Trophy size={16} />}
                formatValue={(v) => `#${v.toLocaleString()}`}
                lowerIsBetter
              />

              {}
              <ComparisonRow
                label="Current Streak"
                myValue={myProfile.streak}
                opponentValue={opponentProfile.streak}
                icon={<Flame size={16} />}
                formatValue={(v) => `${v} days`}
              />

              {}
              <ComparisonRow
                label="Total Active Days"
                myValue={myProfile.activeDays}
                opponentValue={opponentProfile.activeDays}
                icon={<Calendar size={16} />}
                formatValue={(v) => `${v.toLocaleString()}`}
              />

              {}
              <ComparisonRow
                label="Reputation"
                myValue={myProfile.reputation}
                opponentValue={opponentProfile.reputation}
                icon={<Award size={16} />}
                formatValue={(v) => v.toLocaleString()}
              />

              {}
              <ComparisonRow
                label="Easy Problems"
                myValue={myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0}
                opponentValue={opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Easy')?.count || 0}
                icon={<Target size={16} />}
                formatValue={(v) => v.toString()}
                colorClass="text-leetcode-easy"
              />

              {}
              <ComparisonRow
                label="Medium Problems"
                myValue={myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0}
                opponentValue={opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Medium')?.count || 0}
                icon={<Target size={16} />}
                formatValue={(v) => v.toString()}
                colorClass="text-leetcode-medium"
              />

              {}
              <ComparisonRow
                label="Hard Problems"
                myValue={myProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0}
                opponentValue={opponentProfile.submitStats.acSubmissionNum.find((s) => s.difficulty === 'Hard')?.count || 0}
                icon={<Target size={16} />}
                formatValue={(v) => v.toString()}
                colorClass="text-leetcode-hard"
              />
            </div>
          </div>

          {}
          {(myProfile.contestData || opponentProfile.contestData) && (
            <div className="card">
              <h3 className="text-lg font-bold mb-4">🏆 Contest Comparison</h3>
              <div className="space-y-3">
                {myProfile.contestData && opponentProfile.contestData && (
                  <>
                    <ComparisonRow
                      label="Contest Rating"
                      myValue={myProfile.contestData.contestRating}
                      opponentValue={opponentProfile.contestData.contestRating}
                      icon={<Trophy size={16} />}
                      formatValue={(v) => v.toString()}
                    />
                    <ComparisonRow
                      label="Global Ranking"
                      myValue={myProfile.contestData.contestGlobalRanking}
                      opponentValue={opponentProfile.contestData.contestGlobalRanking}
                      icon={<TrendingUp size={16} />}
                      formatValue={(v) => `#${v.toLocaleString()}`}
                      lowerIsBetter
                    />
                    <ComparisonRow
                      label="Contests Attended"
                      myValue={myProfile.contestData.contestAttend}
                      opponentValue={opponentProfile.contestData.contestAttend}
                      icon={<Calendar size={16} />}
                      formatValue={(v) => v.toString()}
                    />
                  </>
                )}
                {(!myProfile.contestData || !opponentProfile.contestData) && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    {!myProfile.contestData && !opponentProfile.contestData
                      ? 'Neither user has contest data'
                      : !myProfile.contestData
                      ? 'You have no contest data'
                      : 'Opponent has no contest data'}
                  </p>
                )}
              </div>
            </div>
          )}

          {}
          <div className="card">
            <h3 className="text-lg font-bold mb-3">📈 Problem Distribution</h3>
            <div className="chart-height-200">
              <Bar data={getProblemComparisonChart()!} options={barChartOptions} />
            </div>
          </div>

          {}
          <div className="card">
            <h3 className="text-lg font-bold mb-3">📅 Activity Comparison (Last 30 Days)</h3>
            <div className="chart-height-220">
              <Line data={getContributionComparisonChart()!} options={chartOptions} />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-700">
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-1">{myProfile.realName}</p>
                <p className="text-xl font-bold text-leetcode-orange">
                  {myProfile.contributions.reduce((sum, c) => sum + c.count, 0)} submissions
                </p>
                <p className="text-xs text-gray-500">
                  Avg: {(myProfile.contributions.reduce((sum, c) => sum + c.count, 0) / 30).toFixed(1)}/day
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-1">{opponentProfile.realName}</p>
                <p className="text-xl font-bold text-blue-400">
                  {opponentProfile.contributions.reduce((sum, c) => sum + c.count, 0)} submissions
                </p>
                <p className="text-xs text-gray-500">
                  Avg: {(opponentProfile.contributions.reduce((sum, c) => sum + c.count, 0) / 30).toFixed(1)}/day
                </p>
              </div>
            </div>
          </div>

          {}
          <div className="card bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30">
            <h3 className="text-lg font-bold mb-4 text-center">🎯 Who's Leading?</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-2">{myProfile.realName}</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {myProfile.ranking < opponentProfile.ranking && (
                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Better Rank</span>
                  )}
                  {myProfile.streak > opponentProfile.streak && (
                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">Higher Streak</span>
                  )}
                  {getTotalSolved(myProfile) > getTotalSolved(opponentProfile) && (
                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">More Solved</span>
                  )}
                  {myProfile.reputation > opponentProfile.reputation && (
                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">More Reputation</span>
                  )}
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-400 mb-2">{opponentProfile.realName}</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {opponentProfile.ranking < myProfile.ranking && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">Better Rank</span>
                  )}
                  {opponentProfile.streak > myProfile.streak && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">Higher Streak</span>
                  )}
                  {getTotalSolved(opponentProfile) > getTotalSolved(myProfile) && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">More Solved</span>
                  )}
                  {opponentProfile.reputation > myProfile.reputation && (
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">More Reputation</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

interface ComparisonRowProps {
  label: string;
  myValue: number;
  opponentValue: number;
  icon: React.ReactNode;
  formatValue: (v: number) => string;
  lowerIsBetter?: boolean;
  colorClass?: string;
}

const ComparisonRow: React.FC<ComparisonRowProps> = ({
  label,
  myValue,
  opponentValue,
  icon,
  formatValue,
  lowerIsBetter = false,
  colorClass = '',
}) => {
  const myIsBetter = lowerIsBetter ? myValue < opponentValue : myValue > opponentValue;
  const opponentIsBetter = lowerIsBetter ? opponentValue < myValue : opponentValue > myValue;

  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0">
      <div className="flex items-center space-x-2 flex-1">
        <div className={`${colorClass || 'text-gray-400'}`}>{icon}</div>
        <span className="text-sm text-gray-300">{label}</span>
      </div>
      
      <div className="flex items-center space-x-4">
        {}
        <div className={`flex items-center space-x-2 ${myIsBetter ? 'text-green-400' : opponentIsBetter ? 'text-red-400' : 'text-white'}`}>
          <span className="font-semibold">{formatValue(myValue)}</span>
          {myIsBetter ? (
            <TrendingUp size={14} />
          ) : opponentIsBetter ? (
            <TrendingDown size={14} />
          ) : (
            <Minus size={14} className="text-gray-400" />
          )}
        </div>

        <div className="text-gray-600">vs</div>

        {}
        <div className={`flex items-center space-x-2 ${opponentIsBetter ? 'text-blue-400' : myIsBetter ? 'text-red-400' : 'text-white'}`}>
          {opponentIsBetter ? (
            <TrendingUp size={14} />
          ) : myIsBetter ? (
            <TrendingDown size={14} />
          ) : (
            <Minus size={14} className="text-gray-400" />
          )}
          <span className="font-semibold">{formatValue(opponentValue)}</span>
        </div>
      </div>
    </div>
  );
};

export default HeadToHeadComparison;
