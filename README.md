# Zendesk Utilities — Chrome / Edge Extension

A lightweight browser extension that adds two quality-of-life tools to Zendesk's Agent Workspace.

Read the [case study](https://www.ronaldoparson.com/blog/zendesk-utilities) for why I built it and how it works.

---

## Features

### 🔍 Search Button
A magnifying-glass button that sits in the tab bar, right next to the **+** button. Click it to open Zendesk search — you can configure whether it opens a full search tab or the inline search overlay (see [Preferences](#preferences)).

### 📋 Copy Ticket Number
A copy icon that appears inline in the breadcrumb next to **Ticket #XXXXX**. Click it to copy the raw ticket number (no `#`) to your clipboard. A "Copied!" tooltip confirms the action.

---

## Installation

> Requires Chrome 102+ or Edge 102+. No account or sign-in needed.

1. Download or clone this repository to your computer.
2. Open your browser and navigate to:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Enable **Developer mode** (toggle in the top-right corner).
4. Click **Load unpacked**.
5. Select the `Zendesk Extension` folder (the one containing `manifest.json`).
6. The extension is now active. Navigate to any Zendesk ticket to see the buttons.

> **Tip:** The extension only activates on `*.zendesk.com` pages — it is completely inactive on all other sites.

---

## Preferences

Click the extension icon in the browser toolbar to open the settings popup.

| Setting | Description |
|---------|-------------|
| **Open search tab** *(default)* | Triggers the **+** → Search flow, opening a new search workspace tab |
| **Open search box** | Clicks Zendesk's native search button, toggling the inline search overlay |

Your preference is saved automatically and syncs across Chrome profiles if you're signed into the browser.

---

## Updating the Extension

After making code changes:

1. Go to `chrome://extensions` (or `edge://extensions`).
2. Find **Zendesk Utilities** and click the **↺ refresh** icon.
3. Reload the Zendesk tab.

---

## Troubleshooting

### Buttons not appearing
Zendesk updates their UI periodically. If a button stops appearing, the DOM selectors may have changed.

1. On a Zendesk ticket page, press **F12** to open DevTools.
2. Inspect the tab bar and breadcrumb areas and verify the `data-test-id` values match those in `content.js`:

| Element | Current selector |
|---------|-----------------|
| Tab bar container | `[data-test-id="header-tablist"]` |
| Add (+) button | `[data-test-id="header-toolbar-add-menu-button"]` |
| Native search button | `[data-test-id="header-toolbar-search-button"]` |
| Breadcrumb nav | `nav[aria-label="Ticket page location"]` |
| Ticket breadcrumb item | `[data-test-id="tabs-section-nav-item-ticket"]` |

3. Update the `SEL` object at the top of `content.js` if any values have changed.
4. Reload the extension.

### "Open search tab" opens Add menu but doesn't click Search
The extension waits 120 ms after clicking **+** for the dropdown to render, then searches for a menu item containing the word "Search". If Zendesk's dropdown text has changed, update the regex in `handleSearchClick` inside `content.js`:

```js
if (/search/i.test(item.textContent))
```

### Clipboard copy not working
Some browser/OS combinations restrict `navigator.clipboard` on non-HTTPS pages. The extension includes a `document.execCommand('copy')` fallback — if copying still fails, ensure you are on `https://` (all Zendesk Agent Workspace pages are).

---

## File Structure

```
Zendesk Extension/
├── manifest.json        — Extension entry point (Manifest V3)
├── content.js           — Injected into every Zendesk page
├── styles.css           — Button and tooltip styles
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── popup/
    ├── popup.html       — Settings popup UI
    ├── popup.css        — Popup styles
    └── popup.js         — Reads/writes preference via chrome.storage.sync
```

---

## Privacy

This extension:
- Runs **only** on `*.zendesk.com` pages
- Stores **one preference key** (`searchMode`) in `chrome.storage.sync` — no personal data
- Makes **no network requests**
- Has no analytics, no tracking, no external dependencies
