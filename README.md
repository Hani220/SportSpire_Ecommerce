# Sportspire

A sports marketplace built with HTML, Tailwind CSS, JavaScript (ES6+), JSON Server and JSON Server Auth.

## Features

- **Guest:** browse, search, filter and sort approved products.
- **User:** register, log in, use a cart, check out (mock payment) and view order history.
- **Seller:** add products with Base64 images, edit them and see their orders.
- **Admin:** ban or unban users, approve, reject or delete products, and view all users, products and orders.

## Run the project

1. Install the packages: `npm install`
2. Start the server: `npm start` (or `npm run api`)
3. Open **http://localhost:3000** in your browser.

The server serves the website and the mock API from the same address (`http://localhost:3000`).

If you change Tailwind classes, rebuild the CSS:

```
npx @tailwindcss/cli -i ./assets/css/main.css -o ./assets/css/style.css
```

(or `npm run dev` to rebuild on every change)

## Demo accounts

| Role  | Email                 | Password   |
| ----- | --------------------- | ---------- |
| Admin | `admin@sportspire.com` | `admin123` |
| User  | `jane@sportspire.com`  | `user123`  |
| User  | `john@sportspire.com`  | `user123`  |

- `jane@sportspire.com` owns the demo products (she is a seller).
- `john@sportspire.com` has demo orders (he is a buyer).
- `sam@sportspire.com` is a banned account, to show the admin "Unban" button.

To make another account an admin: register it on the site, change its `role` to `"admin"` in `data/db.json`, restart the server and log in again.

To reset the data: `git checkout -- data/db.json`

## API endpoints used

| Method | Endpoint                     | Used for                          |
| ------ | ---------------------------- | --------------------------------- |
| POST   | `/users`                     | Register                          |
| POST   | `/login`                     | Log in                            |
| GET    | `/products?isApproved=true`  | Approved products (guests too)    |
| GET    | `/products?q=&category=&price_gte=&price_lte=&_sort=price&_order=asc` | Search, filter and sort |
| POST   | `/products`                  | Create a product                  |
| PATCH  | `/products/:id`              | Edit a product / approve / reject |
| DELETE | `/products/:id`              | Admin deletes a product           |
| GET    | `/products?sellerId=:id`     | A seller's own products           |
| POST   | `/orders`                    | Buy products (quantity, productId, userId, totalAmount, createdAt) |
| GET    | `/orders?userId=:id`         | My orders                         |
| GET    | `/orders?productId=:id`      | Orders for one product            |
| GET    | `/users`                     | Admin views users                 |
| PATCH  | `/users/:id`                 | Admin bans / unbans a user        |

## Folders

```
index.html     Home page
pages/         Login, register, product, orders, seller, admin
assets/js/     helpers.js (API address + safe text), common.js, header.js,
               footer.js, cart.js, and one script per page
assets/css/    main.css (Tailwind source) and style.css (built file)
data/db.json   Database (JSON Server data)
server.js      JSON Server with JSON Server Auth
```

## Limitations

This is a mock backend for learning. Role and ban checks run in the browser, so the API itself is not protected.
