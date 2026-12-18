// Puts the footer at the bottom of the page. Needs common.js and header.js first
// (header.js gives us rootPath and pagesPath).

document.body.insertAdjacentHTML(
  "beforeend",
  `
  <footer class="mt-12 bg-[#0d1d31] px-6 py-10 text-sm text-slate-400">
    <div class="mx-auto flex max-w-7xl flex-wrap justify-between gap-6">
      <div>
        <p class="text-lg font-bold text-white">Sportspire</p>
        <p class="mt-2">Performance sportswear, footwear and training gear.</p>
      </div>
      <div class="flex flex-col gap-2">
        <a href="${rootPath}index.html">Shop</a>
        <a href="${pagesPath}seller.html">Sell Gear</a>
        <a href="${pagesPath}orders.html">My Orders</a>
      </div>
    </div>
  </footer>`,
);

// Make the page as tall as the screen, so the footer stays at the bottom
document.body.classList.add("flex", "min-h-screen", "flex-col");
document.querySelector("main").classList.add("w-full", "flex-1");
