// Code shared by the pages
const API = "http://localhost:3000";
const user = JSON.parse(localStorage.getItem("user"));

// Stops text typed by users from running as HTML
function safe(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}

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
