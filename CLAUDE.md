# VoiceThru AI — Hackathon Project (Hack Canada)

AI-powered drive-thru voice ordering demo for McDonald's. Uses ElevenLabs realtime agents SDK for voice interaction. No admin CRUD — menu is a static JS file. Built for hackathon — prioritize speed, working demo, and wow factor over production polish.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui (radix-lyra style, neutral base)
- **Voice**: ElevenLabs Realtime Agents SDK (to be integrated)
- **Icons**: lucide-react
- **No database** — menu data lives in `lib/menu.js`
- **No auth** — no Supabase, no login

## Architecture

```
app/
  layout.tsx            — Root layout (ThemeProvider, Inter + Geist Mono fonts)
  page.tsx              — Hero landing page (links to /dashboard and /order)
  globals.css           — Tailwind v4 + shadcn theme vars (oklch)
  dashboard/
    page.tsx            — Read-only menu dashboard (all categories, products, toppings, sauces)
  order/                — (planned) Customer ordering page with voice agent

components/
  theme-provider.tsx    — next-themes provider
  ui/                   — shadcn primitives (button, badge, card, tabs)

lib/
  menu.js              — All menu data + helper functions (single source of truth)
  store-config.js      — Store identity (name, slug, logo, currency, taxRate)
  utils.ts             — cn() helper
```

## Menu Data (`lib/menu.js`)

Single JS file exporting all menu data. No database.

### Exports

- `categories` — 4 categories: Burgers, Fries & Sides, Drinks, Sweets & Treats (each with `image` from a hero product)
- `products` — 19 products with: id, categoryId, name, description, basePrice, image, isActive, isFeatured, defaultToppings, defaultSauces, toppingsCustomizable, variants
- `toppings` — 6 burger toppings (Lettuce, Tomato, Onion, Cheddar Cheese, White Cheese, Pickles)
- `sauces` — 4 burger sauces (Ketchup, Mustard, Mayonnaise, Big Mac Sauce)

### Key Design Decisions

- **Burgers have `toppingsCustomizable: true`** — they reference `defaultToppings` and `defaultSauces` arrays (topping/sauce IDs). The AI agent can add/remove toppings per customer request.
- **Drinks, sides, sweets have `variants`** (size options with different prices) but no toppings.
- **No Sauces & Condiments category** — sauces are only burger customization options, not standalone products.
- **6 featured products**: Big Mac, Cheeseburger, McCrispy, Fries, Coca-Cola, McFlurry Oreo — shown on the order page by default.
- **`storeConfig`** (`lib/store-config.js`) — store name, slug, logo, description, currency (CAD), taxRate (0.13). Used in dashboard header and will be used across the app.

### Helper Functions

- `getMenu()` — full menu grouped by category
- `getProductsByCategory(categoryId)` — active products for a category
- `getProductById(productId)` — single product lookup
- `getToppingById(toppingId)` / `getSauceById(sauceId)` — topping/sauce lookup
- `getDefaultToppings(productId)` / `getDefaultSauces(productId)` — resolved topping/sauce objects for a product

### Images

All images in `public/menu/` organized by category folder:
- `burgers/` — big-mac.jpg, cheese-burger.jpg, mc-crispy.jpg, spicy-mc-crispy.jpg
- `fries-sides/` — fries.jpg, poutine.avif, apple_pie.avif
- `drinks/` — cocacola.avif, cocacola_zero.avif, fuze-iced-tea.avif, pinapple-mango.avif, blueberry-sprite.avif, strawberry-banana-smoothie.avif
- `sweets-treats/` — mcflurry-oreo.jpg, mcflurry-smarties.jpg, chocolate-milkshake.jpg, strawberry-milkshake.jpg, vanilla-milkshake.jpg, icecreamcone-mcd.avif
- `sauces-and-condiments/` — ketchup-mcd.jpg, mayonaise-mcd.jpg, mustard-mcdonald.jpg, ranch-mcd.avif, honey-mustar-mcd.avif, sns-mcd.avif, spicy-buffolo-mcd.avif, tangy-bbq-mcd.avif, creamy-chilli-mcd.avif
- `toppings/` — OIP.jpg (lettuce), tomatoes.jpg, onion.jpg, cheddar-cheese-slice.jpg, white-cheese-slice.webp
- Missing images: Pickles (topping) — set to `null`
- `public/mcdonalds-logo.png` — store logo

## Conventions

- Use `@/` path alias for all imports
- Server Components by default; `'use client'` only when needed
- shadcn components in `components/ui/`
- All prices stored as numbers — format with `.toFixed(2)`
- Menu is static data imported directly (no API calls, no fetch)

## Voice Agent (Planned)

Will use ElevenLabs Realtime Agents SDK. Expected client tools:
1. **menu_query** — search/filter menu items, show results in UI
2. **cart_apply** — add/update/remove cart items, handle topping customization
3. **place_order** — submit current cart

## Environment Variables

```
ELEVENLABS_API_KEY=
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=
```

## Commands

- `npm run dev` — Start dev server (turbopack)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check

