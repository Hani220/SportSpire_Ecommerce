// Admin dashboard. helpers.js (API and safe) must be loaded first.

// ---------- 1. Only the admin can open this page ----------
const user = JSON.parse(localStorage.getItem("user"));

// ---------- 2. Users ----------
async function loadUsers() {
  const response = await fetch(API + "/users");
  const users = await response.json();
  let html = "";

  for (const person of users) {
    let status = "Active";
    let button = `<button onclick="changeUser(${person.id}, false)" class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Ban</button>`;

    if (person.isActive === false) {
      status = "Banned";
      button = `<button onclick="changeUser(${person.id}, true)" class="rounded-xl bg-[#0d1d31] px-4 py-2 text-sm font-semibold text-white">Unban</button>`;
    }

    if (person.role === "admin") {
      button = "";
    }

    html += `
      <div class="flex items-center gap-3 px-5 py-3">
        <div class="mr-auto">
          <p class="text-sm font-semibold">${safe(person.name)}</p>
          <p class="text-xs text-slate-500">${safe(person.email)} · ${safe(person.role)}</p>
        </div>
        <span class="text-xs font-semibold">${status}</span>
        ${button}
      </div>`;
  }

  if (users.length === 0) {
    html = `<p class="px-5 py-3 text-sm text-slate-500">No users yet.</p>`;
  }

  document.querySelector("#users").innerHTML = html;
  document.querySelector("#stat-users").textContent = users.length;
}

async function changeUser(id, isActive) {
  const question = isActive ? "Unban this user?" : "Ban this user?";
  const buttonText = isActive ? "Unban" : "Ban";
  const ok = await askConfirm(question, buttonText);
  if (!ok) return;

  await fetch(API + "/users/" + id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isActive: isActive }),
  });
  loadUsers();
}

// ---------- 3. Products ----------
async function loadProducts() {
  const response = await fetch(API + "/products");
  const products = await response.json();
  let html = "";
  let notApproved = 0;

  for (const product of products) {
    let status = "Approved";
    let action = `<button onclick="changeProduct(${product.id}, false)" class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Reject</button>`;

    if (!product.isApproved) {
      status = "Not Approved";
      notApproved = notApproved + 1;
      action = `<button onclick="changeProduct(${product.id}, true)" class="rounded-xl bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white">Approve</button>`;
    }

    html += `
      <div class="flex flex-wrap items-center gap-3 px-5 py-3">
        <img src="${safe(product.image)}" alt="" class="h-12 w-12 rounded-lg object-cover" />
        <div class="mr-auto">
          <p class="text-sm font-semibold">${safe(product.title)}</p>
          <p class="text-xs text-slate-500">$${product.price}</p>
        </div>
        <span class="text-xs font-semibold">${status}</span>
        ${action}
        <button onclick="deleteProduct(${product.id})" class="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">Delete</button>
      </div>`;
  }

  if (products.length === 0) {
    html = `<p class="px-5 py-3 text-sm text-slate-500">No products yet.</p>`;
  }

  document.querySelector("#products").innerHTML = html;
  document.querySelector("#stat-products").textContent = products.length;
  document.querySelector("#stat-pending").textContent = notApproved;
}

async function changeProduct(id, isApproved) {
  await fetch(API + "/products/" + id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isApproved: isApproved }),
  });
  loadProducts();
}

async function deleteProduct(id) {
  const ok = await askConfirm(
    "Delete this product? This cannot be undone.",
    "Delete",
  );
  if (!ok) return;

  await fetch(API + "/products/" + id, { method: "DELETE" });
  loadProducts();
}

// ---------- 4. Orders ----------
async function loadOrders() {
  // Get everything once, then look up the names
  const ordersResponse = await fetch(API + "/orders");
  const orders = await ordersResponse.json();

  const usersResponse = await fetch(API + "/users");
  const users = await usersResponse.json();

  const productsResponse = await fetch(API + "/products");
  const products = await productsResponse.json();

  let html = "";

  for (const order of orders) {
    const buyer = users.find((u) => u.id === order.userId);
    const product = products.find((p) => p.id === order.productId);

    let buyerName = "Deleted user";
    if (buyer) {
      buyerName = buyer.name + " (" + buyer.email + ")";
    }

    let title = "Deleted product";
    let photo = `<div class="h-12 w-12 shrink-0 rounded-lg bg-slate-100"></div>`;
    let seller = "";
    if (product) {
      title = product.title;
      photo = `<img src="${safe(product.image)}" alt="" class="h-12 w-12 shrink-0 rounded-lg object-cover" />`;
      const sellerUser = users.find((u) => u.id === product.sellerId);
      if (sellerUser) {
        seller = " · Seller: " + sellerUser.name;
      }
    }

    const date = order.createdAt
      ? " · " + new Date(order.createdAt).toLocaleDateString()
      : "";

    html += `
      <div class="flex items-center gap-3 px-5 py-3">
        ${photo}
        <div>
          <p class="text-sm font-semibold">Order #${order.id} · $${order.totalAmount}${date}</p>
          <p class="text-xs text-slate-500">Buyer: ${safe(buyerName)}</p>
          <p class="text-xs text-slate-500">${safe(title)} × ${order.quantity}${safe(seller)}</p>
        </div>
      </div>`;
  }

  if (orders.length === 0) {
    html = `<p class="px-5 py-3 text-sm text-slate-500">No orders yet.</p>`;
  }

  document.querySelector("#orders").innerHTML = html;
  document.querySelector("#stat-orders").textContent = orders.length;
}

// ---------- 5. Logout ----------
function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  location.href = "./login.html";
}

// ---------- 6. Start ----------
if (!user || user.role !== "admin") {
  location.href = "./login.html";
} else {
  document.querySelector("#logout").addEventListener("click", logout);
  loadUsers();
  loadProducts();
  loadOrders();
}
