import { leetCodeService } from "../services/leetcode.service";
import { githubService } from "../services/github.service";

const ALARM_DAILY_POTD = "daily_potd";
const ALARM_GITHUB_CHECK = "github_star_check";

const WORKER_BASE = "https://git-auth.0xarchit.is-a.dev";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "startGitHubOAuth") {
    handleGitHubOAuth(message.redirectUri)
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

async function handleGitHubOAuth(redirectUri: string) {
  console.log("[Background] Starting GitHub OAuth with redirect:", redirectUri);
  const startUrl = `${WORKER_BASE}/auth/github/start?redirect_uri=${encodeURIComponent(
    redirectUri
  )}`;

  console.log("[Background] Opening OAuth URL:", startUrl);

  return new Promise((resolve, reject) => {
    let authWindowId: number | null = null;
    let resolved = false;

    const windowRemovedListener = (windowId: number) => {
      if (windowId === authWindowId) {
        chrome.tabs.onUpdated.removeListener(tabUpdateListener);
        chrome.windows.onRemoved.removeListener(windowRemovedListener);

        if (!resolved) {
          console.log("[Background] OAuth window closed without token");
          reject(new Error("OAuth cancelled or failed"));
        }
      }
    };

    const tabUpdateListener = (
      _tabId: number,
      _changeInfo: chrome.tabs.TabChangeInfo,
      tab: chrome.tabs.Tab
    ) => {
      if (!authWindowId || !tab.windowId || tab.windowId !== authWindowId)
        return;
      if (!tab.url) return;

      console.log("[Background] Tab update:", tab.url);

      if (
        tab.url.startsWith("chrome-extension://") &&
        tab.url.includes("#token=")
      ) {
        console.log("[Background] Token found in URL!");
        resolved = true;

        try {
          const url = new URL(tab.url);
          const hash = url.hash.startsWith("#") ? url.hash.substring(1) : "";
          const params = new URLSearchParams(hash);
          const token = params.get("token");
          const login = params.get("login");
          const starred = params.get("starred") === "true";

          console.log("[Background] Extracted:", {
            tokenPresent: !!token,
            login,
            starred,
          });

          if (token) {
            chrome.storage.local.set(
              { github_oauth_token: token },
              async () => {
                console.log("[Background] Token stored");

                try {
                  const resp = await fetch(`${WORKER_BASE}/verify`, {
                    headers: { Authorization: `Bearer ${token}` },
                  });

                  if (resp.ok) {
                    const json = await resp.json();
                    console.log("[Background] Verification successful:", json);

                    await chrome.storage.local.set({
                      github_verified: !!json.starred,
                      github_verified_timestamp: Date.now(),
                      github_verified_cache: {
                        login: json.login,
                        starred: !!json.starred,
                      },
                      github_verified_cache_ts: Date.now(),
                      github_login: json.login,
                    });

                    chrome.runtime.sendMessage({
                      type: "githubAuthComplete",
                      login: json.login,
                      starred: !!json.starred,
                    });
                  }
                } catch (verifyErr) {
                  console.error("[Background] Verify error:", verifyErr);
                }

                if (authWindowId) {
                  chrome.windows.remove(authWindowId).catch(() => {});
                }

                chrome.tabs.onUpdated.removeListener(tabUpdateListener);
                chrome.windows.onRemoved.removeListener(windowRemovedListener);
                resolve(undefined);
              }
            );
          }
        } catch (e) {
          console.error("[Background] Error extracting token:", e);
        }
      }
    };

    chrome.windows.create(
      {
        url: startUrl,
        type: "popup",
        width: 600,
        height: 700,
        focused: true,
      },
      (window) => {
        if (!window || !window.id) {
          reject(new Error("Failed to open OAuth window"));
          return;
        }

        authWindowId = window.id;
        console.log("[Background] OAuth window opened:", window.id);

        chrome.tabs.onUpdated.addListener(tabUpdateListener);

        const timeout = setTimeout(() => {
          if (!resolved) {
            console.error("[Background] OAuth timeout - closing window");
            chrome.tabs.onUpdated.removeListener(tabUpdateListener);
            chrome.windows.onRemoved.removeListener(windowRemovedListener);
            if (authWindowId) {
              chrome.windows.remove(authWindowId).catch(() => {});
            }
            reject(new Error("OAuth timeout"));
          }
        }, 120000);

        const windowRemovedListener = (windowId: number) => {
          if (windowId === authWindowId) {
            clearTimeout(timeout);
            chrome.tabs.onUpdated.removeListener(tabUpdateListener);
            chrome.windows.onRemoved.removeListener(windowRemovedListener);

            if (!resolved) {
              console.log("[Background] OAuth window closed without token");
              reject(new Error("OAuth cancelled or failed"));
            }
          }
        };

        chrome.windows.onRemoved.addListener(windowRemovedListener);
      }
    );
  });
}
chrome.runtime.onInstalled.addListener(() => {
  console.log("AlgorithmAce installed!");

  chrome.alarms.create(ALARM_DAILY_POTD, {
    when: getNextNotificationTime(),
    periodInMinutes: 24 * 60,
  });

  chrome.alarms.create(ALARM_GITHUB_CHECK, {
    delayInMinutes: 5,
    periodInMinutes: 120,
  });

  showWelcomeNotification();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  console.log("Alarm triggered:", alarm.name);

  if (alarm.name === ALARM_DAILY_POTD) {
    handleDailyPOTD();
  } else if (alarm.name === ALARM_GITHUB_CHECK) {
    handleGitHubStarCheck();
  }
});

chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId.startsWith("potd_")) {
    const slug = notificationId.replace("potd_", "");
    chrome.tabs.create({
      url: `https://leetcode.com/problems/${slug}/`,
    });
  } else if (notificationId === "github_star") {
    chrome.tabs.create({
      url: githubService.getRepoUrl(),
    });
  }
});

