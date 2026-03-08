# VoiceThru AI — Hackathon Project (Hack Canada)

AI-powered drive-thru voice ordering demo for McDonald's. Uses ElevenLabs realtime agents SDK for voice interaction. Menu is a static JS file. Orders are persisted to Firebase Firestore and visible in a real-time admin dashboard. Built for hackathon — prioritize speed, working demo, and wow factor over production polish.

## Tech Stack

- **Framework**: Next.js 16.1.6 (App Router) + React 19.2.4 + TypeScript 5.9.3
- **Styling**: Tailwind CSS v4 + shadcn/ui (radix-lyra style, neutral base)
- **Voice**: ElevenLabs Realtime Agents SDK (`@elevenlabs/react` v0.14.1) via WebRTC
- **Database**: Firebase 12.10.0 (Firestore) — orders only; menu is still static
- **Auth**: `@auth0/nextjs-auth0` — protects `/dashboard` routes
- **Icons**: lucide-react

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
  api/
    auth/[auth0]/
      route.ts                — Auth0 callback handler
    elevenlabs/
      signed-url/
        route.ts              — GET: fetches WebRTC conversation token from ElevenLabs API

middleware.ts                 — Protects /dashboard routes with Auth0

components/
  theme-provider.tsx          — next-themes provider
  ui/                         — shadcn primitives (button, badge, card, tabs, sheet, separator, dialog)
  order/
    voice-agent.tsx           — ElevenLabs SDK integration, mic button with audio-reactive rings, 6 client tools, Firebase order sync
    product-card.tsx          — Product card with image, name, price, highlight effect
    cart-panel.tsx            — Cart with line items, quantity controls, subtotal/tax/total
    mobile-cart-sheet.tsx     — Bottom sheet cart for mobile
    flying-food.tsx           — Animated item flying from product card to cart (Web Animations API)
  dashboard/
    sidebar-nav.tsx           — Desktop sidebar navigation with logout
    mobile-nav.tsx            — Mobile top bar + bottom tab navigation

lib/
  menu.js                     — All menu data + helper functions (single source of truth)
  store-config.js             — Store identity (name, slug, logo, currency, taxRate, brand colors)
  cart-context.tsx            — CartProvider + useCart hook (React Context + useReducer)
  cart-utils.ts               — calculateTotals, cartToAgentString (includes line_item_id), menuToAgentString, findProduct, resolveToppingsCost, resolveVariantPrice
  utils.ts                    — cn() helper
  firebase.ts                 — Firebase app initialization (credentials hardcoded, not env vars)
  orders-db.ts                — Firestore order CRUD: upsertDraftOrder, confirmOrder, deleteOrder
  i18n.ts                     — EN/FR translations + menuTranslations + translateMenuItem()
  language-context.tsx        — LanguageProvider + useLanguage() hook

agents/
  instruction.md              — Agent system prompt (copy to ElevenLabs dashboard)
  tools.json                  — Client tool definitions (copy to ElevenLabs dashboard)
  README.md                   — Tool JSON structure guide and setup docs
