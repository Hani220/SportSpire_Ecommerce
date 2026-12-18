// Home page. helpers.js, common.js, header.js and cart.js must load first.

const container = document.querySelector("#products-container");
const count = document.querySelector("#product-count");
const search = document.querySelector("#search");
const sort = document.querySelector("#sort-products");
const minPrice = document.querySelector("#min-price");
const maxPrice = document.querySelector("#max-price");
const categoryButtons = document.querySelector("#category-buttons");
const categoryList = document.querySelector("#category-list");

let products = []; // all approved products

// ---------- 1. Get the products ----------
async function loadProducts() {
  try {
    const response = await fetch(API + "/products?isApproved=true");
    products = await response.json();
    showCategories();
    filterProducts();
  } catch (error) {
    container.innerHTML =
      "<p class='text-red-600'>Could not load products. Is the API running?</p>";
  }
}

// ---------- 2. Category buttons and checkboxes ----------
function showCategories() {
  const names = [];
  for (const product of products) {
    if (!names.includes(product.category)) {
      names.push(product.category);
    }
  }

  const style =
    "cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:border-[#ff5a1f] aria-pressed:border-[#0d1d31] aria-pressed:bg-[#0d1d31] aria-pressed:text-white";
  let buttons = `<button onclick="chooseCategory(this)" data-category="" class="${style}">All Products</button>`;
  let boxes = "";

  for (const name of names) {
    buttons += `<button onclick="chooseCategory(this)" data-category="${safe(name)}" class="${style}">${safe(name)}</button>`;
    boxes += `<label class="flex items-center gap-3"><input type="checkbox" onchange="filterProducts()" value="${safe(name)}" class="accent-[#ff5a1f]" /> ${safe(name)}</label>`;
  }

  categoryButtons.innerHTML = buttons;
  categoryList.innerHTML = boxes;
}

// A top button ticks only its own checkbox
function chooseCategory(button) {
  for (const box of categoryList.querySelectorAll("input")) {
    box.checked = box.value === button.dataset.category;
  }
  filterProducts();
}

// ---------- 3. Ask the server for the filtered list ----------
async function filterProducts() {
  const chosen = [];
  for (const box of categoryList.querySelectorAll("input")) {
    if (box.checked) {
      chosen.push(box.value);
    }
  }

  // Colour the selected button
  for (const button of categoryButtons.querySelectorAll("button")) {
    const name = button.dataset.category;
    const isAll = name === "" && chosen.length === 0;
    const isOnlyOne = chosen.length === 1 && chosen[0] === name;
    button.setAttribute("aria-pressed", isAll || isOnlyOne);
  }

  // Build the query string the API expects
  const params = new URLSearchParams({ isApproved: "true" });
  if (search.value) params.set("q", search.value);
  for (const name of chosen) params.append("category", name);
  if (minPrice.value) params.set("price_gte", minPrice.value);
  if (maxPrice.value) params.set("price_lte", maxPrice.value);
  if (sort.value === "low-to-high") {
    params.set("_sort", "price");
    params.set("_order", "asc");
  }
  if (sort.value === "high-to-low") {
    params.set("_sort", "price");
    params.set("_order", "desc");
  }

  const response = await fetch(API + "/products?" + params.toString());
  showProducts(await response.json());
}

// ---------- 4. Show the cards ----------
function showProducts(list) {
  let html = "";

  for (const product of list) {
    let stock = "In stock";
    if (product.stock <= 5) stock = "Low stock";
    if (product.stock === 0) stock = "Out of stock";

    const page = "./pages/product.html?id=" + product.id;

    html += `
      <article class="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 transition hover:-translate-y-1 hover:shadow-lg">
        <a href="${page}"><img src="${safe(product.image)}" alt="${safe(product.title)}" class="h-52 w-full rounded-xl object-cover" /></a>
        <div class="flex items-center justify-between px-1 text-xs font-semibold">
          <span class="rounded-full bg-slate-100 px-3 py-1 text-slate-500">${safe(product.category)}</span>
          <span class="text-slate-500">${stock}</span>
        </div>
        <a href="${page}" class="px-1 font-bold hover:text-[#ff5a1f]">${safe(product.title)}</a>
        <div class="flex items-center justify-between px-1 pb-1">
          <span class="text-xl font-bold">$${product.price}</span>
          <button onclick="addToCart(${product.id})" ${product.stock === 0 ? "disabled" : ""}
            class="cursor-pointer rounded-lg bg-[#ff5a1f] px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Add</button>
        </div>
      </article>`;
  }

  count.textContent = "(" + list.length + " products)";
  container.innerHTML = html;
}

// ---------- 5. Add to cart ----------
function addToCart(id) {
  if (!user) {
    toast("Please sign in to add items to your cart.", true);
    setTimeout(() => (location.href = "./pages/login.html"), 1200);
    return;
  }

  const cart = getCart();
  const product = products.find((p) => p.id === id);

  // A seller cannot buy his own product
  if (product.sellerId === user.id) {
    toast("You can't buy your own product.", true);
    return;
  }
  let item = cart.find((i) => i.productId === id);

  if (!item) {
    item = {
      productId: id,
      title: product.title,
      price: product.price,
      quantity: 0,
    };
    cart.push(item);
  }
  if (item.quantity >= product.stock) {
    toast("No more stock available.", true);
    return;
  }

  item.quantity += 1;
  saveCart(cart);
  showCart(); // updates the number on the cart icon
  toast("Added to cart: " + product.title);
}

// ---------- 6. Filters ----------
// Wait a moment after typing, so we don't call the API on every key press
let searchTimer = null;
search.addEventListener("input", function () {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(filterProducts, 300);
});

sort.addEventListener("change", filterProducts);
minPrice.addEventListener("change", filterProducts);
maxPrice.addEventListener("change", filterProducts);

document.querySelector("#reset-filters").addEventListener("click", () => {
  search.value = "";
  minPrice.value = "";
  maxPrice.value = "";
  sort.value = "default";
  chooseCategory(categoryButtons.querySelector("button")); // "All Products"
});

// ---------- 7. Start ----------
loadProducts();
