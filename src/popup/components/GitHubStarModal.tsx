import React, { useState } from 'react';
import { Star, Github, X } from 'lucide-react';
import { githubService } from '../../services/github.service';

interface GitHubStarModalProps {
  onClose: () => void;
  onVerify: () => void;
}

const GitHubStarModal: React.FC<GitHubStarModalProps> = ({ onClose, onVerify }) => {
  const [username, setUsername] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (!username.trim()) {
      setError('Please enter your GitHub username');
      return;
    }

    setChecking(true);
    setError('');

    try {
      console.log('Starting verification for username:', username);
      
      
      await githubService.clearCache();
      console.log('Cache cleared');
      
      const hasStarred = await githubService.checkIfStarred(username);
      console.log('Verification result:', hasStarred);

      if (hasStarred) {
        
        chrome.storage.sync.set({ github_username: username });
        chrome.storage.local.set({
          github_verified: true,
          github_verified_timestamp: Date.now(),
        });

        console.log('Verification successful!');
        onVerify();
      } else {
        console.log('Star not found');
        setError('You have not starred the repo yet. Please star it first!');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setError('Failed to verify. Please try again. Error: ' + (err.message || 'Unknown'));
    } finally {
      setChecking(false);
    }
  };

  const openRepo = () => {
    window.open(githubService.getRepoUrl(), '_blank');
  };

  return (
    <div className="modal-overlay">
      <div className="bg-leetcode-dark border border-gray-700 rounded-lg p-6 w-[480px] relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
          title="Close"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-leetcode-orange/20 rounded-full mb-4">
            <Star className="text-leetcode-orange" size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2">⭐ Star Our Repo</h2>
          <p className="text-gray-400">
            Support AlgorithmAce by starring our GitHub repository to unlock all features!
          </p>
        </div>

        <div className="bg-leetcode-darker border border-gray-700 rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-2">🔓 Unlock Premium Features:</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-center space-x-2">
              <span className="text-green-400">✓</span>
              <span>AI-powered problem explanations</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-400">✓</span>
              <span>Compare stats with friends</span>
            </li>
            <li className="flex items-center space-x-2">
              <span className="text-green-400">✓</span>
              <span>Advanced analytics and insights</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <button
            onClick={openRepo}
            className="btn-success w-full flex items-center justify-center space-x-2"
          >
            <Github size={20} />
            <span>Star on GitHub</span>
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-leetcode-dark px-2 text-gray-500">Already starred?</span>
            </div>
          </div>

          <div>
            <input
              type="text"
              placeholder="Enter your GitHub username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
              className="input mb-2"
            />
            {error && (
              <p className="text-red-400 text-xs mb-2">{error}</p>
            )}
            <button
              onClick={handleVerify}
              disabled={checking}
              className="btn-primary w-full"
            >
              {checking ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Verifying...
                </span>
              ) : (
                'Verify Star'
              )}
            </button>
          </div>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          This check is performed hourly to ensure continued access
        </p>
      </div>
    </div>
  );
};

export default GitHubStarModal;
