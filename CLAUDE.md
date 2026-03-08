# VoiceThru AI — Hackathon Project (Hack Canada)

AI-powered drive-thru voice ordering demo for McDonald's. Uses ElevenLabs realtime agents SDK for voice interaction. Menu is a static JS file. Orders are persisted to Firebase Firestore and visible in a real-time admin dashboard. Built for hackathon — prioritize speed, working demo, and wow factor over production polish.

## Tech Stack

- **Framework**: Next.js 16.1.6 (App Router) + React 19.2.4 + TypeScript 5.9.3
- **Styling**: Tailwind CSS v4 + shadcn/ui (radix-lyra style, neutral base)
- **Voice**: ElevenLabs Realtime Agents SDK (`@elevenlabs/react` v0.14.1) via WebRTC
- **Database**: Firebase 12.10.0 (Firestore) — orders only; menu is still static
- **Icons**: lucide-react
- **No auth** — dashboard is publicly accessible (hackathon scope)

## Architecture

```
app/
  layout.tsx                  — Root layout (ThemeProvider, Inter + Geist Mono fonts)
  page.tsx                    — Hero landing page (links to /dashboard and /order)
  globals.css                 — Tailwind v4 + shadcn theme vars (oklch) + .no-scrollbar utility
  dashboard/
    layout.tsx                — Dashboard shell with sidebar (desktop) + mobile nav
    page.tsx                  — Redirects to /dashboard/orders
    orders/
      page.tsx                — Real-time order management (live Firestore onSnapshot)
    products/
      page.tsx                — Read-only product catalog (tabbed by category, toppings, sauces)
    settings/
      page.tsx                — Settings page (placeholder)
  order/
    page.tsx                  — Customer ordering page (products, voice agent, cart)
  store/
    page.tsx                  — Store page (exists, purpose TBD)
  api/
    elevenlabs/
      signed-url/
        route.ts              — GET: fetches WebRTC conversation token from ElevenLabs API

components/
  theme-provider.tsx          — next-themes provider
  ui/                         — shadcn primitives (button, badge, card, tabs, sheet, separator, dialog)
  order/
    voice-agent.tsx           — ElevenLabs SDK integration, mic button with audio-reactive rings, 4 client tools, Firebase order sync
    product-card.tsx          — Product card with image, name, price, highlight ring
    cart-panel.tsx            — Cart with line items, quantity controls, subtotal/tax/total
    mobile-cart-sheet.tsx     — Bottom sheet cart for mobile
    flying-food.tsx           — Animated item flying from product card to cart (Web Animations API)
  dashboard/
    sidebar-nav.tsx           — Desktop sidebar navigation
    mobile-nav.tsx            — Mobile top bar + bottom tab navigation

lib/
  menu.js                     — All menu data + helper functions (single source of truth)
  store-config.js             — Store identity (name, slug, logo, currency, taxRate, brand colors)
  cart-context.tsx            — CartProvider + useCart hook (React Context + useReducer)
  cart-utils.ts               — calculateTotals, cartToAgentString, menuToAgentString, findProduct, resolveToppingsCost, resolveVariantPrice
  utils.ts                    — cn() helper
  firebase.ts                 — Firebase app initialization (credentials hardcoded, not env vars)
  orders-db.ts                — Firestore order CRUD: upsertDraftOrder, confirmOrder, deleteOrder

agents/
  instruction.md              — Agent system prompt (copy to ElevenLabs dashboard)
  tools.json                  — Client tool definitions (copy to ElevenLabs dashboard)
  README.md                   — Tool JSON structure guide and setup docs
```

## Menu Data (`lib/menu.js`)

Single JS file exporting all menu data. No database.

### Exports

- `categories` — 4 categories: Burgers, Fries & Sides, Drinks, Sweets & Treats (each with `image` from a hero product)
- `products` — 18 products with: id, categoryId, name, description, basePrice, image, isActive, isFeatured, defaultToppings, defaultSauces, toppingsCustomizable, variants
- `toppings` — 6 burger toppings (Lettuce, Tomato, Onion, Cheddar Cheese, White Cheese, Pickles)
- `sauces` — 4 burger sauces (Ketchup, Mustard, Mayonnaise, Big Mac Sauce)

### Product Breakdown (18 total)

