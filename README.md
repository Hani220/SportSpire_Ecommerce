# Sportspire

A sports marketplace built with HTML, Tailwind CSS, JavaScript (ES6+), JSON Server and JSON Server Auth.

## Features

- **Guest:** browse, search, filter and sort approved products.
- **User:** register, log in, use a cart, check out (mock payment) and view order history.
- **Seller:** add products with Base64 images, edit them and see their orders.
- **Admin:** ban or unban users, approve, reject or delete products, and view all users, products and orders.

## Run the project

1. Install the packages: `npm install`
2. Start the server: `npm run api`

If you change Tailwind classes, rebuild the CSS:


npx @tailwindcss/cli -i ./assets/css/main.css -o ./assets/css/style.css


## Create an admin

1. Register an account on the site.
2. In `data/db.json`, change that user's `role` to `"admin"`.
3. Restart the server and log in again.

## Folders


index.html     Home page
pages/         Login, register, product, cart, orders, seller, admin
assets/js/     One script per page, plus common.js
assets/css/    Styles
data/db.json   Database
server.js      JSON Server with JSON Server Auth


## Limitations

This is a mock backend for learning. Role and ban checks run in the browser, so the API itself is not protected.
