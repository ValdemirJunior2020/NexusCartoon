# Phase 1 local setup
Requires Node.js 22+, Windows PowerShell 5.1 with two English SAPI voices, FFmpeg/FFprobe with PNG decoding and libx264, Rhubarb Lip Sync CLI on PATH (or RHUBARB_PATH), and optionally Ollama with an installed model for story planning.
Official dependency sources: https://nodejs.org/ ; https://ffmpeg.org/download.html ; https://github.com/DanielSWolf/rhubarb-lip-sync/releases ; https://ollama.com/
From repository root run:
```powershell
powershell -NoProfile -File scripts/check.ps1
npm install
npm test
npm start
```
Open http://127.0.0.1:8795. Run sample cartoon first. The sample doesn't need Ollama. Story mode uses Ollama. The prototype supports two original fixed characters, English SAPI voices and 854x480 output. No cloud services. Dependencies and playback still need verification on target Windows. Do not publish user media or logs. No third-party source copied into this prototype; external tools remain separately licensed.