async function handleDailyPOTD() {
  try {
    const potd = await leetCodeService.getProblemOfTheDay();
    const motivationalQuotes = [
      "Start your day with a coding challenge! 💻",
      "Every problem solved is a step forward! 🚀",
      "Challenge yourself and grow! 🌱",
      "Consistency is the key to success! 🔑",
      "Let's solve today's challenge! 💪",
    ];

    const randomQuote =
      motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

    const difficultyEmoji = {
      Easy: "🟢",
      Medium: "🟡",
      Hard: "🔴",
    };

    chrome.notifications.create(`potd_${potd.question.titleSlug}`, {
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon128.png"),
      title: "📅 Problem of the Day",
      message: `${difficultyEmoji[potd.question.difficulty]} ${
        potd.question.title
      }\n\n${randomQuote}`,
      priority: 2,
      requireInteraction: false,
    });

    console.log("POTD notification sent:", potd.question.title);
  } catch (error) {
    console.error("Failed to send POTD notification:", error);
  }
}

async function handleGitHubStarCheck() {
  try {
    chrome.storage.local.get(["github_oauth_token"], async (data) => {
      const token = data.github_oauth_token;
      if (!token) {
        chrome.storage.local.set({ github_verified: false });
        return;
      }
      try {
        const status = await githubService.verifyWithServer(true);
        chrome.storage.local.set({
          github_verified: !!status?.starred,
          github_verified_timestamp: Date.now(),
        });
        if (!status?.starred) {
          chrome.storage.local.get(["last_star_reminder"], (d) => {
            const lastReminder = d.last_star_reminder || 0;
            const daysSinceReminder =
              (Date.now() - lastReminder) / (1000 * 60 * 60 * 24);
            if (daysSinceReminder >= 1) {
              chrome.notifications.create("github_star", {
                type: "basic",
                iconUrl: chrome.runtime.getURL("icons/icon128.png"),
                title: "⭐ Support AlgorithmAce",
                message:
                  "Sign in & star our GitHub repo to unlock all AI and social features!",
                priority: 1,
                requireInteraction: false,
              });
              chrome.storage.local.set({ last_star_reminder: Date.now() });
            }
          });
        }
      } catch (e) {
        console.error("Server verify failed", e);
      }
    });
  } catch (error) {
    console.error("GitHub star check failed:", error);
  }
}

function showWelcomeNotification() {
  chrome.notifications.create("welcome", {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon128.png"),
    title: "🎉 Welcome to AlgorithmAce!",
    message:
      "Your AI-powered LeetCode companion is ready. Click the extension icon to get started!",
    priority: 2,
    requireInteraction: false,
  });
}

function getNextNotificationTime(): number {
  const now = new Date();
  const next = new Date();
  next.setHours(9, 0, 0, 0);

  if (now.getHours() >= 9) {
    next.setDate(next.getDate() + 1);
  }

  return next.getTime();
}

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.action === "getPOTD") {
    leetCodeService
      .getProblemOfTheDay()
      .then((potd) => sendResponse({ success: true, data: potd }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "getUserStats") {
    leetCodeService
      .getUserStats(request.username)
      .then((stats) => sendResponse({ success: true, data: stats }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "getUserProfile") {
    leetCodeService
      .getUserProfile(request.username)
      .then((profile) => sendResponse({ success: true, data: profile }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "searchProblems") {
    leetCodeService
      .searchProblems(request.keyword, request.difficulty, request.tags)
      .then((problems) => sendResponse({ success: true, data: problems }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "getProblemDetail") {
    leetCodeService
      .getProblemDetail(request.titleSlug)
      .then((problem) => sendResponse({ success: true, data: problem }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (request.action === "getCurrentProblem") {
    leetCodeService
      .getCurrentProblemFromTab()
      .then((problem) => sendResponse({ success: true, data: problem }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

console.log("AlgorithmAce background service worker loaded");
