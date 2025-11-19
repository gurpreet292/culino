# Culina Pro (client)

This folder contains the single-file client for Culina Pro used for demos and local testing.

Main file
- `culina-pro.html` — the entire React app (UMD React/ReactDOM, Tailwind via CDN).

Run locally
```bash
cd client
python3 -m http.server 8000
# open http://localhost:8000/culina-pro.html
```

Notes
- The app is intentionally single-file for ease of editing. Consider splitting into modular files for larger development.
