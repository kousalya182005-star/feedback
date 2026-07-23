document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  const sendOtpBtn = document.getElementById("sendOtpBtn");

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const otp = document.getElementById("otp").value.trim();

    if (!username || !phone || !password || !confirmPassword) {
      alert("Please complete all required fields.");
      return;
    }

    try {
      const response = await fetch("/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, phone, password, confirmPassword, otp }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        const savedUsername = data.username || username;
        localStorage.setItem("loggedInUser", savedUsername);
        window.location.href = "qr.html";
      } else {
        alert(data.message || "Registration failed.");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to connect to the server.");
    }
  });

  sendOtpBtn.addEventListener("click", () => {
    alert("OTP sending is not enabled in this demo. Please enter any value or leave it blank.");
  });
});
