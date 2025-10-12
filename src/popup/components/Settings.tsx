import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Bot, Users, Github, CheckCircle, XCircle, User, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { aiService, AIProvider } from '../../services/ai.service';
import { githubService } from '../../services/github.service';

interface SettingsProps {
  onVerificationChange: () => void;
  
  initialTab?: 'ai' | 'friends' | 'github' | 'profile';
}

type SettingsTab = 'ai' | 'friends' | 'github' | 'profile';

const Settings: React.FC<SettingsProps> = ({ onVerificationChange, initialTab }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  
  
  const [leetcodeUsername, setLeetcodeUsername] = useState('');
  
  
  const [aiProvider, setAiProvider] = useState<AIProvider>('Gemini');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [verifyingKey, setVerifyingKey] = useState(false);
  const [keyValid, setKeyValid] = useState<boolean | null>(null);
  
  
  const [githubStatus, setGithubStatus] = useState<{ login: string; starred: boolean } | null>(null);
  const [checkingGithub, setCheckingGithub] = useState(false);
  const [authInProgress, setAuthInProgress] = useState(false);
  const [authPollTries, setAuthPollTries] = useState(0);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
    const listener = (message: any) => {
      if (message?.type === 'githubAuthComplete') {
        refreshGithubStatus();
      }
    };
    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, []);

  
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const loadSettings = async () => {
    
    chrome.storage.sync.get(['leetcode_username'], (result) => {
      if (result.leetcode_username) {
        setLeetcodeUsername(result.leetcode_username);
      }
    });

    
    const config = await aiService.getConfig();
    setAiProvider(config.provider);
    setApiKey(config.apiKey);
    setBaseUrl(config.baseUrl || '');
    setModel(config.model);
    setCustomPrompt(config.customPrompt);

    refreshGithubStatus();
  };

  const refreshGithubStatus = async () => {
    console.log('[Settings] Refresh button clicked');
    setCheckingGithub(true);
    setAuthError(null);
    try {
      const status = await githubService.verifyWithServer(true);
      console.log('[Settings] Refresh result:', status);
      setGithubStatus(status);
      onVerificationChange();
    } catch (error) {
      console.error('[Settings] Refresh error:', error);
      setAuthError('Failed to refresh status');
    } finally {
      setCheckingGithub(false);
    }
  };

  const saveProfileSettings = () => {
    chrome.storage.sync.set({ leetcode_username: leetcodeUsername }, () => {
      alert('Profile settings saved!');
    });
  };

  const saveAISettings = async () => {
    await aiService.saveConfig({
      provider: aiProvider,
      apiKey,
      baseUrl,
      model,
      customPrompt,
    });
    alert('AI settings saved!');
  };

  const verifyApiKey = async () => {
    if (!apiKey && aiProvider !== 'Other') {
      alert('Please enter an API key');
      return;
    }

    if (needsApiUrl() && !baseUrl) {
      alert('Please enter API URL for custom provider');
      return;
    }

    setVerifyingKey(true);
    setKeyValid(null);

    try {
      const isValid = await aiService.verifyApiKey(aiProvider, apiKey, model, baseUrl);
      setKeyValid(isValid);
      if (isValid) {
        alert('✅ API key is valid! Click 🔄 next to Model to fetch available models.');
      } else {
        alert('❌ API key is invalid or has no access');
      }
    } catch (error) {
      setKeyValid(false);
      alert('Failed to verify API key');
    } finally {
      setVerifyingKey(false);
    }
  };

  const handleProviderChange = (provider: AIProvider) => {
    setAiProvider(provider);
    const defaultModel = aiService.getDefaultModel(provider);
    setModel(defaultModel);
    setAvailableModels([]);
    setBaseUrl('');
  };

  const fetchModels = async () => {
    if (!apiKey && aiProvider !== 'Other') {
      alert('Please enter an API key first');
      return;
    }

    if (needsApiUrl() && !baseUrl) {
      alert('Please enter API URL first');
      return;
    }

    setFetchingModels(true);
    setAvailableModels([]);
    
    try {
      const models = await aiService.getAvailableModels(aiProvider, apiKey, baseUrl);
      
      if (models.length === 0) {
        alert('⚠️ No models found. Please check your API key and try again.');
        return;
      }
      
      setAvailableModels(models);
      
      
      if (!models.includes(model)) {
        setModel(models[0]);
      }
      
      alert(`✅ Found ${models.length} models!`);
    } catch (error: any) {
      console.error('Failed to fetch models:', error);
      alert(`❌ Failed to fetch models: ${error.message || 'Unknown error'}`);
    } finally {
      setFetchingModels(false);
    }
  };

  const needsApiUrl = () => {
    return aiProvider === 'Other';
  };

  const resetPrompt = () => {
    const defaultPrompt = aiService.getDefaultPrompt();
    setCustomPrompt(defaultPrompt);
  };

  const startGitHubLogin = () => {
    if (authInProgress) return;
    setAuthInProgress(true);
    setAuthPollTries(0);
    setAuthError(null);
    
    chrome.storage.local.remove([
      'github_verified_cache',
      'github_verified_cache_ts'
    ]);
    githubService.beginOAuth();
    
    pollForAuthToken();
  };

  const logoutGitHub = async () => {
    await githubService.logout();
    setGithubStatus(null);
    onVerificationChange();
    setAuthInProgress(false);
  };

  const pollForAuthToken = async () => {
    const maxAttempts = 40; 
    const interval = 500;
    let attempts = 0;
    console.log('[Settings] Starting OAuth polling...');
    const attemptFn = async () => {
      const has = await githubService.hasToken();
      console.log(`[Settings] Poll attempt ${attempts + 1}: token present = ${has}`);
      if (has) {
        console.log('[Settings] Token detected, refreshing status...');
        await refreshGithubStatus();
        setAuthInProgress(false);
        return;
      }
      attempts++;
      setAuthPollTries(attempts);
      if (attempts >= maxAttempts) {
        console.error('[Settings] Polling timed out after', maxAttempts, 'attempts');
        
        chrome.storage.local.get(null, (allData) => {
          console.log('[Settings] Final storage state:', allData);
        });
        setAuthInProgress(false);
        setAuthError('Timed out waiting for OAuth. Please try again.');
        return;
      }
      setTimeout(attemptFn, interval);
    };
    setTimeout(attemptFn, interval);
  };

  return (
    <div className="h-full overflow-y-auto p-3 md:p-4">
      <div className="card">
        <div className="flex items-center space-x-2 mb-3 md:mb-4">
          <SettingsIcon className="text-leetcode-orange" size={18} />
          <h2 className="text-base md:text-lg font-bold">Settings</h2>
        </div>

        {}
        <div className="flex space-x-1 md:space-x-2 mb-3 md:mb-4 border-b border-gray-700 overflow-x-auto">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 md:px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === 'profile'
                ? 'border-b-2 border-leetcode-orange text-leetcode-orange'
                : 'text-gray-400'
            }`}
          >
            <User size={16} className="inline mr-1" />
            Profile
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={`px-3 md:px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === 'ai'
                ? 'border-b-2 border-leetcode-orange text-leetcode-orange'
                : 'text-gray-400'
            }`}
          >
            <Bot size={16} className="inline mr-1" />
            AI Config
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`px-3 md:px-4 py-2 text-sm whitespace-nowrap ${
              activeTab === 'friends'
                ? 'border-b-2 border-leetcode-orange text-leetcode-orange'
                : 'text-gray-400'
            }`}
          >
            <Users size={16} className="inline mr-1" />
            Friends
          </button>
          <button
            onClick={() => setActiveTab('github')}
            className={`px-4 py-2 ${
              activeTab === 'github'
                ? 'border-b-2 border-leetcode-orange text-leetcode-orange'
                : 'text-gray-400'
            }`}
          >
            <Github size={18} className="inline mr-1" />
            GitHub
          </button>
        </div>

        {}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">LeetCode Username</label>
              <input
                type="text"
                placeholder="your-leetcode-username"
                value={leetcodeUsername}
                onChange={(e) => setLeetcodeUsername(e.target.value)}
                className="input"
              />
              <p className="text-xs text-gray-400 mt-1">
                Used to fetch your LeetCode stats on the dashboard
              </p>
            </div>
            <button onClick={saveProfileSettings} className="btn-primary w-full">
              Save Profile Settings
            </button>
          </div>
        )}

        {}
        {activeTab === 'ai' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" htmlFor="ai-provider">AI Provider</label>
              <select
                id="ai-provider"
                value={aiProvider}
                onChange={(e) => handleProviderChange(e.target.value as AIProvider)}
                className="input"
                aria-label="Select AI provider"
              >
                <option value="Gemini">Gemini</option>
                <option value="OpenAI">OpenAI</option>
                <option value="Groq">Groq</option>
                <option value="Crebas">Crebas</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">API Key{aiProvider === 'Other' ? ' (Optional)' : ''}</label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  placeholder={aiProvider === 'Other' ? 'API key (optional)' : 'Enter your API key'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="input flex-1"
                />
                <button
                  onClick={verifyApiKey}
                  disabled={verifyingKey}
                  className="btn-secondary flex items-center space-x-2"
                >
                  {verifyingKey ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  ) : keyValid === true ? (
                    <CheckCircle size={18} className="text-green-400" />
                  ) : keyValid === false ? (
                    <XCircle size={18} className="text-red-400" />
                  ) : (
                    <span>Check</span>
                  )}
                </button>
              </div>
              {aiProvider === 'Other' && (
                <p className="text-xs text-gray-400 mt-1">
                  API key is optional for custom providers that don't require authentication
                </p>
              )}
            </div>

            {needsApiUrl() && (
              <div>
                <label className="block text-sm font-medium mb-2">API URL</label>
                <input
                  type="text"
                  placeholder="https://api.example.com/v1/chat/completions"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  className="input"
                />
                <p className="text-xs text-gray-400 mt-1">
                  OpenAI-compatible API endpoint (must end with /chat/completions)
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Model</label>
              <div className="flex space-x-2">
                {availableModels.length > 0 ? (
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="input flex-1"
                    aria-label="Select model"
                  >
                    {availableModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Model name"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="input flex-1"
                  />
                )}
                <button
                  onClick={fetchModels}
                  disabled={fetchingModels || (!apiKey && aiProvider !== 'Other')}
                  className="btn-secondary flex items-center space-x-2"
                  title="Fetch available models"
                >
                  {fetchingModels ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    <span>🔄</span>
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {availableModels.length > 0 
                  ? `${availableModels.length} models available. Click 🔄 to refresh.`
                  : 'Enter API key and click 🔄 to fetch available models'
                }
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Custom Prompt</label>
              <textarea
                placeholder="System prompt for AI"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="input"
                rows={4}
              />
              <div className="flex justify-end mt-2">
                <button onClick={resetPrompt} className="text-sm text-leetcode-orange hover:underline">
                  Reset to Default
                </button>
              </div>
            </div>

            <button onClick={saveAISettings} className="btn-primary w-full">
              Save AI Configuration
            </button>
          </div>
        )}

        {}
        {activeTab === 'friends' && (
          <div className="text-center py-8">
            <Users size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400 mb-4">
              Manage your friend list in the "Friends" tab
            </p>
          </div>
        )}

        {}
        {activeTab === 'github' && (
          <div className="space-y-4">
            <div className="bg-blue-900/20 border border-blue-700 text-blue-300 px-4 py-3 rounded-lg text-sm">
              ⭐ Sign in with GitHub & star our repo to unlock all features!
            </div>
            <div className="p-4 bg-leetcode-darker border border-gray-700 rounded-lg space-y-2">
              {githubStatus ? (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold flex items-center space-x-2">
                        <span>{githubStatus.login}</span>
                        {githubStatus.starred ? (
                          <CheckCircle className="text-green-400" size={16} />
                        ) : (
                          <XCircle className="text-red-400" size={16} />
                        )}
                      </p>
                      <p className="text-xs text-gray-400">
                        {githubStatus.starred ? 'Star verified' : 'Please star the repo'}
                      </p>
                    </div>
                    <button onClick={logoutGitHub} className="btn-secondary text-sm flex items-center space-x-1">
                      <LogOut size={14} /> <span>Logout</span>
                    </button>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => window.open(githubService.getRepoUrl(), '_blank')}
                      className="btn-success flex-1 flex items-center justify-center space-x-1"
                    >
                      <Github size={16} /> <span>Open Repo</span>
                    </button>
                    <button
                      onClick={refreshGithubStatus}
                      disabled={checkingGithub}
                      className="btn-secondary flex items-center justify-center space-x-1"
                    >
                      {checkingGithub ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                      <span>Refresh</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-2">
                    <button
                      onClick={startGitHubLogin}
                      disabled={authInProgress}
                      className={`btn-primary w-full flex items-center justify-center space-x-2 ${authInProgress ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {authInProgress ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white" />
                          <span>Waiting...</span>
                        </>
                      ) : (
                        <>
                          <LogIn size={18} />
                          <span>Sign in with GitHub</span>
                        </>
                      )}
                    </button>
                    {authError && (
                      <div className="text-xs text-red-400 text-center">{authError}</div>
                    )}
                  </div>
                  <button
                    onClick={() => window.open(githubService.getRepoUrl(), '_blank')}
                    className="btn-success w-full flex items-center justify-center space-x-2"
                  >
                    <Github size={18} />
                    <span>Star Repository</span>
                  </button>
                  <button
                    onClick={refreshGithubStatus}
                    disabled={checkingGithub}
                    className="btn-secondary w-full flex items-center justify-center space-x-2"
                  >
                    {checkingGithub ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                    <span>Check Status</span>
                  </button>
                  {authInProgress && (
                    <p className="text-xs text-gray-500 text-center">
                      Waiting for OAuth completion... ({authPollTries})
                    </p>
                  )}
                </div>
              )}
              <p className="text-xs text-gray-500">Status refresh also happens automatically every few minutes.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
