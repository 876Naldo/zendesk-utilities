const DEFAULT_PREFS = { searchMode: 'tab' };

const options  = document.querySelectorAll('.option');
const radios   = document.querySelectorAll('input[name="searchMode"]');
const statusEl = document.getElementById('status');

let saveTimer;

function applySelection(value) {
  options.forEach((opt) => {
    const radio = opt.querySelector('input[type="radio"]');
    const selected = radio.value === value;
    opt.classList.toggle('is-selected', selected);
    radio.checked = selected;
  });
}

function showSaved() {
  statusEl.textContent = 'Saved';
  statusEl.classList.add('visible');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => statusEl.classList.remove('visible'), 1800);
}

// Load saved preference on open.
chrome.storage.sync.get(DEFAULT_PREFS, ({ searchMode }) => {
  applySelection(searchMode);
});

// Save on change.
radios.forEach((radio) => {
  radio.addEventListener('change', () => {
    if (!radio.checked) return;
    chrome.storage.sync.set({ searchMode: radio.value }, showSaved);
  });
});

// Clicking anywhere on the label row also triggers the radio.
options.forEach((opt) => {
  opt.addEventListener('click', () => {
    const radio = opt.querySelector('input[type="radio"]');
    if (radio && !radio.checked) {
      radio.checked = true;
      radio.dispatchEvent(new Event('change'));
    }
  });
});
