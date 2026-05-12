const SEL = {
  tabBar: '[data-test-id="header-tablist"]',
  addBtn: '[data-test-id="header-toolbar-add-menu-button"]',
  nativeSearchBtn: '[data-test-id="header-toolbar-search-button"]',
  breadcrumb: 'nav[aria-label="Ticket page location"]',
  ticketCrumbItem: '[data-test-id="tabs-section-nav-item-ticket"]',
};

const SEARCH_BTN_ID = 'zde-search-btn';
const TOOLTIP_ID = 'zde-tooltip';

const SEARCH_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" focusable="false" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M9.166 2.5a6.667 6.667 0 0 1 5.266 10.753l2.824 2.824a.834.834 0 0 1-1.179 1.179l-2.824-2.824A6.667 6.667 0 1 1 9.166 2.5Zm0 1.666a5.001 5.001 0 0 0 0 10 5 5 0 0 0 0-10Z"></path></svg>`;
const COPY_ICON = `<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 9a2 2 0 012-2h6a2 2 0 012 2v6a2 2 0 01-2 2H9a2 2 0 01-2-2V9z"/><path d="M5 3a2 2 0 00-2 2v6a2 2 0 002 2V5h8a2 2 0 00-2-2H5z"/></svg>`;

// ── Preference ────────────────────────────────────────────────────────────────
let searchMode = 'tab';
if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.sync.get({ searchMode: 'tab' }, (p) => { searchMode = p.searchMode; });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.searchMode) searchMode = changes.searchMode.newValue;
  });
}

// ── Tooltip ───────────────────────────────────────────────────────────────────
let tooltipTimer;
function ensureTooltip() {
  let t = document.getElementById(TOOLTIP_ID);
  if (!t) {
    t = document.createElement('div');
    t.id = TOOLTIP_ID;
    t.className = 'zde-tooltip';
    document.body.appendChild(t);
  }
  return t;
}
function flashTooltip(anchor, text) {
  const t = ensureTooltip(), r = anchor.getBoundingClientRect();
  t.textContent = text;
  t.style.left = `${r.left + r.width / 2}px`;
  t.style.top = `${r.top - 6}px`;
  clearTimeout(tooltipTimer);
  t.classList.add('zde-tooltip--visible');
  tooltipTimer = setTimeout(() => t.classList.remove('zde-tooltip--visible'), 1500);
}

// ── Search button ─────────────────────────────────────────────────────────────
function injectSearchButton() {
  if (document.getElementById(SEARCH_BTN_ID)) return;
  const tabBar = document.querySelector(SEL.tabBar);
  if (!tabBar) return;
  const addBtn = tabBar.querySelector(SEL.addBtn);
  if (!addBtn) return;

  const btn = document.createElement('button');
  btn.id = SEARCH_BTN_ID;
  btn.type = 'button';
  btn.className = 'zde-btn';
  btn.setAttribute('aria-label', 'Open search');
  btn.setAttribute('title', 'Open search');
  btn.innerHTML = SEARCH_ICON;
  btn.addEventListener('click', handleSearchClick);

  // Insert the button into the DOM first
  addBtn.insertAdjacentElement('afterend', btn);

  // Apply a ResizeObserver to perfectly sync the aspect ratio and sizing 
  // with the native addBtn, protecting against Zendesk SPA layout shifts.
  const syncSize = new ResizeObserver(() => {
    const { width, height } = addBtn.getBoundingClientRect();
    if (width > 0) {
      // Removing Math.round() ensures we capture fractional pixel values 
      // for a flawless, native-looking alignment.
      btn.style.setProperty('width', `${width}px`, 'important');
      btn.style.setProperty('height', `${height}px`, 'important');
    }
  });

  // Start watching the native button
  syncSize.observe(addBtn);
}

