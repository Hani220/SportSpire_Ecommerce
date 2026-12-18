// The cart panel and checkout. Needs common.js and header.js first.

// ---------- 1. The panel and the confirm box (hidden until needed) ----------
document.body.insertAdjacentHTML(
  "beforeend",
  `
  <div id="cart-overlay" hidden onclick="closeCart()" class="fixed inset-0 z-40 bg-black/40"></div>

  <aside id="cart-drawer" class="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm translate-x-full flex-col bg-white p-5 shadow-xl">
    <div class="flex items-center justify-between">
      <h2 class="text-xl font-bold">Your cart</h2>
      <button onclick="closeCart()" class="cursor-pointer text-xl">✕</button>
    </div>
    <div id="cart-items" class="mt-4 flex-1 overflow-y-auto"></div>
    <p id="cart-total" class="mt-4 text-lg font-bold"></p>
    <button id="checkout" onclick="checkout()" class="mt-3 cursor-pointer rounded-xl bg-[#ff5a1f] py-3 font-bold text-white">Checkout</button>
  </aside>

  <dialog id="confirm-box" class="m-auto rounded-2xl p-6">
    <p id="confirm-text" class="text-lg font-semibold"></p>
    <div class="mt-5 flex justify-end gap-3">
      <button onclick="closeConfirm()" class="cursor-pointer rounded-xl border border-slate-300 px-4 py-2 font-semibold">Cancel</button>
      <button onclick="placeOrder()" class="cursor-pointer rounded-xl bg-[#ff5a1f] px-4 py-2 font-semibold text-white">Confirm</button>
    </div>
  </dialog>`,
);

function openCart() {
  showCart();
  document.querySelector("#cart-overlay").hidden = false;
  document.querySelector("#cart-drawer").classList.remove("translate-x-full");
}

function closeCart() {
  document.querySelector("#cart-overlay").hidden = true;
  document.querySelector("#cart-drawer").classList.add("translate-x-full");
}

function closeConfirm() {
  document.querySelector("#confirm-box").close();
}

// ---------- 2. Show the cart ----------
function showCart() {
  const cart = getCart();
  let html = "";
  let total = 0;
  let count = 0;

  for (const item of cart) {
    total += item.price * item.quantity;
    count += item.quantity;
    html += `
      <div class="flex items-center justify-between border-b border-slate-200 py-3">
        <div>
          <p class="font-semibold">${safe(item.title)}</p>
          <p class="text-sm text-slate-500">${item.quantity} × $${item.price}</p>
        </div>
        <button onclick="removeItem(${item.productId})" class="cursor-pointer text-sm font-semibold text-red-600">Remove</button>
      </div>`;
  }

  if (cart.length === 0) {
    html = `<p class="mt-6 text-center text-slate-500">Your cart is empty.</p>`;
  }

  document.querySelector("#cart-items").innerHTML = html;
  document.querySelector("#cart-total").textContent = "Total: $" + total;
  document.querySelector("#cart-total").hidden = cart.length === 0;
  document.querySelector("#checkout").hidden = cart.length === 0;
  document.querySelector("#cart-count").textContent = count;
}

function removeItem(id) {
  saveCart(getCart().filter((item) => item.productId !== id));
  showCart();
}

// ---------- 3. Checkout: first ask the user to confirm ----------
async function checkout() {
  const response = await fetch(API + "/users/" + user.id);
  const freshUser = await response.json();

  if (freshUser.isActive === false) {
    toast("Your account has been banned.", true);
    return;
  }

  let total = 0;
  for (const item of getCart()) {
    total += item.price * item.quantity;
  }

  document.querySelector("#confirm-text").textContent =
    "Pay $" + total + " for your order?";
  document.querySelector("#confirm-box").showModal();
}

// ---------- 4. After Confirm: save the orders ----------
async function placeOrder() {
  closeConfirm();
  let allBought = true;

  for (const item of getCart()) {
    const bought = await buyItem(item);
    if (bought === false) {
      allBought = false;
    }
  }

  showCart();

  if (allBought) {
    toast("Order placed. Thank you!");
    closeCart();
  }

  // On the home page, show the new stock
  if (document.querySelector("#products-container")) {
    loadProducts();
  }
}

// Buys one item. Gives back true if it worked.
async function buyItem(item) {
  const response = await fetch(API + "/products/" + item.productId);
  const product = await response.json();

  if (product.sellerId === user.id) {
    toast("You can't buy your own product: " + item.title, true);
    return false;
  }

  if (!response.ok || !product.isApproved || product.stock < item.quantity) {
    toast(item.title + " is not available. Please remove it.", true);
    return false;
  }

  const orderResponse = await fetch(API + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productId: product.id,
      userId: user.id,
      quantity: item.quantity,
      totalAmount: product.price * item.quantity,
      createdAt: new Date().toISOString(),
    }),
  });

  if (!orderResponse.ok) {
    return false;
  }

  await fetch(API + "/products/" + product.id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock: product.stock - item.quantity }),
  });

  removeItem(item.productId);
  return true;
}

showCart();
