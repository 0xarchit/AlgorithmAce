(async () => {
  const setStatus = (html: string, cls?: string) => {
    const el = document.getElementById("msg");
    if (el) {
      el.innerHTML = html;
      el.className = "status " + (cls || "");
    }
  };
  console.log("[AuthCallback] Page loaded, parsing fragment");
  try {
    const hash = location.hash.startsWith("#")
      ? location.hash.substring(1)
      : "";
    const params = new URLSearchParams(hash);
    const token = params.get("token");
    const login = params.get("login");
    const starredParam = params.get("starred");
    const starred = starredParam === "true";
    console.log("[AuthCallback] Extracted params", {
      tokenPresent: !!token,
      login,
      starredParam,
    });
    if (!token) {
      setStatus("Missing token in callback. <br/>Please retry sign‑in.", "err");
      return;
    }
    await chrome.storage.local.set({ github_oauth_token: token });
    console.log("[AuthCallback] Token stored in chrome.storage.local");

    try {
      const resp = await fetch("https://git-auth.0xarchit.is-a.dev/verify", {
        headers: { Authorization: "Bearer " + token },
      });
      if (resp.ok) {
        const j = await resp.json();
        console.log("[AuthCallback] /verify response", j);
        await chrome.storage.local.set({
          github_verified: !!j.starred,
          github_verified_timestamp: Date.now(),
          github_verified_cache: { login: j.login, starred: !!j.starred },
          github_verified_cache_ts: Date.now(),
          github_login: j.login,
        });
        chrome.runtime.sendMessage({
          type: "githubAuthComplete",
          login: j.login,
          starred: !!j.starred,
        });
      } else {
        console.warn("[AuthCallback] /verify failed status", resp.status);
        chrome.runtime.sendMessage({
          type: "githubAuthComplete",
          login,
          starred,
        });
      }
    } catch (e) {
      console.error("[AuthCallback] Verify error", e);
      chrome.runtime.sendMessage({
        type: "githubAuthComplete",
        login,
        starred,
      });
    }
    setStatus(
      'Authentication complete.<br/><span class="ok">You can close this window.</span>',
      "ok"
    );
  } catch (e: any) {
    console.error("[AuthCallback] Exception", e);
    setStatus("Error: " + (e.message || e), "err");
  }
  const btn = document.getElementById("closeBtn");
  if (btn) {
    btn.style.display = "block";
    btn.onclick = () => window.close();
  }
  setTimeout(() => {
    window.close();
  }, 1500);
})();
