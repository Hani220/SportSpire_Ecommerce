// Puts the header on the page. Needs helpers.js and common.js first.

// Pages inside the "pages" folder need "../" to reach the main folder
let rootPath = "./";
let pagesPath = "./pages/";
if (location.pathname.includes("/pages/")) {
  rootPath = "../";
  pagesPath = "./";
}

// The search box is only for the home page
let searchHtml = "";
if (document.querySelector("#products-container")) {
  searchHtml = `<input id="search" type="search" placeholder="Search gear, shoes, jerseys..."
    class="w-full max-w-xs rounded-full bg-slate-100 px-4 py-2 text-sm" />`;
}

document.body.insertAdjacentHTML(
  "afterbegin",
  `
  <header class="border-b border-slate-200 bg-white">
    <nav class="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-6 py-3">
      <a href="${rootPath}index.html" class="text-xl font-bold">Sportspire</a>
      <a href="${pagesPath}seller.html" class="text-sm font-semibold">Sell Gear</a>
      <a href="${pagesPath}orders.html" class="text-sm font-semibold">My Orders</a>
      <div class="flex flex-1 justify-end">${searchHtml}</div>
      <button onclick="openCart()" class="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">
        🛒 <span id="cart-count">0</span>
      </button>
      <a id="sign-in" href="${pagesPath}login.html" class="rounded-xl bg-[#0d1d31] px-4 py-2 text-sm font-semibold text-white">Sign In</a>
      <button id="logout" hidden class="cursor-pointer text-sm font-semibold text-slate-500">Logout</button>
    </nav>
  </header>`,
);

// Show the user's name and the Logout button
if (user) {
  const nameLink = document.querySelector("#sign-in");
  nameLink.textContent = user.name;
  nameLink.href = pagesPath + "orders.html";
  document.querySelector("#logout").hidden = false;
}

document.querySelector("#logout").addEventListener("click", function () {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("cart");
  location.href = rootPath + "index.html";
});
