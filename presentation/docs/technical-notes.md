# Technical notes and verification

## Runtime

The presentation is a separate static application. A Python loopback HTTP server serves its HTML, CSS, JavaScript modules, and local WebP, SVG, and PNG assets. The game continues to run as a separate Flask application. With the local server running, the audience and presenter views work without internet access. Opening GitHub or the public game requires internet access.

The audience content uses a 1920 × 1080 design canvas that scales to fit the window. The navigation shell manages fragment progress, shortcuts, overlays, touch gestures, and focus. The Web Animations API handles the opening and slide transitions. Canvas particles run on the opening. The slide SVG and CSS handle interactive flow diagrams, project values, and the published screenshots. The deck honors the operating system's reduced-motion preference and includes a simplified-motion switch.

Open presenter view with **P**. The second window exchanges control state over `BroadcastChannel` on the same origin. On one display, share only the audience tab or use the printed notes. The notes in this repository are public presentation material. No external service receives presenter state.

## Sources and evidence

- The published game uses Flask, vanilla JavaScript, and per-session JSON with revision checking. Slide 12 explains the project limit, server validation, and save recovery. [Repository](https://github.com/Sqr1m/green-horizon) · [Production game](https://green-horizon-e8vd.onrender.com)
- Playwright drove the local Flask application to capture eight desktop screens at 1920 × 1080, a mobile screen at 860 × 1864, and the original city canvas at 1100 × 750. The screenshots are demonstration sessions, including an actual Heatwave entry, a victory and a defeat. Their values are game state examples.
- The core Python suite was rerun for this presentation. **49 passed, 0 failed.** The two existing game browser scenarios also passed against the public Render application. [Game test report](../../docs/testing.md)
- The assignment requires a 10–15 minute presentation and demonstration. The supplied course documents and repository evidence inform the talk. Bogdan Verkhovod is the presenter and sole submitter. Check Oma for submission instructions. [Course assignment](https://metropolia-sw.github.io/webdev/web-project.html)

## Presentation checks

All 12 Playwright browser check groups passed on Edge 158.0.4370.61. They covered the opening and relaunch, keyboard and touch navigation, overview and numeric jumps, fragment replay, help and black-screen overlays, fullscreen control hiding, presenter popup and inline mode, rapid switching, external network blocking, reduced motion, and all 15 slides at 1366 × 768, 1920 × 1080, 2560 × 1440, and 3840 × 2160. The independent exhibit checks passed for the comparison, gameplay loop, solar values and reset, every gallery tab, architecture replay and cleanup, API fragment, before/after save, and links opening in new tabs.

Each slide was captured and checked at 1920 × 1080. The browser PDF and PowerPoint contain all 15 slides in a 16:9 layout. Both QR codes decoded to the verified URLs in the rendered export. The PowerPoint has editable titles, speaker notes, and native fades. The PDF preserves searchable text and the final slide's hyperlinks.

With the presentation server running, repeat the browser checks from the repository root:

```powershell
.\.venv\Scripts\python.exe presentation\tools\test_deck.py
.\.venv\Scripts\python.exe presentation\tools\test_exhibits.py --online
```

## Limits

- Render's Free plan can clear game saves during a restart, sleep, or deploy. For a disconnected demonstration, start the local Flask game or use the captured walkthrough. [Demo runbook](live-demo.md)
- The browser controls fullscreen and whether the presenter popup is allowed. The Help overlay offers a presenter view on the same screen.
- The deck uses a fixed 16:9 composition. A smaller or portrait screen can show it in a letterboxed view.
- The PowerPoint and PDF backups preserve the slide sequence and visible artwork. They do not execute the browser interactions. PowerPoint slide titles remain editable. The PDF has no motion.
