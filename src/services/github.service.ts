import axios from "axios";

const WORKER_BASE = "https://git-auth.0xarchit.is-a.dev";

const GITHUB_API = "https://api.github.com";
const REPO_OWNER = "0xarchit";
const REPO_NAME = "AlgorithmAce";
const CACHE_DURATION = 60 * 60 * 1000;

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
}

class GitHubService {
  async checkIfStarred(username: string): Promise<boolean> {
    const cacheKey = `github_star_${username}`;
    const cached = await this.getFromCache(cacheKey);

    if (cached !== null) {
      console.log("Using cached star status:", cached);
      return cached;
    }

    try {
      console.log(
        `Checking if ${username} has starred ${REPO_OWNER}/${REPO_NAME}...`
      );

      const url = `${GITHUB_API}/users/${username}/starred`;
      console.log("Fetching URL:", url);

      const response = await axios.get(url, {
        params: {
          per_page: 100,
        },
        headers: {
          Accept: "application/vnd.github.v3+json",
        },
      });

      console.log(
        `Fetched ${response.data.length} starred repos for ${username}`
      );

      const starredRepos = response.data;
      const hasStarred = starredRepos.some((repo: any) => {
        const match =
          repo.owner.login.toLowerCase() === REPO_OWNER.toLowerCase() &&
          repo.name.toLowerCase() === REPO_NAME.toLowerCase();
        if (match) {
          console.log("Found matching repo:", repo.full_name);
        }
        return match;
      });

      console.log("Has starred:", hasStarred);

      console.log(
        "First 5 starred repos:",
        starredRepos.slice(0, 5).map((r: any) => r.full_name)
      );

      await this.saveToCache(cacheKey, hasStarred);
      return hasStarred;
    } catch (error: any) {
      console.error("GitHub API Error:", error);
      console.error("Error details:", error.response?.data || error.message);
      return false;
    }
  }

  async beginOAuth(redirectAfter?: string): Promise<void> {
    const extensionOrigin = chrome.runtime.getURL("");
    const internalCallback = `${extensionOrigin}auth_callback.html`;
    const desiredRedirect = redirectAfter || internalCallback;

    console.log("[GitHubService] Starting OAuth via background script");
    console.log("[GitHubService] Redirect URI:", desiredRedirect);

    try {
      chrome.runtime.sendMessage(
        {
          type: "startGitHubOAuth",
          redirectUri: desiredRedirect,
        },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error(
              "[GitHubService] Message error:",
              chrome.runtime.lastError
            );
            return;
          }
          if (response?.success) {
            console.log("[GitHubService] OAuth completed successfully");
          } else {
            console.error("[GitHubService] OAuth failed:", response?.error);
          }
        }
      );
    } catch (e) {
      console.error("[GitHubService] OAuth start failed", e);
    }
  }

  async hasToken(): Promise<boolean> {
    return new Promise((resolve) => {
      chrome.storage.local.get(["github_oauth_token"], (d) => {
        console.log("[GitHubService] hasToken check:", {
          hasToken: !!d.github_oauth_token,
        });
        resolve(!!d.github_oauth_token);
      });
    });
  }

  async verifyWithServer(
    force = false
  ): Promise<{ login: string; starred: boolean } | null> {
    console.log("[GitHubService] verifyWithServer called, force =", force);
    return new Promise((resolve) => {
      chrome.storage.local.get(
        [
          "github_oauth_token",
          "github_verified_cache",
          "github_verified_cache_ts",
          "github_login",
        ],
        async (data) => {
          console.log("[GitHubService] Storage data:", {
            hasToken: !!data.github_oauth_token,
            hasCache: !!data.github_verified_cache,
            cacheAge: data.github_verified_cache_ts
              ? Date.now() - data.github_verified_cache_ts
              : "N/A",
          });
          const token = data.github_oauth_token;
          if (!token) {
            console.log("[GitHubService] No token found, returning null");
            return resolve(null);
          }
          const cached = data.github_verified_cache;
          const ts = data.github_verified_cache_ts;
          if (!force && cached && ts && Date.now() - ts < 10 * 60 * 1000) {
            console.log("[GitHubService] Using cached verification:", cached);
            return resolve(cached);
          }
          try {
            console.log(
              "[GitHubService] Fetching fresh verification from server..."
            );

            const endpoint = force
              ? `${WORKER_BASE}/verify/refresh`
              : `${WORKER_BASE}/verify`;
            console.log("[GitHubService] Calling endpoint:", endpoint);
            const resp = await fetch(endpoint, {
              headers: { Authorization: `Bearer ${token}` },
            });
            console.log("[GitHubService] Verify response status:", resp.status);
            if (!resp.ok) {
              console.error(
                "[GitHubService] Verify failed with status:",
                resp.status
              );
              return resolve(null);
            }
            const json = await resp.json();
            console.log("[GitHubService] Verify response:", json);
            const result = { login: json.login, starred: json.starred };
            await chrome.storage.local.set({
              github_verified_cache: result,
              github_verified_cache_ts: Date.now(),
              github_login: json.login,
            });
            console.log("[GitHubService] Verification cached successfully");
            resolve(result);
          } catch (e) {
            console.error("[GitHubService] Verify error:", e);
            resolve(null);
          }
        }
      );
    });
  }

  async logout(): Promise<void> {
    chrome.storage.local.get(["github_oauth_token"], async (data) => {
      const token = data.github_oauth_token;
      if (!token) return;
      try {
        await fetch(`${WORKER_BASE}/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (e) {
      } finally {
        chrome.storage.local.remove([
          "github_oauth_token",
          "github_verified_cache",
          "github_verified_cache_ts",
        ]);
      }
    });
  }

  async getUserInfo(username: string): Promise<GitHubUser | null> {
    try {
      const response = await axios.get(`${GITHUB_API}/users/${username}`);
      return {
        login: response.data.login,
        name: response.data.name || response.data.login,
        avatar_url: response.data.avatar_url,
      };
    } catch (error) {
      console.error("GitHub User API Error:", error);
      return null;
    }
  }

  async getStarCount(): Promise<number> {
    try {
      const response = await axios.get(
        `${GITHUB_API}/repos/${REPO_OWNER}/${REPO_NAME}`
      );
      return response.data.stargazers_count || 0;
    } catch (error) {
      console.error("GitHub Repo API Error:", error);
      return 0;
    }
  }

  getRepoUrl(): string {
    return `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
  }

  private async getFromCache(key: string): Promise<boolean | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get([key, `${key}_timestamp`], (result) => {
        const timestamp = result[`${key}_timestamp`];
        if (timestamp && Date.now() - timestamp < CACHE_DURATION) {
          resolve(result[key]);
        } else {
          resolve(null);
        }
      });
    });
  }

  private async saveToCache(key: string, data: boolean): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set(
        {
          [key]: data,
          [`${key}_timestamp`]: Date.now(),
        },
        () => resolve()
      );
    });
  }

  async clearCache(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (items) => {
        const keysToRemove = Object.keys(items).filter((key) =>
          key.startsWith("github_star_")
        );
        chrome.storage.local.remove(keysToRemove, () => resolve());
      });
    });
  }
}

export const githubService = new GitHubService();
