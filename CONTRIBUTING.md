# Contributing to Zendesk Utilities

Thanks for your interest in contributing.

## Getting Started

1. Fork the repo and clone it locally.
2. Load the extension unpacked in Chrome or Edge (see the [README](README.md#installation)).
3. Make your changes.
4. Reload the extension and test on a Zendesk ticket page.

## Development

This is a vanilla JS browser extension (Manifest V3). No build tools or dependencies required.

- `content.js` — injected into Zendesk pages, adds UI buttons
- `styles.css` — styles for injected elements
- `popup/` — extension toolbar popup for settings
- `manifest.json` — extension manifest

## Testing

1. Open any Zendesk ticket in Agent Workspace.
2. Verify the **search button** appears in the tab bar and opens search.
3. Verify the **copy ticket number** icon appears in the breadcrumb and copies correctly.
4. Click the extension icon and toggle the search mode — confirm the preference persists.

## Pull Requests

- Keep changes focused and minimal.
- If changing DOM selectors, update the selector table in `README.md`.
- Test on both Chrome and Edge before submitting.

## Reporting Issues

Issues are public. Before posting, remove Zendesk subdomains, ticket numbers and customer details from text, screenshots and logs.

Include:

- Browser and version
- Type of Zendesk page where the issue occurs (for example, ticket view or search tab), not its URL
- Steps to reproduce
- Expected vs actual behavior
