const productsContainer = document.querySelector("#products-container");
const productCount = document.querySelector("#product-count");
const sortProducts = document.querySelector("#sort-products");
const searchInput = document.querySelector("#search");
const categoryList = document.querySelector("#category-list");
const minPrice = document.querySelector("#min-price");
const maxPrice = document.querySelector("#max-price");
const resetButton = document.querySelector("#reset-filters");

const categoryButtons = document.querySelector("#category-buttons");

let products = [];

async function loadProducts() {
  productsContainer.innerHTML = `
    <p class="col-span-full text-slate-500">Loading approved gear...</p>
  `;

  try {
    const response = await fetch(
      "http://localhost:3000/products?isApproved=true",
    );

    if (!response.ok) {
      throw new Error("Could not load products.");
    }

    products = await response.json();
    showCategories();
    sortAndRenderProducts();
  } catch (error) {
    productsContainer.innerHTML = `
      <p class="col-span-full rounded-xl bg-red-50 p-4 text-red-700">
        Could not load products. Make sure <code>npm run api</code> is still running.
      </p>
    `;
  }
}

// Makes the buttons and checkboxes from the categories in the database.
function showCategories() {
  const names = [...new Set(products.map((product) => product.category))];
  const style =
    "rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:border-[#ff5a1f] aria-pressed:bg-[#132238] aria-pressed:text-white";

  categoryButtons.innerHTML = ["", ...names]
    .map(
      (name) =>
        `<button type="button" data-category="${safe(name)}" class="${style}">${safe(name || "All Products")}</button>`,
    )
    .join("");

  categoryList.innerHTML = names
    .map(
      (name) =>
        `<label><input type="checkbox" value="${safe(name)}" class="accent-[#ff5a1f]" /> ${safe(name)}</label>`,
    )
    .join("");
}

// Stops text typed by sellers from running as HTML.
function safe(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

function renderProducts(productsList) {
  productCount.textContent = `(${productsList.length} products)`;

  productsContainer.innerHTML = productsList
    .map(
      (product) => `
          <article class="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
            <img
              src="${safe(product.image)}"
              alt="${safe(product.title)}"
              class="h-52 w-full object-cover"
            />

            <div class="p-5">
              <p class="text-sm font-medium text-[#ff5a1f]">
                ${safe(product.category)}
              </p>

              <h3 class="mt-2 text-lg font-bold">${safe(product.title)}</h3>

              <div class="mt-4 flex items-center justify-between">
                <span class="text-xl font-bold">$${product.price}</span>
                <span class="text-sm text-slate-500">
                  ${product.stock} in stock
                </span>
              </div>

              <button
                type="button"
                class="mt-5 w-full rounded-xl bg-[#132238] px-4 py-3 font-semibold text-white hover:bg-[#203a5d]"
              >
                View product
              </button>
            </div>
          </article>
        `,
    )
    .join("");
}

function sortAndRenderProducts() {
  const searchItem = searchInput.value.trim().toLowerCase();
  const checked = [...categoryList.querySelectorAll("input:checked")];
  const categories = checked.map((box) => box.value);
  const min = Number(minPrice.value) || 0;
  const max = Number(maxPrice.value) || Infinity;

  // Highlight the button that matches the ticked boxes.
  categoryButtons.querySelectorAll("button").forEach((button) => {
    const value = button.dataset.category;
    const active = value
      ? categories.length === 1 && categories[0] === value
      : categories.length === 0;
    button.setAttribute("aria-pressed", active);
  });

  const result = products.filter((product) => {
    const title = product.title.toLowerCase();
    const category = product.category.toLowerCase();

    const matchesSearch =
      title.includes(searchItem) || category.includes(searchItem);
    const matchesCategory =
      categories.length === 0 || categories.includes(product.category);
    const matchesPrice = product.price >= min && product.price <= max;

    return matchesSearch && matchesCategory && matchesPrice;
  });

  if (sortProducts.value === "low-to-high") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortProducts.value === "high-to-low") {
    result.sort((a, b) => b.price - a.price);
  }

  renderProducts(result);
}

function resetFilters() {
  searchInput.value = "";
  minPrice.value = "";
  maxPrice.value = "";
  sortProducts.value = "default";
  categoryList
    .querySelectorAll("input")
    .forEach((box) => (box.checked = false));
  sortAndRenderProducts();
}

sortProducts.addEventListener("change", sortAndRenderProducts);
searchInput.addEventListener("input", sortAndRenderProducts);
categoryList.addEventListener("change", sortAndRenderProducts);
minPrice.addEventListener("input", sortAndRenderProducts);
maxPrice.addEventListener("input", sortAndRenderProducts);
resetButton.addEventListener("click", resetFilters);

// A top button ticks only its own checkbox. "All Products" unticks everything.
categoryButtons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  categoryList.querySelectorAll("input").forEach((box) => {
    box.checked = box.value === button.dataset.category;
  });
  sortAndRenderProducts();
});

loadProducts();
