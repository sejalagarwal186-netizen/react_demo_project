const API = "http://localhost:3001/tickets";

export async function sendTicket(method, path, body) {
  const response = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) throw new Error("Request failed");

  return response.json();
}

export async function loadTickets() {
  const response = await fetch(API);
  if (!response.ok) throw new Error("Load failed");
  return response.json();
}