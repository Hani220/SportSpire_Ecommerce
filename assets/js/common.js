// Cart and page helpers shared by the shop pages.
// helpers.js (API and safe) must be loaded before this file.

const user = JSON.parse(localStorage.getItem("user"));

// A guest has no cart
if (!user) {
  localStorage.removeItem("cart");
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

// The admin manages the site and doesn't shop
if (user && user.role === "admin" && !location.pathname.endsWith("admin.html")) {
  location.href = location.pathname.includes("/pages/")
    ? "./admin.html"
    : "./pages/admin.html";
}

// Shows a small message in the corner for 2.5 seconds
function toast(text, isError) {
  const message = document.createElement("div");
  message.textContent = text;
  message.className =
    "fixed bottom-6 right-6 z-[60] rounded-xl px-5 py-3 font-semibold text-white shadow-lg";

  if (isError) {
    message.classList.add("bg-red-600");
  } else {
    message.classList.add("bg-[#0d1d31]");
  }

  document.body.append(message);
  setTimeout(function () {
    message.remove();
  }, 2500);
}