```

## Menu Data (`lib/menu.js`)

Single JS file exporting all menu data. No database.

### Exports

- `categories` — 4 categories: Burgers, Fries & Sides, Drinks, Sweets & Treats
- `products` — 21 products with: id, categoryId, name, description, basePrice, image, isActive, isFeatured, defaultToppings, defaultSauces, toppingsCustomizable, variants
- `toppings` — 6 burger toppings (Lettuce, Tomato, Onion, Cheddar Cheese, White Cheese, Pickles)
- `sauces` — 4 burger sauces (Ketchup, Mustard, Mayonnaise, Big Mac Sauce)

### Product Breakdown (21 total)

- 7 Burgers: Big Mac, Cheeseburger, McCrispy, Spicy McCrispy, Quarter Pounder with Cheese, McDouble, Filet-O-Fish
- 3 Fries & Sides: Fries, Poutine, Apple Pie
- 6 Drinks: Coca-Cola, Coke Zero, Fuze Iced Tea, Blueberry Sprite, 2 Smoothies
- 6 Sweets & Treats: 2 McFlurries, 3 Milkshakes, Ice Cream Cone

### Key Design Decisions

- **Burgers have `toppingsCustomizable: true`** — they reference `defaultToppings` and `defaultSauces` arrays (topping/sauce IDs). The AI agent can add/remove toppings per customer request.
- **Drinks, sides, sweets have `variants`** (size options with different prices) but no toppings.
- **No Sauces & Condiments category** — sauces are only burger customization options, not standalone products.
- **6 featured products**: Big Mac, Cheeseburger, McCrispy, Fries, Coca-Cola, McFlurry Oreo — shown on the order page by default.
- **`storeConfig`** (`lib/store-config.js`) — store name, slug, logo, description, currency (CAD), taxRate (0.13), and `brand` colors (`headerBg: '#DA291C'`, `headerText`, `headerSubtext`) used in the order page header.

## Cart System (`lib/cart-context.tsx` + `lib/cart-utils.ts`)

- **CartLineItem** fields: id, productId, productName, basePrice, variant, toppings[], sauces[], toppingsCost, quantity, lineTotal
- Tax calculated at 13% (from storeConfig.taxRate)
- `cartToAgentString()` includes `[line_item_id: ...]` on each line so agent can update/remove correctly
- `menuToAgentString()` pre-computed at module level in `voice-agent.tsx` (static data, never changes)

## Voice Agent (`components/order/voice-agent.tsx`)

Uses `@elevenlabs/react` `useConversation` hook with WebRTC.

### Client Tools (defined in ElevenLabs dashboard, handled client-side)

1. **`display_products`** — highlights products on screen by ID. When exactly 1 product with variants is highlighted, sizes auto-display below (no extra tool call needed)
2. **`show_customizations`** — shows toppings or sauces grid. Types: `toppings`, `sauces` only (sizes are automatic)
3. **`cart_apply`** — add/update/remove cart items. Always call `get_cart` before update/remove to get real `line_item_id`
4. **`get_cart`** — returns formatted cart string with real line_item_ids in brackets
5. **`place_order`** — places order after confirmation, generates 4-digit order ID, finalizes in Firestore
6. **`switch_language`** — switches UI language (`en` | `fr`). Agent calls when it detects customer speaking French

### Key Behaviors

- Order IDs are 4-digit random numbers (1000–9999)
- Bulk order limit: max 10 of any single item, max 20 total (enforced via agent prompt)
- Firebase cart sync is debounced — agent fires `upsertDraftOrder` 800ms after last cart change
- `menuToAgentString()` pre-computed once at module load, reused across sessions

### Token Flow

1. Client calls `GET /api/elevenlabs/signed-url`
2. Server fetches conversation token from ElevenLabs API using `xi-api-key`
3. Client starts session with `conversationToken` + `dynamicVariables` (menu, restaurant_name)
4. Token cached for 14 minutes (expires at 15)

## Multi-Language (`lib/i18n.ts` + `lib/language-context.tsx`)

- Default language: English. Switches to French when agent detects French speech
- `LanguageProvider` wraps the order page. `useLanguage()` hook used in all order components
- `translateMenuItem(name, language)` translates product names, variant names, toppings, sauces
- EN/FR toggle button in order page header for manual testing
- Only the order page is translated — dashboard remains English

## Order Dashboard (`app/dashboard/orders/page.tsx`)

Real-time admin view of incoming orders via Firestore `onSnapshot`.

- **Status workflow**: draft → confirmed → preparing → ready → completed
- **Filter tabs**: Active / Completed
- **Actions**: advance status, delete order (with confirmation dialog)
- **Live indicators**: green pulsing dot for draft/new orders, time-ago timestamps
- Protected by Auth0 — must be logged in to access

## Order Page Layout (`app/order/page.tsx`)

- **Header**: store logo + name, branded red background, EN/FR language toggle (top right)
- **Product grid**: shows featured by default, highlights single product with red lift effect on voice focus
- **Auto-sizes**: when a single product with variants is highlighted, sizes auto-display below
- **Flying food animation**: item animates from product card to cart on add
- **Voice agent**: fixed at bottom with audio-reactive volume rings
- **Cart sidebar**: right side on desktop (w-80), bottom sheet on mobile
- **Order confirmation**: overlay with 4-digit order number + confetti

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
AUTH0_SECRET=             # 64-char random string (openssl rand -hex 32)
AUTH0_BASE_URL=           # e.g. http://localhost:3000
AUTH0_ISSUER_BASE_URL=    # e.g. https://YOUR_DOMAIN.auth0.com
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
```

Note: Firebase credentials are hardcoded in `lib/firebase.ts` (not env vars — hackathon shortcut).

## Commands

- `npm run dev` — Start dev server (turbopack)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
