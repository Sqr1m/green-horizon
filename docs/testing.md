# Testing

## Automated Python tests

The Python suite ran locally on Windows 11 with Python 3.14.7, Flask 3.1.3 and pytest 9.2.0.

| Suite | Tests passed | Coverage |
| --- | ---: | --- |
| Game rules | 24 | Initial state, seven project effects and costs, action limits, metric bounds, turn reports, controlled events, victory, defeat and scoring. |
| Flask API | 19 | Session initialization, restoration, isolation, request validation, cookie flags, permitted mutations and stale revisions. |
| JSON storage | 6 | Create, update, reload and reset, invalid data, atomic write failure recovery and concurrent updates. |
| **Total** | **49** | |

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
```

On Linux or macOS, use `.venv/bin/python`. GitHub Actions used the same pinned Python version and passed the suite on Linux. [GitHub Actions workflow](../.github/workflows/tests.yml)

## Browser checks

```powershell
.\.venv\Scripts\python.exe tests/browser_smoke.py --screenshots .artifacts/screenshots
```

Start the application first in a separate terminal. The test drives desktop and mobile Edge sessions, checks real JSON and asset responses, validates game changes, completes losing and winning games, and checks session separation.

Both local browser scenarios passed in Edge 158.0.4370.61 with Playwright 1.65.3. Desktop covered loading CSS and JavaScript, the health endpoint, solar and park projects, the action limit, page reload and resume, a complete defeat, replay, and a complete victory. It reported no console or JavaScript errors. The mobile scenario at 390 × 844 covered keyboard help, a separate session, the absence of horizontal overflow, return to menu, resume, and clearing a save. Additional local checks found no horizontal overflow at widths from 320 to 1,440 pixels across layout breakpoints.

Both scenarios also passed against [the public Render application](https://green-horizon-e8vd.onrender.com). A separate HTTPS check confirmed HTTP 200 for `/`, `/static/css/style.css`, `/static/js/main.js` and `/api/health`. The desktop scenario completed both outcomes over the public API, verified reload and replay, and recorded no browser errors. The mobile scenario confirmed keyboard help, a separate session, and resetting the game through the interface.

## Test setup and remaining coverage

The first backend test invocation used a custom pytest temporary path whose parent directory did not exist. Creating the parent allowed the fixtures to initialize and the full suite to pass. Physical device testing, other browser engines and human usability testing remain unverified. A page refresh exercises the running instance's save behavior. Free Render restarts can clear saves.
