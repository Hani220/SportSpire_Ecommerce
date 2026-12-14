const message = document.querySelector("#message");
const checkoutButton = document.querySelector("#checkout");

// ---------- 1. Show the cart ----------
function showCart() {
  const cart = getCart();
  let html = "";
  let total = 0;

  for (const item of cart) {
    total += item.price * item.quantity;
    html += `
      <div class="flex justify-between rounded-2xl border border-slate-200 bg-white p-4">
        <p>${safe(item.title)} × ${item.quantity} · $${item.price * item.quantity}</p>
        <button onclick="removeItem(${item.productId})" class="cursor-pointer font-semibold text-red-600">Remove</button>
      </div>`;
  }

  if (cart.length === 0) {
    html = `<p>Your cart is empty. <a href="../index.html" class="font-semibold text-[#ff5a1f]">Continue shopping</a></p>`;
  }

  document.querySelector("#items").innerHTML = html;
  document.querySelector("#total").textContent = "Total: $" + total;
  checkoutButton.hidden = cart.length === 0;
}

function removeItem(id) {
  saveCart(getCart().filter((item) => item.productId !== id));
  showCart();
}

// ---------- 2. Buy one item ----------
async function buyItem(item) {
  const response = await fetch(API + "/products/" + item.productId);
  const product = await response.json();

  if (!response.ok || !product.isApproved || product.stock < item.quantity) {
    message.textContent = item.title + " is not available. Please remove it.";
    return;
  }

  const orderResponse = await fetch(API + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      productId: product.id,
      userId: user.id,
      quantity: item.quantity,
      totalAmount: product.price * item.quantity,
    }),
  });
  if (!orderResponse.ok) return;

  await fetch(API + "/products/" + product.id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stock: product.stock - item.quantity }),
  });
  removeItem(item.productId);
}

// ---------- 3. Checkout ----------
checkoutButton.addEventListener("click", async () => {
  const response = await fetch(API + "/users/" + user.id);
  const freshUser = await response.json();

  if (freshUser.isActive === false) {
    message.textContent = "Your account has been banned.";
    return;
  }
  if (!confirm("Confirm your payment?")) return;

  checkoutButton.disabled = true; // stops buying twice
  message.textContent = "";

  for (const item of getCart()) {
    await buyItem(item);
  }

  if (getCart().length === 0) {
    message.textContent = "Order placed. Thank you!";
  }
  checkoutButton.disabled = false;
});

showCart();
