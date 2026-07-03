# CORE Watch Store

Watch website with a static catalogue and admin panel for managing products, homepage images, stock text, delivery estimates, offers, product details, and top highlights.

## How to Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the local server:

```bash
npm run dev
```

3. Open the site:

```text
http://127.0.0.1:5173/
```

## Main Pages

- Home: `http://127.0.0.1:5173/`
- Gallery: `http://127.0.0.1:5173/gallery.html`
- Product page example: `http://127.0.0.1:5173/product.html?id=4`
- Admin panel: `http://127.0.0.1:5173/admin.html`

## Admin Access

Default admin password:

```text
admin123
```

In the admin panel you can:

- Add, edit, hide, and delete products
- Update product images
- Update actual product price
- Show customer-facing masked price automatically, for example `900` becomes `Rs. 9xx`
- Edit stock text, such as `In Stock` or `Only 2 left in stock`
- Edit estimated delivery text
- Edit offers
- Edit product description
- Edit top highlights/specifications
- Update homepage hero, collection, and grid images
- View basic product analytics

## Data Storage

The app stores admin edits in browser `localStorage`.

Important keys:

- `core_products`: product catalogue edits
- `core_homepage`: homepage image edits
- `core_analytics`: view/click analytics
- `core_admin_session`: admin login session

Because data is stored in the browser, edits are local to the browser/device unless you export or copy the saved data.

## Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Project Files

- `index.html`: homepage
- `gallery.html`: product catalogue
- `product.html`: product detail page
- `admin.html`: admin dashboard
- `products.js`: default product database
- `style.css`: main site styling
- `admin.css`: admin panel styling
- `tracker.js`: local analytics tracking
