// Login and register page. helpers.js (API) must be loaded first.

const form = document.querySelector("#auth-form");
const message = document.querySelector("#message");
const isRegister = form.dataset.mode === "register";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";

  const data = Object.fromEntries(new FormData(form));

  if (isRegister) {
    if (data.password !== data.confirmPassword) {
      message.textContent = "Passwords do not match.";
      return;
    }

    delete data.confirmPassword; // don't save it in db.json
    data.role = "user";
    data.isActive = true;
  }

  // JSON Server Auth gives us /users for register and /login for login
  const url = isRegister ? API + "/users" : API + "/login";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      message.textContent = result;
      return;
    }

    if (result.user.isActive === false) {
      message.textContent = "Your account has been banned.";
      return;
    }

    localStorage.setItem("token", result.accessToken);
    localStorage.setItem("user", JSON.stringify(result.user));

    message.textContent = "Success! Taking you to the home page...";

    setTimeout(function () {
      if (result.user.role === "admin") {
        location.href = "./admin.html";
      } else {
        location.href = "../index.html";
      }
    }, 1000);
  } catch (error) {
    message.textContent = "Cannot reach the server. Is the API running?";
  }
});
