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

// ---------- A nice "are you sure?" box (instead of alert / confirm) ----------
// It is added to every page once, and stays hidden until we need it.
document.body.insertAdjacentHTML(
  "beforeend",
  `
  <dialog id="confirm-box" class="m-auto w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl backdrop:bg-black/40">
    <h2 class="text-lg font-bold">Please confirm</h2>
    <p id="confirm-text" class="mt-2 text-sm text-slate-600"></p>
    <div class="mt-5 flex justify-end gap-3">
      <button onclick="answerConfirm(false)" class="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button>
      <button id="confirm-ok" onclick="answerConfirm(true)" class="cursor-pointer rounded-xl bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white">Confirm</button>
    </div>
  </dialog>`,
);

let confirmAnswer = null; // the waiting promise while the box is open

// Shows the box with a question. Gives back true for OK and false for Cancel.
function askConfirm(text, buttonText) {
  return new Promise(function (resolve) {
    confirmAnswer = resolve;
    document.querySelector("#confirm-text").textContent = text;
    document.querySelector("#confirm-ok").textContent = buttonText || "Confirm";
    document.querySelector("#confirm-box").showModal();
  });
}

function answerConfirm(ok) {
  const resolve = confirmAnswer;
  confirmAnswer = null; // clear it first, so the "close" event can't answer twice
  document.querySelector("#confirm-box").close();
  if (resolve) resolve(ok);
}

// Pressing Esc closes the box, so that counts as Cancel
document.querySelector("#confirm-box").addEventListener("close", function () {
  answerConfirm(false);
});
