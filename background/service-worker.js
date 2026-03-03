chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.set({ enabled: true });
});

chrome.action.onClicked.addListener((tab) => {
  if (!tab.url || !tab.url.startsWith("https://github.com/")) return;

  const path = new URL(tab.url).pathname.replace(/^\//, "").replace(/\/$/, "");
  const segments = path.split("/");
  if (segments.length < 2) return;

  const owner = segments[0];
  const repo = segments[1];
  const mintlifyUrl = `https://www.mintlify.com/${owner}/${repo}`;

  chrome.tabs.create({ url: mintlifyUrl });
});
