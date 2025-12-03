# Smart Calendar — Electron + React Prototype

## What this archive contains
A working prototype of the Smart Calendar desktop app using Electron + React + Vite.

## Run locally (development)
1. Install Node.js (v18+ recommended) and npm.
2. Extract the archive and open a terminal in the project folder.
3. Run `npm install` to install dependencies.
4. Run `npm run dev` to start Vite and Electron together (dev mode). The app should open.

Notes:
- On first run the browser may block autoplay of audio; the app requests notification permission.
- The autostart button toggles a setting only — to actually enable autostart in Windows, see the production notes below.

## Build a Windows installer
1. Configure `electron-builder` in package.json or add a `electron-builder` section.
2. Use `electron-builder` to create an NSIS installer and include a shortcut in the Windows Startup folder or set a Run registry key for auto-launch.
3. See comments in the project about using `auto-launch` or the installer to create startup behavior.

## Troubleshooting
- If Vite port 5173 is already in use, set `PORT` env var for Vite.
- If you get CORS or file path errors in production builds, ensure `main.js` loads the built `dist/index.html`.

If you'd like, I can:
- Add `electron-builder` config for a ready-to-run NSIS installer that creates a Startup shortcut.
- Implement saving uploaded ringtone into the app data folder via `preload` + `ipc` handlers.
- Add repeating reminders and Google Calendar sync.