- 4 Burgers: Big Mac, Cheeseburger, McCrispy, Spicy McCrispy
- 3 Fries & Sides: Fries, Poutine, Apple Pie
- 7 Drinks: Coca-Cola, Coke Zero, Fuze Iced Tea, Blueberry Sprite, 2 Smoothies
- 6 Sweets & Treats: 2 McFlurries, 3 Milkshakes, Ice Cream Cone

### Key Design Decisions

- **Burgers have `toppingsCustomizable: true`** — they reference `defaultToppings` and `defaultSauces` arrays (topping/sauce IDs). The AI agent can add/remove toppings per customer request.
- **Drinks, sides, sweets have `variants`** (size options with different prices) but no toppings.
- **No Sauces & Condiments category** — sauces are only burger customization options, not standalone products.
- **6 featured products**: Big Mac, Cheeseburger, McCrispy, Fries, Coca-Cola, McFlurry Oreo — shown on the order page by default.
- **`storeConfig`** (`lib/store-config.js`) — store name, slug, logo, description, currency (CAD), taxRate (0.13), and `brand` colors (`headerBg: '#DA291C'`, `headerText`, `headerSubtext`) used in the order page header.

## Cart System (`lib/cart-context.tsx` + `lib/cart-utils.ts`)

- **CartLineItem** fields: id, productId, productName, basePrice, variant, toppings[], sauces[], toppingsCost, quantity, lineTotal
- Explicit `variant`, `toppings[]`, `sauces[]` instead of generic `modifiers[]`
- Tax calculated at 13% (from storeConfig.taxRate)
- `cartToAgentString()` formats cart for voice agent context
- `menuToAgentString()` formats full menu for agent dynamic variables

## Voice Agent (`components/order/voice-agent.tsx`)

Uses `@elevenlabs/react` `useConversation` hook with WebRTC.

### Client Tools (defined in ElevenLabs dashboard, handled client-side)

1. **`display_products`** — highlights products on screen by name (fuzzy match)
2. **`cart_apply`** — add/update/remove cart items with `action`, `product_name`, `quantity`, `variant`, `toppings[]`, `sauces[]`, `line_item_id`
3. **`get_cart`** — returns formatted cart string
4. **`place_order`** — places order after confirmation, generates order ID, finalizes in Firestore

### Firebase Order Sync

- Each session gets a unique ID: `session-{timestamp}-{randomStr}`
- Cart changes call `upsertDraftOrder` on every update (draft status in Firestore)
- `place_order` tool calls `confirmOrder` to finalize the order
- Sessions clean up on disconnect

### Token Flow

1. Client calls `GET /api/elevenlabs/signed-url`
2. Server fetches conversation token from ElevenLabs API using `xi-api-key`
3. Client starts session with `conversationToken` + `dynamicVariables` (menu, restaurant_name)
4. Token cached for 14 minutes (expires at 15)

## Order Dashboard (`app/dashboard/orders/page.tsx`)

Real-time admin view of incoming orders via Firestore `onSnapshot`.

- **Status workflow**: draft → confirmed → preparing → ready → completed
- **Filter tabs**: Active / Completed
- **Actions**: advance status, delete order (with confirmation dialog)
- **Live indicators**: green pulsing dot for draft/new orders, time-ago timestamps
- Draft orders auto-created as customer builds cart via voice agent
- No auth — publicly accessible (hackathon scope)

## Order Page Layout (`app/order/page.tsx`)

- **Header**: store logo + name, branded red background from storeConfig.brand
- **Category pills**: horizontal scrollable navigation (Featured + categories)
- **Product grid**: shows featured by default, switches on category tap, highlights on voice `display_products`
- **Flying food animation**: item animates from product card to cart on add
- **Voice agent**: fixed at bottom with audio-reactive volume rings
- **Cart sidebar**: right side on desktop (w-80), bottom sheet on mobile
- **Order confirmation**: overlay with order number, dismiss button

## Conventions

- Use `@/` path alias for all imports
- Server Components by default; `'use client'` only when needed
- shadcn components in `components/ui/`, feature components in `components/{feature}/`
- All prices stored as numbers — format with `.toFixed(2)`
- Menu is static data imported directly (no API calls, no fetch)

## Environment Variables

```
ELEVENLABS_API_KEY=       # Server-only: ElevenLabs API key
ELEVENLABS_AGENT_ID=      # Server-only: ElevenLabs agent ID
```

Note: Firebase credentials are hardcoded in `lib/firebase.ts` (not env vars — hackathon shortcut).

## Commands

- `npm run dev` — Start dev server (turbopack)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
