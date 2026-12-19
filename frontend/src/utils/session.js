// Each browser gets its own random chat id, so visitors only see their own conversation.
const KEY = "chat-session-id";

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // Fallback for older browsers: build a v4 UUID by hand.
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function getSessionId() {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = newId();
    localStorage.setItem(KEY, id);
  }
  return id;
}

export function resetSessionId() {
  const id = newId();
  localStorage.setItem(KEY, id);
  return id;
}
