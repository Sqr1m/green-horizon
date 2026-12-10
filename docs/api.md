# HTTP API

Flask serves the game and API on the same origin. The browser carries the game identifier in an HTTP-only cookie. When testing with a terminal, keep the session between requests. The examples below use Windows PowerShell.

## Routes

| Method and path | Request body | Successful response | Purpose |
| --- | --- | --- | --- |
| `GET /` | None | `200` with HTML | Load the browser application |
| `GET /api/health` | None | `200` with `{ "success": true, "status": "ok" }` | Check that the Flask server is serving requests |
| `GET /api/game` | None | `200` with `{ "success": true, "game": ... }` | Read the current game or get `game: null` if it is absent |
| `POST /api/game/new` | `{}` | `201` with the game | Create a game or replace the current one |
| `POST /api/game/action` | `{ "action": "solar", "revision": 0 }` | `200` with the updated game | Apply an allowed decision with the current revision |
| `POST /api/game/end-turn` | `{ "revision": 1 }` | `200` with the updated game | Run the turn simulation with the current revision |
| `GET /api/game/actions` | None | `200` with `{ "success": true, "actions": [...] }` | Read the decisions, effects, and availability |
| `POST /api/game/reset` | `{ "revision": 2 }` | `200` with `game: null` | Clear the current browser's save |

All `POST` requests require `Content-Type: application/json` and `X-Green-Horizon: 1`. The valid action identifiers are `solar`, `park`, `transport`, `recycling`, `industry`, `efficiency`, and `community`. The server provides costs and effects. Send the actual `revision` returned by the preceding response. Mutating a stale revision produces a conflict instead of applying an action twice.

## Request examples

Run the app locally first. In PowerShell, `Invoke-RestMethod` can maintain the cookie in memory.

```powershell
$base = 'http://127.0.0.1:3000'
$headers = @{ 'X-Green-Horizon' = '1' }
Invoke-RestMethod "$base/api/health"
$new = Invoke-RestMethod "$base/api/game/new" -Method Post `
  -ContentType 'application/json' -Headers $headers -Body '{}' -SessionVariable ghGame
$new.game | ConvertTo-Json -Depth 8
$action = @{ action = 'solar'; revision = $new.game.revision } | ConvertTo-Json -Compress
$updated = Invoke-RestMethod "$base/api/game/action" -Method Post `
  -ContentType 'application/json' -Headers $headers -Body $action -WebSession $ghGame
$after = @{ revision = $updated.game.revision } | ConvertTo-Json -Compress
$turned = Invoke-RestMethod "$base/api/game/end-turn" -Method Post `
  -ContentType 'application/json' -Headers $headers -Body $after -WebSession $ghGame
Invoke-RestMethod "$base/api/game" -WebSession $ghGame
Invoke-RestMethod "$base/api/game/actions" -WebSession $ghGame
# Clear this game's save if desired.
$reset = @{ revision = $turned.game.revision } | ConvertTo-Json -Compress
Invoke-RestMethod "$base/api/game/reset" -Method Post `
  -ContentType 'application/json' -Headers $headers -Body $reset -WebSession $ghGame
```

The tested request `POST /api/game/action` with `{"action":"solar","revision":0}` in a fresh game returned `200`. The body below is an excerpt of that response.

```json
{
  "success": true,
  "game": {
    "turn": 1,
    "budget": 7650,
    "environment": 53,
    "happiness": 50,
    "energy": 68,
    "pollution": 44,
    "actions_remaining": 1,
    "status": "playing",
    "revision": 1
  }
}
```

`GET /api/game` from a browser with no saved game and a successful reset each return the following body.

```json
{
  "success": true,
  "game": null
}
```

The `game` object for an existing save includes five city metrics, `turn`, `max_turns`, `actions_remaining`, `actions_per_turn`, `buildings`, `action_counts`, `history`, `status`, `score`, `reason`, `revision`, `updated_at`, `targets`, `actions`, and `trend`. Decisions in the catalog expose the server's view of availability. Use the `error.message` string for user feedback when a request fails.

## Errors

When a game reaches revision 1, a subsequent `POST /api/game/end-turn` with revision 0 returns the following `409` response.

```json
{
  "success": false,
  "error": {
    "code": "stale_revision",
    "message": "The save changed. Refresh your game state and try again."
  }
}
```

| Status | Example stable error codes |
| --- | --- |
| `400` | `invalid_json`, `invalid_payload`, `invalid_revision`, `invalid_action`, `unknown_action` |
| `403` | `request_header_required` |
| `404` | `missing_game` on a mutation that needs a save |
| `409` | `stale_revision`, `game_finished`, `action_limit`, `industry_limit`, `insufficient_budget` |
| `500` | `storage_error` for a save failure |

The server manages resources, scoring, game status, and save paths. It accepts exactly the listed fields on mutation routes.
