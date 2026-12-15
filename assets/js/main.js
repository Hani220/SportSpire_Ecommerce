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
    const response = await fetch(
      "http://localhost:3000/products?isApproved=true",
    );
    products = await response.json();
    showCategories();
    filterProducts();
  } catch (error) {
    console.log(error);
    container.innerHTML = "<p>Could not load products. Is the API running?</p>";
  }
}

// ---------- 2. Make the category buttons and checkboxes ----------
function showCategories() {
  const names = [];

  for (const product of products) {
    if (!names.includes(product.category)) {
      names.push(product.category);
    }
  }

  const style =
    "rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold aria-pressed:bg-[#132238] aria-pressed:text-white";
  let buttons = `<button onclick="chooseCategory(this)" data-category="" class="${style}">All Products</button>`;
  let boxes = "";

  for (const name of names) {
    buttons += `<button onclick="chooseCategory(this)" data-category="${safe(name)}" class="${style}">${safe(name)}</button>`;
    boxes += `<label><input type="checkbox" onchange="filterProducts()" value="${safe(name)}" /> ${safe(name)}</label>`;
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

// ---------- 3. Search, filter and sort ----------
async function filterProducts() {
  const chosen = [];

  for (const box of categoryList.querySelectorAll("input")) {
    if (box.checked) {
      chosen.push(box.value);
    }
  }

  // Colour the button that is selected
  for (const button of categoryButtons.querySelectorAll("button")) {
    const name = button.dataset.category;
    const isAll = name === "" && chosen.length === 0;
    const isOnlyOne = chosen.length === 1 && chosen[0] === name;
    button.setAttribute("aria-pressed", isAll || isOnlyOne);
  }

  // Build the address, one filter at a time
  let url = "http://localhost:3000/products?isApproved=true";

  if (search.value) url += "&q=" + encodeURIComponent(search.value);
  for (const name of chosen) url += "&category=" + encodeURIComponent(name);
  if (minPrice.value) url += "&price_gte=" + minPrice.value;
  if (maxPrice.value) url += "&price_lte=" + maxPrice.value;
  if (sort.value === "low-to-high") url += "&_sort=price&_order=asc";
  if (sort.value === "high-to-low") url += "&_sort=price&_order=desc";

  // The server does the searching, filtering and sorting
  const response = await fetch(url);
  const result = await response.json();
  showProducts(result);
}

// ---------- 4. Show the cards ----------
function showProducts(list) {
  let html = "";

  for (const product of list) {
    html += `
      <article class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <a href="./pages/product.html?id=${product.id}">
          <img src="${safe(product.image)}" alt="${safe(product.title)}" class="h-52 w-full object-cover" />
        </a>
        <div class="p-5">
          <p class="text-sm text-[#ff5a1f]">${safe(product.category)}</p>
          <h3 class="mt-2 text-lg font-bold">${safe(product.title)}</h3>
          <p class="mt-2 text-xl font-bold">$${product.price}</p>
          <p class="text-sm text-slate-500">${product.stock} in stock</p>
          <button onclick="addToCart(${product.id})" class="mt-4 w-full cursor-pointer rounded-xl bg-[#ff5a1f] py-3 font-semibold text-white">Add to cart</button>
        </div>
      </article>`;
  }

  count.textContent = `(${list.length} products)`;
  container.innerHTML = html;
}

// ---------- Cart ----------
const cartButton = document.querySelector('[aria-label="Open cart"]');

// Shows the number of items on the cart icon
function showCartCount() {
  let total = 0;
  for (const item of getCart()) {
    total += item.quantity;
  }
  cartButton.querySelector("span").textContent = total;
}

function addToCart(id) {
  if (!user) {
    alert("Please sign in to add items to your cart.");
    location.href = "./pages/login.html";
    return;
  }

  const cart = getCart();
  const product = products.find((p) => p.id === id);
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
    alert("No more stock available.");
    return;
  }

  item.quantity += 1;
  saveCart(cart);
  showCartCount();
}

cartButton.addEventListener("click", () => {
  location.href = "./pages/cart.html";
});
showCartCount();

// ---------- 5. Listen to the filters ----------
search.addEventListener("change", filterProducts);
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

// ---------- 6. Logged-in user ----------
const signIn = document.querySelector("#sign-in");
const logout = document.querySelector("#logout");

if (user) {
  signIn.textContent = user.name;
  signIn.removeAttribute("href");
  logout.hidden = false;
}

logout.addEventListener("click", () => {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("cart");
  location.reload();
});

// ---------- 7. Start ----------
loadProducts();
