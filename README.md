# Moda Storefront

A modern, high-performance e-commerce storefront built with **Astro 5** and **Shopify Storefront API**. Features a refined luxury furniture aesthetic with full cart functionality.

## Features

- ⚡ **Astro 5** - Latest version with Vite 6, type-safe env vars via `astro:env`
- 🛒 **Shopify Storefront API** - Headless commerce backend
- ⚛️ **React 19** - Islands architecture for interactive components
- 🎨 **Tailwind CSS** - Custom design system with warm neutral palette
- 🛍️ **Full Cart** - Add to cart, update quantities, remove items
- 📱 **Responsive** - Mobile-first design
- 🔄 **Live Cart State** - Nanostores for cross-component state
- 🚀 **Printify Ready** - Works with Printify POD integration via Shopify

## Quick Start

### 1. Clone & Install

```bash
cd shopify-storefront
npm install
```

### 2. Configure Shopify

1. Go to your Shopify Admin
2. Navigate to **Settings → Apps and sales channels → Develop apps**
3. Create a new app (or use existing)
4. Configure **Storefront API** access scopes:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_read_product_pickup_locations`
   - `unauthenticated_read_checkouts`
   - `unauthenticated_write_checkouts`
   - `unauthenticated_read_customers`
5. Install the app and copy the **Storefront API access token**

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

```env
PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-token-here
PUBLIC_SHOPIFY_API_VERSION=2024-10
```

Environment variables are type-safe via Astro 5's `astro:env` module — no more `import.meta.env` guessing.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:4321](http://localhost:4321)

### 5. Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
shopify-storefront/
├── src/
│   ├── components/
│   │   ├── CartDrawer.tsx      # React cart drawer
│   │   ├── Header.astro        # Site header
│   │   ├── ProductCard.astro   # Product grid card
│   │   └── ProductPage.tsx     # Product detail page (React island)
│   ├── layouts/
│   │   └── Layout.astro        # Base layout
│   ├── lib/
│   │   ├── cart.ts             # Cart state management (nanostores)
│   │   └── shopify.ts          # Storefront API client
│   ├── pages/
│   │   ├── index.astro         # Homepage
│   │   ├── collections/
│   │   │   ├── index.astro     # Collections list
│   │   │   ├── all.astro       # All products
│   │   │   └── [handle].astro  # Collection detail
│   │   └── products/
│   │       └── [handle].astro  # Product detail
│   ├── styles/
│   │   └── global.css          # Global styles + Tailwind
│   └── types/
│       └── shopify.ts          # TypeScript types
├── .env.example
├── astro.config.mjs            # Astro 5 config with env schema
├── package.json
├── tailwind.config.mjs
└── tsconfig.json
```

## Printify Integration

This storefront works seamlessly with Printify:

1. **Connect Printify to Shopify** via the Printify app in Shopify App Store
2. **Create products in Printify** and publish them to your Shopify store
3. Products automatically appear in your Astro storefront
4. Orders flow: Customer → Storefront → Shopify Checkout → Printify fulfillment

No additional code changes needed — Printify handles fulfillment behind the scenes.

## Customization

### Colors

Edit `tailwind.config.mjs` to customize the palette:

```js
colors: {
  sand: { /* warm neutrals */ },
  forest: '#2D5A3D',
  navy: '#1E3A5F',
}
```

### Fonts

Uses **Playfair Display** (headings) and **DM Sans** (body). Change in `src/styles/global.css` and `tailwind.config.mjs`.

### Adding SSR Pages

Astro 5 defaults to static. For dynamic pages (e.g., real-time inventory), add to any page:

```astro
---
export const prerender = false;
---
```

Then add an adapter (Cloudflare, Vercel, Node, etc).

## Deployment

### Cloudflare Pages (Recommended for your stack)

```bash
npm install @astrojs/cloudflare
```

Update `astro.config.mjs`:

```js
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'static', // or 'server' for SSR
  adapter: cloudflare(),
  // ...
});
```

Then connect to Cloudflare Pages:
- Build command: `npm run build`
- Output directory: `dist`
- Add env vars in Cloudflare dashboard

### Vercel

```bash
npx astro add vercel
vercel
```

### Netlify

```bash
npx astro add netlify
netlify deploy --prod
```

## API Reference

### Cart Functions

```typescript
import { addItemToCart, updateItemQuantity, removeItem } from './lib/cart';

await addItemToCart(variantId, quantity);
await updateItemQuantity(lineId, newQuantity);
await removeItem(lineId);
```

### Shopify Queries

```typescript
import { getProducts, getProductByHandle, getCollections } from './lib/shopify';

const products = await getProducts(20);
const product = await getProductByHandle('premium-lounge-chair');
const collections = await getCollections();
```

## What's New in Astro 5

This scaffold uses several Astro 5 features:

- **`astro:env`** — Type-safe environment variables with schema validation
- **Vite 6** — Latest build tooling with improved dev experience  
- **Simplified output modes** — Static by default, opt-in SSR per page
- **React 19** — Latest React with improved performance

## License

MIT
