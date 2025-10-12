import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard.tsx';
import FriendComparison from './components/FriendComparison.tsx';
import HeadToHeadComparison from './components/HeadToHeadComparison.tsx';
import AIAssistant from './components/AIAssistant.tsx';
import Settings from './components/Settings.tsx';

import { Home, Users, Bot, Settings as SettingsIcon, Swords, PanelRightOpen } from 'lucide-react';
import { githubService } from '../services/github.service';

type View = 'dashboard' | 'friends' | 'compare' | 'ai' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isVerified, setIsVerified] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState<{ missingGitHub: boolean; missingLeetCode: boolean }>({ missingGitHub: false, missingLeetCode: false });
  const [settingsInitialTab, setSettingsInitialTab] = useState<'ai' | 'friends' | 'github' | 'profile' | undefined>(undefined);
  const [canUseSidePanel, setCanUseSidePanel] = useState(false);
  const [isSidebarMode, setIsSidebarMode] = useState(false);

  useEffect(() => {
    checkGitHubVerification();
    checkLeetCodeUsername();
    checkSidePanelSupport();
    detectSidebarMode();
  }, []);

  const detectSidebarMode = () => {
    
    const checkWidth = () => {
      const width = window.innerWidth;
      const newMode = width < 500 || width > 650; 
      setIsSidebarMode(newMode);
      if (newMode) {
        document.documentElement.classList.add('sidebar-mode');
        document.body.classList.add('sidebar-mode');
      } else {
        document.documentElement.classList.remove('sidebar-mode');
        document.body.classList.remove('sidebar-mode');
      }
    };
    
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  };

  const checkSidePanelSupport = () => {
    
    if (chrome.sidePanel && typeof chrome.sidePanel.open === 'function') {
      setCanUseSidePanel(true);
    }
  };

  const openAsSidePanel = async () => {
    try {
      if (chrome.sidePanel && typeof chrome.sidePanel.open === 'function') {
        
        const window = await chrome.windows.getCurrent();
        if (window.id !== undefined) {
          await chrome.sidePanel.open({ windowId: window.id });
        }
      } else {
        alert('Side Panel feature requires Chrome 114 or later');
      }
    } catch (error) {
      console.error('Failed to open side panel:', error);
      alert('Failed to open as sidebar. Please try again.');
    }
  };

  const checkGitHubVerification = () => {
    
    chrome.storage.local.get(['github_oauth_token'], async (data) => {
      const token = data.github_oauth_token;
      if (!token) {
        setIsVerified(false);
        setNeedsOnboarding((prev) => ({ ...prev, missingGitHub: true }));
        return;
      }
      try {
        const status = await githubService.verifyWithServer();
        setIsVerified(!!status?.starred);
        setNeedsOnboarding((prev) => ({ ...prev, missingGitHub: false }));
      } catch (e) {
        setIsVerified(false);
        setNeedsOnboarding((prev) => ({ ...prev, missingGitHub: true }));
      }
    });
  };

  const checkLeetCodeUsername = () => {
    chrome.storage.sync.get(['leetcode_username'], (result) => {
      const hasUsername = !!result.leetcode_username && String(result.leetcode_username).trim().length > 0;
      setNeedsOnboarding((prev) => ({ ...prev, missingLeetCode: !hasUsername }));
    });
  };

  const handleViewChange = (view: View) => {
    if (!isVerified && (view === 'ai' || view === 'friends' || view === 'compare')) {
      
      setSettingsInitialTab('github');
      setCurrentView('settings');
      return;
    }
    setCurrentView(view);
  };

  

  return (
    <div className="w-full h-full bg-leetcode-darker text-white flex flex-col">
      {}
      <div className="bg-leetcode-dark border-b border-gray-800 px-3 py-2 header-compact flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 logo bg-leetcode-orange rounded-lg flex items-center justify-center font-bold text-white flex-shrink-0">
              A
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold header-title truncate">AlgorithmAce</h1>
              <p className="text-xs text-gray-400 header-subtitle truncate">AI-Powered LeetCode Companion</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 flex-shrink-0">
            {canUseSidePanel && !isSidebarMode && (
              <button
                onClick={openAsSidePanel}
                className="flex items-center space-x-1 bg-leetcode-orange/20 text-leetcode-orange hover:bg-leetcode-orange/30 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap"
                title="Open as Sidebar (Chrome 114+)"
              >
                <PanelRightOpen size={14} />
                <span className="hidden sm:inline">Sidebar</span>
              </button>
            )}
            {isVerified && (
              <div className="flex items-center space-x-1 bg-green-600/20 text-green-400 px-2 py-1 rounded text-xs whitespace-nowrap">
                <span>✓</span>
                <span className="hidden sm:inline">Verified</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {}
      <div className="bg-leetcode-dark border-b border-gray-800 px-1 flex-shrink-0">
        <div className="flex space-x-0.5">
          <NavButton
            icon={<Home size={18} />}
            label="Dashboard"
            active={currentView === 'dashboard'}
            onClick={() => handleViewChange('dashboard')}
            compact={isSidebarMode}
          />
          <NavButton
            icon={<Users size={18} />}
            label="Friends"
            active={currentView === 'friends'}
            onClick={() => handleViewChange('friends')}
            locked={!isVerified}
            compact={isSidebarMode}
          />
          <NavButton
            icon={<Swords size={18} />}
            label="Compare"
            active={currentView === 'compare'}
            onClick={() => handleViewChange('compare')}
            locked={!isVerified}
            compact={isSidebarMode}
          />
          <NavButton
            icon={<Bot size={18} />}
            label="AI"
            active={currentView === 'ai'}
            onClick={() => handleViewChange('ai')}
            locked={!isVerified}
            compact={isSidebarMode}
          />
          <NavButton
            icon={<SettingsIcon size={18} />}
            label="Settings"
            active={currentView === 'settings'}
            onClick={() => handleViewChange('settings')}
            compact={isSidebarMode}
          />
        </div>
      </div>

      {}
      { (needsOnboarding.missingGitHub || needsOnboarding.missingLeetCode) && (
        <div className="bg-yellow-900/30 text-yellow-200 border-y border-yellow-700 px-3 py-2 text-xs flex items-center justify-between">
          <div className="pr-2">
            {!needsOnboarding.missingGitHub && needsOnboarding.missingLeetCode && (
              <span>Set your LeetCode username to personalize your dashboard.</span>
            )}
            {needsOnboarding.missingGitHub && !needsOnboarding.missingLeetCode && (
              <span>Sign in with GitHub and star the repo to unlock all features.</span>
            )}
            {needsOnboarding.missingGitHub && needsOnboarding.missingLeetCode && (
              <span>Complete setup: Sign in with GitHub and set your LeetCode username.</span>
            )}
          </div>
          <button
            className="bg-leetcode-orange/20 hover:bg-leetcode-orange/30 text-leetcode-orange px-2 py-1 rounded"
            onClick={() => {
              setSettingsInitialTab(needsOnboarding.missingGitHub ? 'github' : 'profile');
              setCurrentView('settings');
            }}
          >
            Go to Settings
          </button>
        </div>
      )}

      {}
      <div className="overflow-hidden content-area flex-1">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'friends' && <FriendComparison />}
        {currentView === 'compare' && <HeadToHeadComparison />}
        {currentView === 'ai' && <AIAssistant />}
        {currentView === 'settings' && (
          <Settings
            onVerificationChange={() => {
              checkGitHubVerification();
              checkLeetCodeUsername();
            }}
            initialTab={settingsInitialTab}
          />
        )}
      </div>

      {}
    </div>
  );
}

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  locked?: boolean;
  compact?: boolean;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, active, onClick, locked, compact = false }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-3 py-2 transition-colors duration-200 border-b-2 ${
        active
          ? 'border-leetcode-orange text-leetcode-orange'
          : 'border-transparent text-gray-400 hover:text-white'
      } ${locked ? 'opacity-50' : ''} ${compact ? 'px-2' : 'px-4'}`}
      title={compact ? label : undefined}
    >
      <span className="flex-shrink-0">{icon}</span>
      {!compact && <span className="text-sm font-medium whitespace-nowrap">{label}</span>}
      {locked && <span className="text-xs">🔒</span>}
    </button>
  );
};

export default App;
