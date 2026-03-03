(function () {
  const toggleEnabled = document.getElementById("toggleEnabled");
  const heroCta = document.getElementById("openDocsBtn");
  const heroTitle = document.getElementById("heroTitle");
  const repoName = document.getElementById("repoName");

  chrome.storage.sync.get({ enabled: true }, (s) => {
    toggleEnabled.checked = s.enabled;
  });

  toggleEnabled.addEventListener("change", () => {
    chrome.storage.sync.set({ enabled: toggleEnabled.checked });
  });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url || !tab.url.startsWith("https://github.com/")) {
      heroCta.classList.add("disabled");
      heroTitle.textContent = "Open a GitHub repo first";
      repoName.textContent = "";
      return;
    }

    try {
      const path = new URL(tab.url).pathname.replace(/^\//, "").replace(/\/$/, "");
      const segments = path.split("/");
      if (segments.length < 2 || !segments[0] || !segments[1]) {
        heroCta.classList.add("disabled");
        heroTitle.textContent = "Open a GitHub repo first";
        repoName.textContent = "";
        return;
      }

      const owner = segments[0];
      const repo = segments[1];

      const reserved = [
        "settings", "marketplace", "explore", "topics", "trending",
        "collections", "events", "sponsors", "login", "signup",
        "notifications", "new", "organizations", "features", "pricing",
      ];
      if (reserved.includes(owner)) {
        heroCta.classList.add("disabled");
        heroTitle.textContent = "Open a GitHub repo first";
        repoName.textContent = "";
        return;
      }

      heroTitle.textContent = "View Docs on Mintlify";
      repoName.textContent = `${owner}/${repo}`;
      heroCta.href = `https://www.mintlify.com/${owner}/${repo}`;
    } catch {
      heroCta.classList.add("disabled");
      heroTitle.textContent = "Open a GitHub repo first";
      repoName.textContent = "";
    }
  });
})();
