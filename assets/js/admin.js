const API = "http://localhost:3000";

// ---------- 1. Only the admin can open this page ----------
const user = JSON.parse(localStorage.getItem("user"));

if (!user || user.role !== "admin") {
  location.href = "./login.html";
}

// Stops text typed by users from running as HTML
function safe(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}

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

  document.querySelector("#users").innerHTML = html;
  document.querySelector("#stat-users").textContent = users.length;
}

async function changeUser(id, isActive) {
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

    if (!product.isApproved) {
      status = "Not Approved";
      notApproved = notApproved + 1;
    }

    html += `
      <div class="flex flex-wrap items-center gap-3 px-5 py-3">
        <img src="${safe(product.image)}" alt="" class="h-12 w-12 rounded-lg object-cover" />
        <div class="mr-auto">
          <p class="text-sm font-semibold">${safe(product.title)}</p>
          <p class="text-xs text-slate-500">$${product.price}</p>
        </div>
        <span class="text-xs font-semibold">${status}</span>
        <button onclick="changeProduct(${product.id}, true)" class="rounded-xl bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white">Approve</button>
        <button onclick="changeProduct(${product.id}, false)" class="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">Reject</button>
        <button onclick="deleteProduct(${product.id})" class="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600">Delete</button>
      </div>`;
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
  if (confirm("Delete this product?")) {
    await fetch(API + "/products/" + id, { method: "DELETE" });
    loadProducts();
  }
}

// ---------- 4. Orders ----------
async function loadOrders() {
  const response = await fetch(API + "/orders");
  const orders = await response.json();
  let html = "";

  for (const order of orders) {
    html += `
      <div class="px-5 py-3">
        <p class="text-sm font-semibold">Order #${order.id} · $${order.totalAmount}</p>
        <p class="text-xs text-slate-500">User ${order.userId} · Product ${order.productId} × ${order.quantity}</p>
      </div>`;
  }

  if (orders.length === 0) {
    html = `<p class="px-5 py-3 text-sm text-slate-500">No orders yet.</p>`;
  }

  document.querySelector("#orders").innerHTML = html;
  document.querySelector("#stat-orders").textContent = orders.length;
}

// ---------- 5. Logout ----------
document.querySelector("#logout").addEventListener("click", () => {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  location.href = "./login.html";
});

// ---------- 6. Start ----------
loadUsers();
loadProducts();
loadOrders();
