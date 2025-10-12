import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, RotateCcw, Search, ExternalLink, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { aiService, AIConfig, ChatMessage } from '../../services/ai.service';
import { ProblemDetail, Problem } from '../../services/leetcode.service';

interface ProblemContext {
  title: string;
  titleSlug: string;
  questionFrontendId: string;
  description: string;
  difficulty: string;
}

const AIAssistant: React.FC = () => {
  const [config, setConfig] = useState<AIConfig | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [problemContext, setProblemContext] = useState<ProblemContext | null>(null);
  const [streamingMessage, setStreamingMessage] = useState('');
  
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);
  
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Problem[]>([]);
  const [searching, setSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [detectingProblem, setDetectingProblem] = useState(false);

  useEffect(() => {
    loadConfig();
    loadPersistedState();
  }, []);

  useEffect(() => {
    
    if (streamingMessage && shouldAutoScroll) {
      scrollToBottom();
    }
  }, [streamingMessage]);

  useEffect(() => {
    
    if (messages.length > 0 && !streamingMessage && shouldAutoScroll) {
      scrollToBottom();
    }
  }, [messages.length]);

  
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isAtBottom = Math.abs(element.scrollHeight - element.scrollTop - element.clientHeight) < 50;
    setShouldAutoScroll(isAtBottom);
  };

  
  useEffect(() => {
    if (problemContext) {
      saveChatToStorage();
    }
  }, [messages, problemContext]);

  const scrollToBottom = (smooth: boolean = true) => {
    const el = chatContainerRef.current;
    if (!el) return;
    
    const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto';
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  const loadConfig = async () => {
    const cfg = await aiService.getConfig();
    setConfig(cfg);
  };

  const loadPersistedState = async () => {
    try {
      chrome.storage.local.get(['ai_chat_history', 'ai_problem_context'], (result) => {
        if (result.ai_problem_context) {
          setProblemContext(result.ai_problem_context);
        } else {
          
          detectCurrentProblem();
        }
        
        if (result.ai_chat_history && Array.isArray(result.ai_chat_history)) {
          setMessages(result.ai_chat_history);
        }
      });
    } catch (error) {
      console.error('Failed to load persisted chat:', error);
      
      detectCurrentProblem();
    }
  };

  const saveChatToStorage = () => {
    try {
      chrome.storage.local.set({
        ai_chat_history: messages,
        ai_problem_context: problemContext,
      });
    } catch (error) {
      console.error('Failed to save chat to storage:', error);
    }
  };

  const clearChatStorage = () => {
    try {
      chrome.storage.local.remove(['ai_chat_history', 'ai_problem_context']);
    } catch (error) {
      console.error('Failed to clear chat storage:', error);
    }
  };

  const detectCurrentProblem = async () => {
    setDetectingProblem(true);
    try {
      const response = await chrome.runtime.sendMessage({ 
        action: 'getCurrentProblem' 
      });
      
      if (response.success && response.data) {
        const problem: ProblemDetail = response.data;
        setProblemContext({
          title: problem.title,
          titleSlug: problem.titleSlug,
          questionFrontendId: problem.questionFrontendId,
          description: stripHtml(problem.content),
          difficulty: problem.difficulty,
        });
      }
    } catch (error) {
      console.error('Failed to detect current problem:', error);
    } finally {
      setDetectingProblem(false);
    }
  };

  const stripHtml = (html: string): string => {
    const tmp = document.createElement('DIV');
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || '';
  };

  const searchProblems = async () => {
    if (!searchTerm.trim()) return;
    
    setSearching(true);
    setShowSearchResults(true);
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'searchProblems',
        keyword: searchTerm,
      });
      
      if (response.success) {
        setSearchResults(response.data || []);
      }
    } catch (error) {
      console.error('Failed to search problems:', error);
    } finally {
      setSearching(false);
    }
  };

  const selectProblem = async (problem: Problem) => {
    setShowSearchResults(false);
    setSearchTerm('');
    setLoading(true);
    
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'getProblemDetail',
        titleSlug: problem.titleSlug,
      });
      
      if (response.success && response.data) {
        const detail: ProblemDetail = response.data;
        const newContext = {
          title: detail.title,
          titleSlug: detail.titleSlug,
          questionFrontendId: detail.questionFrontendId,
          description: stripHtml(detail.content),
          difficulty: detail.difficulty,
        };
        
        
        if (problemContext?.titleSlug !== detail.titleSlug) {
          setMessages([]);
          clearChatStorage();
        }
        
        setProblemContext(newContext);
      }
    } catch (error) {
      console.error('Failed to load problem:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || !config?.apiKey || !problemContext) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: Date.now(),
    };

    setMessages([...messages, userMessage]);
    setInputMessage('');
    setLoading(true);
    setStreamingMessage('');
    setShouldAutoScroll(true); 

    try {
      let fullResponse = '';
      
      await aiService.sendMessageStream(
        problemContext.title,
        problemContext.description,
        inputMessage,
        messages, 
        (chunk: string) => {
          fullResponse += chunk;
          setStreamingMessage(fullResponse);
        }
      );

      
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: fullResponse,
        timestamp: Date.now(),
      };

      const updatedMessages = [...messages, userMessage, assistantMessage];
      setMessages(updatedMessages);
      setStreamingMessage('');
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `Error: ${error.message || 'Failed to get response'}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setStreamingMessage('');
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (messages.length === 0) return;
    
    if (confirm('Clear all chat history for this problem?')) {
      setMessages([]);
      clearChatStorage();
    }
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

  if (!config) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-leetcode-orange"></div>
          <p className="mt-4 text-gray-400">Loading AI assistant...</p>
        </div>
      </div>
    );
  }

  if (!config.apiKey) {
    return (
      <div className="p-4">
        <div className="card text-center">
          <Bot size={48} className="mx-auto mb-4 text-gray-500" />
          <h3 className="text-lg font-bold mb-2">AI Assistant Not Configured</h3>
          <p className="text-gray-400 mb-4">
            Please configure your AI provider and API key in Settings to use the AI assistant.
          </p>
          <button
            onClick={() => {
              chrome.storage.local.set({ requested_view: 'settings' });
            }}
            className="btn-primary"
          >
            Go to Settings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {}
      <div className="bg-leetcode-dark border-b border-gray-800 px-3 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 min-w-0">
            <Bot className="text-leetcode-orange flex-shrink-0" size={18} />
            <div className="min-w-0">
              <h2 className="font-bold text-sm md:text-base">AI Assistant</h2>
              <p className="text-xs text-gray-400 truncate">{config.provider} • {config.model}</p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="text-gray-400 hover:text-white flex-shrink-0 p-1"
            title="Clear chat"
            aria-label="Clear chat"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {}
      {!problemContext ? (
        <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
          <div className="card">
            <h3 className="font-bold text-sm md:text-base mb-2 md:mb-3 flex items-center space-x-2">
              <Search size={16} className="text-leetcode-orange" />
              <span>Select a Problem</span>
            </h3>
            
            <div className="space-y-2 md:space-y-3">
              <button
                onClick={detectCurrentProblem}
                disabled={detectingProblem}
                className="btn-primary w-full flex items-center justify-center space-x-2 text-sm"
              >
                <RefreshCw size={16} className={detectingProblem ? 'animate-spin' : ''} />
                <span>{detectingProblem ? 'Detecting...' : 'Detect Current Problem'}</span>
              </button>

              <div className="relative">
                <div className="text-sm text-gray-400 text-center mb-2">OR</div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Search by number or title (e.g. '1' or 'Two Sum')"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && searchProblems()}
                    className="input flex-1"
                  />
                  <button
                    onClick={searchProblems}
                    disabled={searching || !searchTerm.trim()}
                    className="btn-secondary"
                    aria-label="Search problems"
                    title="Search problems"
                  >
                    <Search size={20} className={searching ? 'animate-spin' : ''} />
                  </button>
                </div>

                {}
                {showSearchResults && searchResults.length > 0 && (
                  <div className="absolute top-full mt-2 w-full bg-leetcode-dark border border-gray-700 rounded-lg shadow-lg max-h-64 overflow-y-auto z-10">
                    {searchResults.map((problem) => (
                      <button
                        key={problem.titleSlug}
                        onClick={() => selectProblem(problem)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-700 border-b border-gray-800 last:border-b-0 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-400 text-sm">#{problem.questionFrontendId}</span>
                              <span className="font-medium">{problem.title}</span>
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className={`text-xs ${getDifficultyColor(problem.difficulty)}`}>
                                {problem.difficulty}
                              </span>
                              <span className="text-xs text-gray-500">•</span>
                              <span className="text-xs text-gray-500">{problem.acRate.toFixed(1)}% AC</span>
                            </div>
                          </div>
                          <ExternalLink size={16} className="text-gray-500" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {showSearchResults && searchResults.length === 0 && !searching && (
                  <div className="absolute top-full mt-2 w-full bg-leetcode-dark border border-gray-700 rounded-lg shadow-lg p-4 text-center text-gray-400 z-10">
                    No problems found
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700 rounded-lg text-sm text-blue-300">
              <p className="font-semibold mb-1">💡 Tip:</p>
              <p>Open a LeetCode problem in your browser, then click "Detect Current" to automatically load it.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {}
          <div className="bg-leetcode-darker border-b border-gray-800 px-4 py-2 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs text-gray-400">Current Problem:</p>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-500">#{problemContext.questionFrontendId}</span>
                  <p className="text-sm font-semibold">{problemContext.title}</p>
                  <span className={`text-xs ${getDifficultyColor(problemContext.difficulty)}`}>
                    {problemContext.difficulty}
                  </span>
                </div>
              </div>
              <button
                onClick={() => {
                  setProblemContext(null);
                  setMessages([]);
                  setSearchResults([]);
                  clearChatStorage();
                }}
                className="text-gray-400 hover:text-white text-xs"
                title="Change problem"
              >
                Change
              </button>
            </div>
          </div>

          {}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4 min-h-0"
            onScroll={handleScroll}
          >
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <Bot size={48} className="mx-auto mb-4 opacity-50" />
                <p>Ask me anything about problem-solving logic!</p>
                <p className="text-sm mt-2">I'll explain the reasoning without providing code.</p>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[80%] rounded-lg px-3 md:px-4 py-2 ${
                        message.role === 'user'
                          ? 'bg-leetcode-orange text-white'
                          : 'bg-leetcode-dark text-gray-200'
                      }`}
                    >
                      {message.role === 'user' ? (
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      ) : (
                        <div className="text-sm prose prose-invert prose-sm max-w-none markdown-content">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeHighlight, rehypeRaw, rehypeKatex]}
                            components={{
                              code({ className, children, ...props }: any) {
                                const inline = !className;
                                return !inline ? (
                                  <code className={className} {...props}>
                                    {children}
                                  </code>
                                ) : (
                                  <code className="bg-gray-800 px-1 py-0.5 rounded text-xs" {...props}>
                                    {children}
                                  </code>
                                );
                              },
                              p({ children }) {
                                return <p className="mb-2 last:mb-0">{children}</p>;
                              },
                              ul({ children }) {
                                return <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>;
                              },
                              ol({ children }) {
                                return <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>;
                              },
                              li({ children }) {
                                
                                return <li className="text-gray-300 ml-4">{children}</li>;
                              },
                              pre({ children }) {
                                return <pre className="bg-gray-900 rounded p-2 overflow-x-auto my-2 text-xs">{children}</pre>;
                              },
                              h1({ children }) {
                                return <h1 className="text-lg font-bold mb-2 mt-3">{children}</h1>;
                              },
                              h2({ children }) {
                                return <h2 className="text-base font-bold mb-2 mt-2">{children}</h2>;
                              },
                              h3({ children }) {
                                return <h3 className="text-sm font-bold mb-1 mt-2">{children}</h3>;
                              },
                              blockquote({ children }) {
                                return <blockquote className="border-l-4 border-leetcode-orange pl-3 my-2 text-gray-400 italic">{children}</blockquote>;
                              },
                              a({ href, children }) {
                                return <a href={href} className="text-leetcode-orange hover:underline" target="_blank" rel="noopener noreferrer">{children}</a>;
                              },
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      )}
                      <p className="text-xs opacity-70 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </>
            )}
            
            {}
            {streamingMessage && (
              <div className="flex justify-start">
                <div className="max-w-[85%] md:max-w-[80%] rounded-lg px-3 md:px-4 py-2 bg-leetcode-dark text-gray-200">
                  <div className="text-sm prose prose-invert prose-sm max-w-none markdown-content">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeHighlight, rehypeRaw, rehypeKatex]}
                      components={{
                        code({ className, children, ...props }: any) {
                          const inline = !className;
                          return !inline ? (
                            <code className={className} {...props}>
                              {children}
                            </code>
                          ) : (
                            <code className="bg-gray-800 px-1 py-0.5 rounded text-xs" {...props}>
                              {children}
                            </code>
                          );
                        },
                        p({ children }) {
                          return <p className="mb-2 last:mb-0">{children}</p>;
                        },
                        pre({ children }) {
                          return <pre className="bg-gray-900 rounded p-2 overflow-x-auto my-2 text-xs">{children}</pre>;
                        },
                      }}
                    >
                      {streamingMessage}
                    </ReactMarkdown>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <div className="w-1.5 h-1.5 bg-leetcode-orange rounded-full animate-pulse"></div>
                    <span className="text-xs text-gray-400">typing...</span>
                  </div>
                </div>
              </div>
            )}
            
            {loading && !streamingMessage && (
              <div className="flex justify-start">
                <div className="bg-leetcode-dark rounded-lg px-4 py-2">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce bounce-delay-1"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce bounce-delay-2"></div>
                  </div>
                </div>
              </div>
            )}
            
            {}
            <div className="h-2" />
          </div>

          {}
          <div className="border-t border-gray-800 p-3 md:p-4 flex-shrink-0 bg-leetcode-darker relative z-10">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Ask about problem logic..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
                className="input flex-1"
                disabled={loading}
              />
              <button
                onClick={sendMessage}
                disabled={loading || !inputMessage.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
                title="Send message"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAssistant;
