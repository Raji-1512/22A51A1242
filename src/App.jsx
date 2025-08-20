// API Base
const BASE_URL = "http://20.244.56.144/evaluation-service";

// Store token globally
let authToken = "";

// Login function
async function login() {
  const email = document.getElementById("email").value;
  const name = document.getElementById("name").value;
  const rollNo = document.getElementById("rollNo").value;
  const accessCode = document.getElementById("accessCode").value;

  const bodyData = {
    email: email,
    name: name,
    rollNo: rollNo,
    accessCode: accessCode,
    clientID: "d9cbb699-6a27-4435-8d59-8b1befa816da",
    clientSecret: "tVJaaaRBSeXcRXEM"
  };

  try {
    const response = await fetch(`${BASE_URL}/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyData)
    });

    if (!response.ok) throw new Error("Login failed");

    const data = await response.json();
    authToken = data.access_token;

    // Show token & next section
    document.getElementById("token").innerText = authToken;
    document.getElementById("login-section").style.display = "none";
    document.getElementById("data-section").style.display = "block";

  } catch (error) {
    alert("Error: " + error.message);
  }
}

// Fetch protected data
async function fetchData() {
  try {
    const response = await fetch(`${BASE_URL}/some-protected-endpoint`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${authToken}`
      }
    });

    if (!response.ok) throw new Error("Failed to fetch data");

    const data = await response.json();
    document.getElementById("output").innerText = JSON.stringify(data, null, 2);

  } catch (error) {
    alert("Error: " + error.message);
  }
}
