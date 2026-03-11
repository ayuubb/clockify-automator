# Clockify Automator

A Chrome extension that **automatically stops your running Clockify timer** at a time you choose — so you never forget to clock out.

## Features

- ⏱️ Set a daily stop time (e.g. 17:00)
- 🧮 Duration calculator — enter minutes, auto-calculate stop time
- 🔁 Optional daily repeat — alarm re-schedules automatically
- 🔔 Desktop notification if no Clockify tab is open when the alarm fires
- 🎯 One-click reset to defaults

## Installation

1. Clone or download this repository
2. Open **chrome://extensions** in Chrome
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked** and select this folder
5. The extension icon will appear in your toolbar

## Usage

1. Click the extension icon to open the popup
2. Use **Set Time** to pick a specific stop time, or **Duration** to enter minutes
3. (Optional) Check **Repeat daily** to auto-schedule every day
4. Click **Save**
5. At the scheduled time the extension will click the stop button on your Clockify tab

## Permissions

| Permission      | Why it's needed                                      |
|-----------------|------------------------------------------------------|
| `storage`       | Save your stop time preference                       |
| `alarms`        | Schedule the timer stop                              |
| `tabs`          | Find the active Clockify tab                         |
| `scripting`     | Click the stop button on the Clockify page           |
| `notifications` | Alert you if no Clockify tab is open at trigger time |

## File Structure

```
├── manifest.json   — Extension config (MV3)
├── background.js   — Alarm listener & Clockify tab interaction
├── popup.html      — Popup UI structure
├── popup.css       — Popup styles
├── popup.js        — Popup logic (save, reset, validation, duration calc)
└── README.md       — You are here
```

## License

MIT
