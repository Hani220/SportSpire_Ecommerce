// API, user and safe() come from common.js

// ---------- 1. Only logged-in users ----------
if (!user) {
  location.href = "./login.html";
}

const form = document.querySelector("#product-form");
const message = document.querySelector("#message");
const inputImage = document.querySelector("#image");

let myProducts = [];
let editingId = null; // null = adding, a number = editing

// ---------- 2. Turn an image file into Base64 text ----------
function toBase64(file) {
  return new Promise(function (resolve) {
    const reader = new FileReader();
    reader.onload = function () {
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

// ---------- 3. Show my products ----------
async function loadMyProducts() {
  if (!user) return; // the redirect above is still running

  const response = await fetch(API + "/products?sellerId=" + user.id);
  myProducts = await response.json();
  let html = "";

  for (const product of myProducts) {
    let status = "Not Approved";
    if (product.isApproved) {
      status = "Approved";
    }

    html += `
      <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <img src="${safe(product.image)}" alt="" class="h-16 w-16 rounded-lg object-cover" />
        <p class="font-semibold">${safe(product.title)}</p>
        <p class="text-sm">$${product.price} · ${product.stock} in stock · ${status}</p>
        <button onclick="updateMyProduct(${product.id})" class="mr-4 cursor-pointer font-semibold">Edit</button>
        <button onclick="showOrders(${product.id})" class="cursor-pointer font-semibold text-[#ff5a1f]">Orders</button>
        <div id="orders-${product.id}" class="mt-2 text-sm"></div>
      </div>`;
  }

  if (myProducts.length === 0) {
    html = "<p>No products yet.</p>";
  }

  document.querySelector("#my-products").innerHTML = html;
}

// ---------- 4. Edit button: fill the form ----------
function updateMyProduct(id) {
  for (const product of myProducts) {
    if (product.id === id) {
      document.querySelector("#title").value = product.title;
      document.querySelector("#description").value = product.description;
      document.querySelector("#category").value = product.category;
      document.querySelector("#price").value = product.price;
      document.querySelector("#stock").value = product.stock;
    }
  }

  editingId = id;
  inputImage.required = false; // keep the old image
  document.querySelector("#form-title").textContent = "Edit product";
  window.scrollTo(0, 0);
}

// ---------- 5. Save button ----------
form.addEventListener("submit", async function (event) {
  event.preventDefault(); // don't reload the page
  if (!user) return;

  // Is the user banned?
  const userResponse = await fetch(API + "/users/" + user.id);
  const freshUser = await userResponse.json();
  if (freshUser.isActive === false) {
    message.textContent = "Your account has been banned.";
    return;
  }

  // Read the form
  const data = {
    title: document.querySelector("#title").value,
    description: document.querySelector("#description").value,
    category: document.querySelector("#category").value,
    price: Number(document.querySelector("#price").value),
    stock: Number(document.querySelector("#stock").value),
  };

  // Add the image if one was chosen
  const file = inputImage.files[0];
  if (file) {
    if (file.size > 500 * 1024) {
      message.textContent = "Please choose an image under 500 KB.";
      return;
    }
    data.image = await toBase64(file);
  }

  // New product or edit?
  let url = API + "/products";
  let method = "POST";

  if (editingId === null) {
    data.sellerId = user.id;
    data.isApproved = false; // the admin must approve it
  } else {
    url = API + "/products/" + editingId;
    method = "PATCH";
  }

  const response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    message.textContent = "Could not save the product.";
    return;
  }

  // Clean the form
  message.textContent = "Saved!";
  editingId = null;
  form.reset();
  inputImage.required = true;
  document.querySelector("#form-title").textContent = "Add a product";
  loadMyProducts();
});

// ---------- 6. Orders button ----------
async function showOrders(id) {
  const response = await fetch(API + "/orders?productId=" + id);
  const orders = await response.json();
  let html = "";

  for (const order of orders) {
    const date = order.createdAt
      ? " · " + new Date(order.createdAt).toLocaleDateString()
      : "";
    html += `<p>Order #${order.id} · quantity ${order.quantity} · $${order.totalAmount}${date}</p>`;
  }

  if (orders.length === 0) {
    html = "<p>No orders yet.</p>";
  }

  document.querySelector("#orders-" + id).innerHTML = html;
}

loadMyProducts();