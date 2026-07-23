// Wait until the page is fully loaded
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.querySelector("form");

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (!username || !password) {
            alert("Please enter both username and password.");
            return;
        }

        try {
            const response = await fetch("/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    username,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("loggedInUser", username);
                window.location.href = "qr.html";
            } else {
                alert(data.message);
            }

        } catch (error) {
            console.error(error);
            alert("Unable to connect to the server.");
        }
    });

});