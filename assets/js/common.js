// Code shared by the pages
const API = "http://localhost:3000";
const user = JSON.parse(localStorage.getItem("user"));

// Stops text typed by users from running as HTML
function safe(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

// A guest has no cart
if (!user) {
  localStorage.removeItem("cart");
}
// The admin manages the site and doesn't shop
if (user && user.role === "admin") {
  if (location.pathname.includes("/pages/")) {
    location.href = "./admin.html";
  } else {
    location.href = "./pages/admin.html";
  }
}

function getCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}
