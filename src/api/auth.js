const BASE = process.env.REACT_APP_EVAL_BASE || "http://20.244.56.144/evaluation-service";

const EMAIL = process.env.REACT_APP_EMAIL || "ramkrishna@abc.edu";
const NAME = process.env.REACT_APP_NAME || "ram krishna";
const ROLL = process.env.REACT_APP_ROLL || "aalbb";
const ACCESS = process.env.REACT_APP_ACCESS_CODE || "gAsNC";
const CLIENT_ID = process.env.REACT_APP_CLIENT_ID || "d9cbb699-6a27-4435-8d59-8b1befa816da";
const CLIENT_SECRET = process.env.REACT_APP_CLIENT_SECRET || "tVJaaaRBSeXcRXEM";

export async function getToken() {
  const body = {
    email: EMAIL,
    name: NAME,
    rollNo: ROLL,
    accessCode: ACCESS,
    clientID: CLIENT_ID,
    clientSecret: CLIENT_SECRET
  };

  const res = await fetch(`${BASE}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Auth failed (${res.status}): ${txt}`);
  }
  return res.json();
}
