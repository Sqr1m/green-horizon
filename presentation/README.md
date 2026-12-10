# Green Horizon · Cinematic presentation

A 15-slide, offline-capable presentation for Metropolia Software 2. The browser deck contains a skippable opening, actual game screenshots, a solar project demonstration, architecture and API diagrams, and a presenter view. It is designed for a live talk and demonstration of about 10 minutes.

## Start on Windows

From the repository root in PowerShell, run:

```powershell
.\presentation\launch-presentation.bat
```

The launcher opens [http://127.0.0.1:8080/](http://127.0.0.1:8080/) and keeps the local server running while the terminal is open. Choose **Start Presentation**. Press **F** for fullscreen. For a different port, run the launcher with `--port 8081`. To stop it, press **Ctrl+C** in the terminal and confirm the batch prompt if shown.

You can also start the same local server directly:

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory presentation
```

The local server lets Chromium load the JavaScript modules. The deck, screenshots, controls, and speaker notes use files from this directory. The public game and GitHub links require an internet connection.

## Controls

| Keys | Action |
| --- | --- |
| `→` / `←`, `Page Down` / `Page Up` | Next or previous slide |
| `↓` / `↑`, `Space` | Next or previous fragment. Space advances when the last fragment is visible. |
| `Home` / `End` | First or final slide |
| `F`, `Esc` | Toggle fullscreen. Escape closes an overlay or leaves fullscreen. |
| `O`, `P`, `B` | Overview, presenter view, black screen |
| `R`, `H` | Replay the current slide, show keyboard help |

The footer also has clickable progress, previous/next buttons and presentation controls. On touch screens, swipe from a non-interactive area. The layout preserves a 16:9 canvas.

## Presenter materials

- [Speaker notes](docs/speaker-notes.md)
- [English presentation script](docs/presentation-script.md)
- [Russian presenter guide](docs/presentation-guide-ru.md)
- [Live demonstration and offline fallback](docs/live-demo.md)
- [Technical notes and verification](docs/technical-notes.md)

Press **P** to open the presenter view. Keep the notes window on your own monitor. With one screen, share the audience tab or use the printed notes.

## Backup formats

- [PowerPoint](Green-Horizon-Presentation.pptx)
- [PDF](Green-Horizon-Presentation.pdf)

The browser version contains the live interactions. The backup formats show the fully revealed slides for use when a browser is unavailable.

## Project links

[Green Horizon repository](https://github.com/Sqr1m/green-horizon) · [Play the live game](https://green-horizon-e8vd.onrender.com)
