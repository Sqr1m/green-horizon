class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, data) {
  let response;
  try {
    response = await fetch(path, {
      method: data === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: data === undefined
        ? {Accept: "application/json"}
        : {Accept: "application/json", "Content-Type": "application/json", "X-Green-Horizon": "1"},
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: AbortSignal.timeout(90000),
    });
  } catch {
    throw new ApiError("The city server could not be reached. Check your connection and try again.", 0);
  }
  const content = await response.json().catch(() => null);
  if (!response.ok || !content?.success) {
    throw new ApiError(content?.error?.message ?? "The city server could not complete the request. Please try again.", response.status);
  }
  return content.game;
}

export const api = {
  get: () => request("/api/game"),
  start: () => request("/api/game/new", {}),
  action: (action, revision) => request("/api/game/action", {action, revision}),
  endTurn: (revision) => request("/api/game/end-turn", {revision}),
  reset: (revision) => request("/api/game/reset", {revision}),
};
