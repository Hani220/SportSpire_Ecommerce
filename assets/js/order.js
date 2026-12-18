// My orders page. helpers.js, common.js, header.js and cart.js come first.

if (!user) {
  location.href = "./login.html";
}

async function loadOrders() {
  if (!user) return; // the redirect above is still running

  const response = await fetch(API + "/orders?userId=" + user.id);
  const orders = await response.json();
  let html = "";

  for (const order of orders) {
    // Get the product to show its name and photo
    const productResponse = await fetch(API + "/products/" + order.productId);
    let title = "Product no longer available";
    let photo = `<div class="h-16 w-16 shrink-0 rounded-lg bg-slate-100"></div>`;

    if (productResponse.ok) {
      const product = await productResponse.json();
      title = product.title;
      photo = `<img src="${safe(product.image)}" alt="" class="h-16 w-16 shrink-0 rounded-lg object-cover" />`;
    }

    const date = order.createdAt
      ? " · " + new Date(order.createdAt).toLocaleDateString()
      : "";

    html += `
      <div class="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        ${photo}
        <div>
          <p class="font-semibold">${safe(title)}</p>
          <p class="text-sm text-slate-500">Order #${order.id} · quantity ${order.quantity} · $${order.totalAmount}${date}</p>
        </div>
      </div>`;
  }

  if (orders.length === 0) {
    html = "<p>You have no orders yet.</p>";
  }

  document.querySelector("#orders").innerHTML = html;
}

loadOrders();