function handleSearchClick(e) {
  e.stopPropagation();

  if (searchMode === 'box') {
    document.querySelector(SEL.nativeSearchBtn)?.click();
    return;
  }

  // ── Native "New Tab" Trigger (CSS Cloaked) ──
  // To force Zendesk to generate a new tab, we must use its native Add menu.
  const addBtn = document.querySelector(SEL.addBtn);
  if (!addBtn) return;

  // 1. Inject a temporary CSS cloak to hide the menu before it even renders
  const style = document.createElement('style');
  style.textContent = `
    [data-test-id="header-toolbar-add-menu"],
    [data-test-id="header-toolbar-add-menu"] * {
      opacity: 0 !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(style);

  // 2. Click the native Add button to trigger Zendesk's internal render
  addBtn.click();

  // 3. Hunt for the "Search" option and click it instantly
  const findAndClickSearch = () => {
    // Look for the menu items Zendesk just generated
    const items = Array.from(document.querySelectorAll('[data-test-id="header-toolbar-add-menu"] [role="menuitem"]'));
    const searchItem = items.find(item => /search/i.test(item.textContent));

    if (searchItem) {
      searchItem.click(); // This tells Zendesk to spawn a new tab
      style.remove();     // Clean up the cloak
    } else {
      // If React hasn't painted the menu yet, check again on the next frame
      requestAnimationFrame(findAndClickSearch);
    }
  };

  // Start the hunt
  requestAnimationFrame(findAndClickSearch);

  // Safety fallback: ensure the cloak is removed after 500ms if something goes wrong
  setTimeout(() => { if (style.parentNode) style.remove(); }, 500);
}

// ── Copy button ───────────────────────────────────────────────────────────────
function buildCopyButton(crumbItem, ticketId) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'zde-btn zde-copy-btn';
  btn.setAttribute('aria-label', `Copy ticket number ${ticketId}`);
  btn.setAttribute('title', `Copy ${ticketId}`);
  btn.innerHTML = COPY_ICON;

  const h = crumbItem.getBoundingClientRect().height;
  const sz = h > 0 ? `${Math.round(h * 0.8)}px` : '27px';

  btn.style.setProperty('width', sz, 'important');
  btn.style.setProperty('height', sz, 'important');

  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    try { await navigator.clipboard.writeText(ticketId); }
    catch {
      const ta = Object.assign(document.createElement('textarea'),
        { value: ticketId, style: 'position:fixed;opacity:0;pointer-events:none' });
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    flashTooltip(btn, 'Copied!');
  });
  return btn;
}

function injectCopyButton() {
  const navs = document.querySelectorAll(SEL.breadcrumb);

  navs.forEach(nav => {
    const crumb = nav.querySelector(SEL.ticketCrumbItem);
    if (!crumb) return;

    // Extract the ticket ID from the breadcrumb text itself
    const textMatch = crumb.textContent.match(/#(\d+)/);
    if (!textMatch) return;
    const ticketId = textMatch[1];

    const nextEl = crumb.nextElementSibling;
    const isCopyBtn = nextEl && nextEl.classList.contains('zde-copy-btn');

    if (isCopyBtn) {
      // If the button exists but holds the wrong ID, remove it
      if (nextEl.getAttribute('title') !== `Copy ${ticketId}`) {
        nextEl.remove();
      } else {
        // Button is already up-to-date
        return;
      }
    }

    // Inject the new, correctly scoped button
    crumb.insertAdjacentElement('afterend', buildCopyButton(crumb, ticketId));
  });
}

// ── Unified DOM Observer & Navigation Handler ─────────────────────────────────
function onDomUpdate() {
  if (!document.getElementById(SEARCH_BTN_ID)) injectSearchButton();
  injectCopyButton();
}

// Debounce ensures we don't spam the DOM during heavy Zendesk renders
function debounce(fn, ms) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

// ONE single observer for the entire extension
const globalObserver = new MutationObserver(debounce(onDomUpdate, 150));
globalObserver.observe(document.body, { childList: true, subtree: true });

// History API hooks for SPA routing
['pushState', 'replaceState'].forEach((m) => {
  const orig = history[m];
  history[m] = function (...a) {
    orig.apply(this, a);
    onDomUpdate(); // Fire immediately on route change
    setTimeout(onDomUpdate, 300); // Backstop for slow renders
  };
});
window.addEventListener('popstate', onDomUpdate);

// Initial run
onDomUpdate();