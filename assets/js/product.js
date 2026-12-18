// Product details page. helpers.js, common.js, header.js and cart.js come first.

// The id comes from the address, for example product.html?id=2
const productId = Number(new URLSearchParams(location.search).get("id"));
let currentProduct = null;

async function loadProduct() {
  const response = await fetch(API + "/products/" + productId);
  currentProduct = await response.json();

  if (!response.ok || !currentProduct.isApproved) {
    document.querySelector("#product").innerHTML = "<p>Product not found.</p>";
    return;
  }

  // Get the seller's name
  let sellerName = "Unknown seller";
  const sellerResponse = await fetch(API + "/users/" + currentProduct.sellerId);
  if (sellerResponse.ok) {
    const seller = await sellerResponse.json();
    sellerName = seller.name;
  }

  document.querySelector("#product").innerHTML = `
    <img src="${safe(currentProduct.image)}" alt="${safe(currentProduct.title)}" class="w-full rounded-2xl object-cover" />
    <div>
      <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">${safe(currentProduct.category)}</span>
      <h1 class="mt-3 text-3xl font-bold">${safe(currentProduct.title)}</h1>
      <p class="mt-1 text-sm text-slate-500">Sold by ${safe(sellerName)}</p>
      <p class="mt-3 text-slate-600">${safe(currentProduct.description)}</p>
      <p class="mt-4 text-3xl font-bold">$${currentProduct.price}</p>
      <p class="text-sm text-slate-500">${currentProduct.stock} in stock</p>
      <label class="mt-5 block text-sm font-semibold">Quantity
        <input id="quantity" type="number" min="1" value="1" class="ml-2 w-20 rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      <button onclick="addProductToCart()" class="mt-5 w-full cursor-pointer rounded-xl bg-[#ff5a1f] py-3 font-bold text-white">Add to cart</button>
    </div>`;
}

function addProductToCart() {
  if (!user) {
    toast("Please sign in to add items to your cart.", true);
    setTimeout(function () {
      location.href = "./login.html";
    }, 1200);
    return;
  }

  if (currentProduct.sellerId === user.id) {
    toast("You can't buy your own product.", true);
    return;
  }

  const quantity = Number(document.querySelector("#quantity").value);
  const cart = getCart();
  let item = cart.find((i) => i.productId === productId);

  if (!item) {
    item = {
      productId: productId,
      title: currentProduct.title,
      price: currentProduct.price,
      quantity: 0,
    };
    cart.push(item);
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    item.quantity + quantity > currentProduct.stock
  ) {
    toast("Choose a quantity within the stock available.", true);
    return;
  }

  item.quantity += quantity;
  saveCart(cart);
  showCart(); // updates the number on the cart icon
  toast("Added to cart: " + currentProduct.title);
}

loadProduct();
