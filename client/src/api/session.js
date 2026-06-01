// Uses Vite dev-server proxy (/api → http://localhost:5000);
// in production set VITE_API_URL to the deployed backend origin.
const BASE_URL = import.meta.env?.VITE_API_URL ?? "";

async function request(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || "Request failed");
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const getSession = (sessionId) =>
  request("GET", `/api/session/${sessionId}`);

export const beginInterview = (sessionId) =>
  request("POST", "/api/session/begin", { session_id: sessionId });

export const submitAnswer = (sessionId, payload) =>
  request("POST", "/api/session/answer", { session_id: sessionId, ...payload });

export const getReport = (sessionId) =>
  request("POST", "/api/session/report", { session_id: sessionId });

export const getSummary = (sessionId) =>
  request("GET", `/api/session/${sessionId}/summary`);

export const sendEmail = (sessionId, email, reportData) =>
  request("POST", "/api/session/email", { session_id: sessionId, email, reportData });
