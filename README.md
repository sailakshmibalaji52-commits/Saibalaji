# JARVIS — Personal Assistant

A small, responsive, browser-based personal assistant. No installation, API key, or backend required.

## Run it

Open `index.html` in a modern browser, or serve this folder locally:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Microphone access generally requires HTTPS or localhost. Allow microphone permission when prompted. Voice recognition support depends on your browser; typed commands work even when voice input is unavailable.

## What it can do

- Show the current local time and date.
- Respond to greetings and explain available commands.
- Search the web and open Google, YouTube, or Wikipedia.
- Accept voice commands where the browser supports the Web Speech API, and speak responses where speech synthesis is available.
- Work with typed commands and quick-command buttons.

## Example commands

- “What time is it?”
- “What's today's date?”
- “Search for the latest space news”
- “Open YouTube”

Voice recognition uses your browser's Web Speech API and may send audio to the browser provider for processing. Search commands open Google in a new tab.
