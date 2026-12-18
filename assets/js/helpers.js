// Small helpers used by every page. Load this file first.

// The address of the mock API (server.js)
const API = "http://localhost:3000";

// Stops text typed by users from running as HTML
function safe(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}
