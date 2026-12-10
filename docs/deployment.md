# Deployment

The application targets a single **free** Render web service in Frankfurt. It uses Python 3.14.7, declared in `.python-version`, and serves the static application and HTTP API from Flask on the same origin. The course permits server-side files for a small project. See the [course deployment guide](https://metropolia-sw.github.io/webdev/flask-deployment.html) and [Render's free service limits](https://render.com/docs/free).

## Service configuration

| Setting | Value |
| --- | --- |
| Type | Web Service |
| Language | Python |
| Plan | Free |
| Branch | `main` |
| Build command | `python -m pip install -r requirements.txt` |
| Start command | `gunicorn --bind 0.0.0.0:$PORT --workers 1 --threads 4 app:app` |
| Health check | `/api/health` |
| Environment | `GREEN_HORIZON_SECURE_COOKIE=1` |
| Deployment trigger | Manual |

The [Blueprint](../render.yaml) preserves those settings. Use a single Gunicorn worker because JSON transactions share an in-process lock. Free Render instances may spin down and clear their ephemeral filesystem. A production smoke test checks save recovery across a page refresh while the instance is running. It cannot guarantee recovery across infrastructure restarts.

## Repeat the deployment

Publish the source to the authorized GitHub repository. In Render, select the intended workspace, connect its `main` branch, apply the configuration above, and confirm the Free plan before deployment. An installation or Git provider permission prompt must be completed by the account owner. A public Git URL is supported with different automatic deployment behavior depending on how the repository was linked. [Render Git provider help](https://render.com/docs/git-provider)

After Render reports a healthy deployment, run `python tests/browser_smoke.py --url https://green-horizon-e8vd.onrender.com` with development dependencies installed. Verify that HTTPS serves the page, styles, JavaScript and JSON health endpoint. Check the initial game, a project, end of turn, page refresh, terminal result and replay.

## Deployment record

- Source [Sqr1m/green-horizon](https://github.com/Sqr1m/green-horizon) on GitHub.
- Public application [Green Horizon](https://green-horizon-e8vd.onrender.com) on Render Free in Zhang's workspace.
- Render reported the tested release live. Deployment logs confirmed Python 3.14.7 and Gunicorn 27.0.1 with one threaded worker.
- The home page, CSS, JavaScript and health endpoint returned HTTP 200. Both [production Playwright scenarios](testing.md) passed.
- Deployments are manual on this service. A documentation-only commit does not restart the verified game. For a future code release, deploy the latest `main` commit on Render and repeat the production checks.
