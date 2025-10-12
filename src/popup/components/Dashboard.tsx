import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, Award, Flame, Trophy, RefreshCw } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ProblemOfTheDay, UserStats } from '../../services/leetcode.service';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Dashboard: React.FC = () => {
  const [potd, setPotd] = useState<ProblemOfTheDay | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');

    try {
      
      const potdResponse = await chrome.runtime.sendMessage({ action: 'getPOTD' });
      if (potdResponse.success) {
        setPotd(potdResponse.data);
      }

      
      chrome.storage.sync.get(['leetcode_username'], async (result) => {
        if (result.leetcode_username) {
          const statsResponse = await chrome.runtime.sendMessage({
            action: 'getUserStats',
            username: result.leetcode_username,
          });
          if (statsResponse.success) {
            setUserStats(statsResponse.data);
            
            
            chrome.storage.local.get([`leetcode_user_${result.leetcode_username}_timestamp`], (cacheResult) => {
              if (cacheResult[`leetcode_user_${result.leetcode_username}_timestamp`]) {
                setLastUpdated(cacheResult[`leetcode_user_${result.leetcode_username}_timestamp`]);
              }
            });
          }
        }
      });
    } catch (err: any) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const forceRefresh = async () => {
    setRefreshing(true);
    
    
    chrome.storage.sync.get(['leetcode_username'], async (result) => {
      if (result.leetcode_username) {
        const username = result.leetcode_username;
        const statsKey = `leetcode_user_${username}`;
        const profileKey = `leetcode_profile_${username}`;
        
        chrome.storage.local.remove(
          [
            statsKey,
            `${statsKey}_timestamp`,
            profileKey,
            `${profileKey}_timestamp`,
          ],
          async () => {
            
            await loadData();
            setRefreshing(false);
          }
        );
      } else {
        setRefreshing(false);
      }
    });
  };

  const getTimeAgo = (timestamp: number): string => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-leetcode-easy';
      case 'Medium':
        return 'text-leetcode-medium';
      case 'Hard':
        return 'text-leetcode-hard';
      default:
        return 'text-gray-400';
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'badge-easy';
      case 'Medium':
        return 'badge-medium';
      case 'Hard':
        return 'badge-hard';
      default:
        return '';
    }
  };

  const getContributionChart = (userStats: UserStats) => {
    return {
      labels: userStats.contributions.map((c) => {
        const date = new Date(c.date);
        return `${date.getMonth() + 1}/${date.getDate()}`;
      }),
      datasets: [
        {
          label: 'Submissions',
          data: userStats.contributions.map((c) => c.count),
          borderColor: '#FFA116',
          backgroundColor: 'rgba(255, 161, 22, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 4,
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-leetcode-orange"></div>
          <p className="mt-4 text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
      {error && (
        <div className="bg-red-900/20 border border-red-700 text-red-400 px-3 py-2 md:px-4 md:py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {}
      {potd && (
        <div className="card fade-in">
          <div className="flex items-center justify-between mb-2 md:mb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="text-leetcode-orange flex-shrink-0" size={18} />
              <h2 className="text-base md:text-lg font-bold">Problem of the Day</h2>
            </div>
            <span className={getDifficultyBadge(potd.question.difficulty)}>
              {potd.question.difficulty}
            </span>
          </div>
          
          <h3 className="text-lg md:text-xl font-semibold mb-2">
            {potd.question.questionFrontendId}. {potd.question.title}
          </h3>
          
          <div className="flex items-center space-x-2 md:space-x-4 text-xs md:text-sm text-gray-400 mb-2 md:mb-3">
            <span>Acceptance: {potd.question.acRate.toFixed(1)}%</span>
            <span>•</span>
            <span className="hidden sm:inline">{potd.date}</span>
          </div>

          <div className="flex flex-wrap gap-1.5 md:gap-2 mb-3 md:mb-4">
            {potd.question.topicTags.slice(0, 5).map((tag) => (
              <span
                key={tag.slug}
                className="bg-gray-700 px-2 py-0.5 md:py-1 rounded text-xs text-gray-300"
              >
                {tag.name}
              </span>
            ))}
          </div>

          <button
            onClick={() => window.open(`https://leetcode.com${potd.link}`, '_blank')}
            className="btn-primary w-full text-sm"
          >
            Solve Problem
          </button>
        </div>
      )}

      {}
      {userStats ? (
        <>
          <div className="card fade-in">
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <div className="flex items-center space-x-2 md:space-x-3 min-w-0">
                {userStats.avatar && (
                  <img
                    src={userStats.avatar}
                    alt={userStats.realName}
                    className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-leetcode-orange flex-shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="font-bold text-base md:text-lg truncate">{userStats.realName}</h3>
                  <p className="text-xs md:text-sm text-gray-400 truncate">@{userStats.username}</p>
                  {lastUpdated && (
                    <p className="text-xs text-gray-500">Updated {getTimeAgo(lastUpdated)}</p>
                  )}
                </div>
              </div>
              <button
                onClick={forceRefresh}
                disabled={refreshing}
                className="p-1.5 md:p-2 hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
                title="Refresh data (clears 1-hour cache)"
                aria-label="Refresh user data"
              >
                <RefreshCw size={16} className={`text-gray-400 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 md:gap-4 mb-3 md:mb-4">
              <StatCard
                icon={<TrendingUp size={18} />}
                label="Ranking"
                value={`#${userStats.ranking.toLocaleString()}`}
              />
              <StatCard
                icon={<Flame size={18} />}
                label="Current Streak"
                value={`${userStats.streak} days`}
              />
              <StatCard
                icon={<Award size={18} />}
                label="Reputation"
                value={userStats.reputation.toLocaleString()}
              />
              <StatCard
                icon={<Calendar size={18} />}
                label="Active Days"
                value={userStats.activeDays.toLocaleString()}
              />
            </div>

            <div className="border-t border-gray-700 pt-4">
              <h4 className="text-sm font-semibold mb-3 text-gray-300">Problems Solved</h4>
              <div className="space-y-2">
                {userStats.submitStats.acSubmissionNum.map((stat) => {
                  if (stat.difficulty === 'All') return null;
                  
                  const color = getDifficultyColor(stat.difficulty);
                  const percentage = stat.submissions > 0 
                    ? (stat.count / stat.submissions * 100).toFixed(1) 
                    : 0;

                  return (
                    <div key={stat.difficulty} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`font-medium ${color}`}>{stat.difficulty}</span>
                      </div>
                      <div className="text-sm text-gray-400">
                        <span className="font-semibold text-white">{stat.count}</span>
                        <span className="mx-1">/</span>
                        <span>{stat.submissions}</span>
                        <span className="ml-2">({percentage}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {}
          {userStats.contestData && (
            <div className="card fade-in">
              <div className="flex items-center space-x-2 mb-4">
                <Trophy className="text-yellow-500" size={20} />
                <h4 className="text-lg font-bold">Contest Stats</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  icon={<Trophy size={20} />}
                  label="Rating"
                  value={userStats.contestData.contestRating.toString()}
                />
                <StatCard
                  icon={<TrendingUp size={20} />}
                  label="Global Rank"
                  value={`#${userStats.contestData.contestGlobalRanking.toLocaleString()}`}
                />
                <StatCard
                  icon={<Calendar size={20} />}
                  label="Attended"
                  value={userStats.contestData.contestAttend.toString()}
                />
                <StatCard
                  icon={<Award size={20} />}
                  label="Top %"
                  value={`${userStats.contestData.contestTopPercentage}%`}
                />
              </div>
            </div>
          )}

          {}
          <div className="card fade-in">
            <h4 className="text-sm font-semibold mb-3 text-gray-300">
              Contribution Activity (Last 30 Days)
            </h4>
            <div className="chart-height-180">
              <Line data={getContributionChart(userStats)} options={chartOptions} />
            </div>
            <div className="flex justify-between mt-3 pt-3 border-t border-gray-700 text-xs">
              <div>
                <span className="text-gray-400">Total: </span>
                <span className="text-white font-semibold">
                  {userStats.contributions.reduce((sum, c) => sum + c.count, 0)} submissions
                </span>
              </div>
              <div>
                <span className="text-gray-400">Active Days: </span>
                <span className="text-white font-semibold">
                  {userStats.contributions.filter((c) => c.count > 0).length} / 30
                </span>
              </div>
              <div>
                <span className="text-gray-400">Avg/Day: </span>
                <span className="text-white font-semibold">
                  {(userStats.contributions.reduce((sum, c) => sum + c.count, 0) / 30).toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="card text-center">
          <p className="text-gray-400 mb-4">Set your LeetCode username in Settings to view your stats</p>
          <button
            onClick={() => {
              
              chrome.storage.local.set({ requested_view: 'settings' });
            }}
            className="btn-secondary"
          >
            Go to Settings
          </button>
        </div>
      )}
    </div>
  );
};

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value }) => {
  return (
    <div className="stat-card bg-leetcode-darker border border-gray-700 rounded-lg p-2.5 md:p-3">
      <div className="flex items-center space-x-1.5 md:space-x-2 text-leetcode-orange mb-1">
        <span className="flex-shrink-0">{icon}</span>
        <span className="text-xs text-gray-400 truncate">{label}</span>
      </div>
      <p className="text-base md:text-lg font-bold truncate">{value}</p>
    </div>
  );
};

export default Dashboard;
