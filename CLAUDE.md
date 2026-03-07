# VoiceThru AI — Hackathon Project (Hack Canada)

AI-powered drive-thru voice ordering demo for McDonald's. Uses ElevenLabs realtime agents SDK for voice interaction. No admin CRUD — menu is a static JS file. Built for hackathon — prioritize speed, working demo, and wow factor over production polish.

## Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui (radix-lyra style, neutral base)
- **Voice**: ElevenLabs Realtime Agents SDK (`@elevenlabs/react`) via WebRTC
- **Icons**: lucide-react
- **No database** — menu data lives in `lib/menu.js`
- **No auth** — no Supabase, no login

## Architecture

```
app/
  layout.tsx            — Root layout (ThemeProvider, Inter + Geist Mono fonts)
  page.tsx              — Hero landing page (links to /dashboard and /order)
  globals.css           — Tailwind v4 + shadcn theme vars (oklch) + .no-scrollbar utility
  dashboard/
    page.tsx            — Read-only menu dashboard (tabbed by category, toppings, sauces)
  order/
    page.tsx            — Customer ordering page (products, voice agent, cart)
  api/
    elevenlabs/
      signed-url/
        route.ts        — GET: fetches WebRTC conversation token from ElevenLabs API

components/
  theme-provider.tsx    — next-themes provider
  ui/                   — shadcn primitives (button, badge, card, tabs, sheet, separator)
  order/
    voice-agent.tsx     — ElevenLabs SDK integration, mic button with audio-reactive rings, 4 client tools
    product-card.tsx    — Product card with image, name, price, highlight ring
    cart-panel.tsx      — Cart with line items, quantity controls, subtotal/tax/total
    mobile-cart-sheet.tsx — Bottom sheet cart for mobile

lib/
  menu.js              — All menu data + helper functions (single source of truth)
  store-config.js      — Store identity (name, slug, logo, currency, taxRate)
  cart-context.tsx      — CartProvider + useCart hook (React Context + useReducer)
  cart-utils.ts         — calculateTotals, cartToAgentString, menuToAgentString, findProduct, resolveToppingsCost, resolveVariantPrice
  utils.ts             — cn() helper

agents/
  instruction.md       — Agent system prompt (copy to ElevenLabs dashboard)
  tools.json           — Client tool definitions (copy to ElevenLabs dashboard)
  README.md            — Tool JSON structure guide and setup docs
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
- **`storeConfig`** (`lib/store-config.js`) — store name, slug, logo, description, currency (CAD), taxRate (0.13). Used across dashboard and order pages.

## Cart System (`lib/cart-context.tsx` + `lib/cart-utils.ts`)

- **CartLineItem** fields: id, productId, productName, basePrice, variant, toppings[], sauces[], toppingsCost, quantity, lineTotal
- Different from DriveThruAI: explicit `variant`, `toppings[]`, `sauces[]` instead of generic `modifiers[]`
- Tax calculated at 13% (from storeConfig.taxRate)
- `cartToAgentString()` formats cart for voice agent context
- `menuToAgentString()` formats full menu for agent dynamic variables

## Voice Agent (`components/order/voice-agent.tsx`)

Uses `@elevenlabs/react` `useConversation` hook with WebRTC.

### Client Tools (defined in ElevenLabs dashboard, handled client-side)

1. **`display_products`** — highlights products on screen by name (fuzzy match)
2. **`cart_apply`** — add/update/remove cart items with `action`, `product_name`, `quantity`, `variant`, `toppings[]`, `sauces[]`, `line_item_id`
3. **`get_cart`** — returns formatted cart string
4. **`place_order`** — places order after confirmation, generates order ID

### Token Flow

1. Client calls `GET /api/elevenlabs/signed-url`
2. Server fetches conversation token from ElevenLabs API using `xi-api-key`
3. Client starts session with `conversationToken` + `dynamicVariables` (menu, restaurant_name)
4. Token cached for 14 minutes (expires at 15)

## Order Page Layout (`app/order/page.tsx`)

- **Header**: store logo + name from storeConfig
- **Category pills**: horizontal scrollable navigation (Featured + categories)
- **Product grid**: shows featured by default, switches on category tap, highlights on voice display_products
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

## Commands

- `npm run dev` — Start dev server (turbopack)
- `npm run build` — Production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
