(function () {
  "use strict";

  const MINTLIFY_BASE = "https://www.mintlify.com";
  const ACTION_BTN_ID = "mintlify-action-btn";

  function parseGitHubRepo() {
    const path = window.location.pathname.replace(/^\//, "").replace(/\/$/, "");
    const segments = path.split("/");
    if (segments.length < 2) return null;

    const owner = segments[0];
    const repo = segments[1];

    const reserved = [
      "settings", "marketplace", "explore", "topics", "trending",
      "collections", "events", "sponsors", "login", "signup",
      "notifications", "new", "organizations", "features", "pricing",
    ];
    if (reserved.includes(owner)) return null;

    return { owner, repo, fullName: `${owner}/${repo}` };
  }

  function getMintlifyUrl(owner, repo) {
    return `${MINTLIFY_BASE}/${owner}/${repo}`;
  }

  function injectActionButton(owner, repo) {
    if (document.getElementById(ACTION_BTN_ID)) return;

    const actionList = document.querySelector(
      'ul.pagehead-actions, .d-flex.gap-2 .d-flex, #repository-details-container ul'
    );

    if (!actionList) return;

    const li = document.createElement("li");
    li.style.display = "inline-block";
    li.id = ACTION_BTN_ID;

    const link = document.createElement("a");
    link.href = getMintlifyUrl(owner, repo);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "mintlify-repo-action-btn";
    link.innerHTML = `
      <span>View Docs on Mintlify</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
    `;

    li.appendChild(link);
    actionList.insertBefore(li, actionList.firstChild);
  }

  function cleanup() {
    const actionBtn = document.getElementById(ACTION_BTN_ID);
    if (actionBtn) actionBtn.remove();
  }

  function init() {
    chrome.storage.sync.get({ enabled: true }, (settings) => {
      if (!settings.enabled) {
        cleanup();
        return;
      }

      const info = parseGitHubRepo();
      if (!info) {
        cleanup();
        return;
      }

      injectActionButton(info.owner, info.repo);
    });
  }

  init();

  let lastUrl = location.href;
  const observer = new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      cleanup();
      setTimeout(init, 500);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  chrome.storage.onChanged.addListener(() => {
    cleanup();
    init();
  });
})();
