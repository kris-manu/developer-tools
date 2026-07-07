# Productivity Hub — Chrome Extension MVP

A lightweight Chrome extension popup for clipboard history, notes, and todos.

## Features

- **Clipboard history** — auto-captured when you copy on any page (content script)
- **Notes** — quick capture with title, body, edit & delete
- **To-do list** — add, complete, and organize tasks
- **Search** — filter items in the active tab
- **Pin / Favorites** — pin important items to the top
- **Dark mode** — synced via Chrome Storage Sync
- **Keyboard shortcuts** — quick tab switch, search focus, dark mode
- **Export / Import** — backup and restore all data as JSON
- **Custom icons** — generated during build

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `1` `2` `3` | Switch tabs |
| `/` or `Ctrl+K` | Focus search |
| `D` | Toggle dark mode |
| `?` | Open settings |
| `Esc` | Clear search / close settings |
| `Ctrl+Shift+Y` | Open extension popup (Chrome) |

## Tech stack

- React 19 + TypeScript + Vite
- Chrome Extension Manifest V3
- IndexedDB — clipboard history
- `chrome.storage.sync` — settings (dark mode)
- `chrome.storage.local` — notes & todos

## Development

```bash
npm install
npm run dev
```

Load the extension in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist` folder (created after first build/dev)

For HMR during development, CRXJS serves from the dev build output.

## Production build

```bash
npm run build
```

Load the `dist` folder as an unpacked extension.

## Project structure

```
src/
  background/       Service worker — receives copy events
  content/          Copy listener on all pages
  popup/            React UI (popup)
  storage/          IndexedDB + Chrome storage helpers
  hooks/            React hooks
  types/            Shared TypeScript types
scripts/
  generate-icons.mjs  Build-time PNG icon generator
```
