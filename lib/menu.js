// McDonald's Menu Data
// Categories, products, toppings, and variants

export const categories = [
  { id: "burgers", name: "Burgers", image: "/menu/burgers/big-mac.jpg", sortOrder: 1 },
  { id: "fries-sides", name: "Fries & Sides", image: "/menu/fries-sides/fries.jpg", sortOrder: 2 },
  { id: "drinks", name: "Drinks", image: "/menu/drinks/cocacola.avif", sortOrder: 3 },
  { id: "sweets-treats", name: "Sweets & Treats", image: "/menu/sweets-treats/mcflurry-oreo.jpg", sortOrder: 4 },
];

export const toppings = [
  {
    id: "topping-lettuce",
    name: "Lettuce",
    price: 0.0,
    image: "/menu/toppings/OIP.jpg",
  },
  {
    id: "topping-tomato",
    name: "Tomato",
    price: 0.3,
    image: "/menu/toppings/tomatoes.jpg",
  },
  {
    id: "topping-onion",
    name: "Onion",
    price: 0.0,
    image: "/menu/toppings/onion.jpg",
  },
  {
    id: "topping-cheddar-cheese",
    name: "Cheddar Cheese",
    price: 0.5,
    image: "/menu/toppings/cheddar-cheese-slice.jpg",
  },
  {
    id: "topping-white-cheese",
    name: "White Cheese",
    price: 0.5,
    image: "/menu/toppings/white-cheese-slice.webp",
  },
  {
    id: "topping-pickles",
    name: "Pickles",
    price: 0.0,
    image: "/menu/toppings/pickle.jpg",
  },
];

export const sauces = [
  {
    id: "sauce-ketchup",
    name: "Ketchup",
    price: 0.0,
    image: "/menu/sauces-and-condiments/ketchup-mcd.jpg",
  },
  {
    id: "sauce-mustard",
    name: "Mustard",
    price: 0.0,
    image: "/menu/sauces-and-condiments/mustard-mcdonald.jpg",
  },
  {
    id: "sauce-mayo",
    name: "Mayonnaise",
    price: 0.0,
    image: "/menu/sauces-and-condiments/mayonaise-mcd.jpg",
  },
  {
    id: "sauce-big-mac-sauce",
    name: "Big Mac Sauce",
    price: 0.0,
    image: "/menu/sauces-and-condiments/big-mac-sauce.avif",
  },
];

export const products = [
  // ─── Burgers ──────────────────────────────────────────────────
  {
    id: "big-mac",
    categoryId: "burgers",
    name: "Big Mac",
    description:
      "Two 100% Canadian beef patties, special sauce, crisp lettuce, processed cheddar cheese, pickles, onions on a toasted sesame seed bun.",
    basePrice: 7.49,
    image: "/menu/burgers/big-mac.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: [
      "topping-lettuce",
      "topping-onion",
      "topping-cheddar-cheese",
      "topping-pickles",
    ],
    defaultSauces: ["sauce-big-mac-sauce"],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "cheese-burger",
    categoryId: "burgers",
    name: "Cheeseburger",
    description:
      "100% Canadian beef patty with processed cheddar cheese, tangy pickles, onions, ketchup, and mustard on a toasted sesame seed bun.",
    basePrice: 3.49,
    image: "/menu/burgers/cheese-burger.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: [
      "topping-onion",
      "topping-cheddar-cheese",
      "topping-pickles",
    ],
    defaultSauces: ["sauce-ketchup", "sauce-mustard"],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "mc-crispy",
    categoryId: "burgers",
    name: "McCrispy",
    description:
      "Crispy, juicy, tender chicken breast fillet on a toasted potato roll with crinkle cut pickles and butter.",
    basePrice: 7.99,
    image: "/menu/burgers/mc-crispy.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: ["topping-pickles"],
    defaultSauces: [],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "spicy-mc-crispy",
    categoryId: "burgers",
    name: "Spicy McCrispy",
    description:
      "Crispy, juicy, tender and spicy chicken breast fillet with a spicy pepper sauce on a toasted potato roll.",
    basePrice: 8.49,
    image: "/menu/burgers/spicy-mc-crispy.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: ["topping-lettuce"],
    defaultSauces: [],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "quarter-pounder",
    categoryId: "burgers",
    name: "Quarter Pounder with Cheese",
    description:
      "A thick, juicy 100% Canadian beef patty with two slices of melted cheddar cheese, onions, pickles, mustard and ketchup on a toasted sesame seed bun.",
    basePrice: 8.99,
    image: "/menu/burgers/quarter-pounder.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [
      "topping-onion",
      "topping-cheddar-cheese",
      "topping-pickles",
    ],
    defaultSauces: ["sauce-ketchup", "sauce-mustard"],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "mc-double",
    categoryId: "burgers",
    name: "McDouble",
    description:
      "Two 100% Canadian beef patties with a slice of cheddar cheese, pickles, onions, ketchup and mustard on a toasted bun.",
    basePrice: 4.29,
    image: "/menu/burgers/mcdouble.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [
      "topping-onion",
      "topping-cheddar-cheese",
      "topping-pickles",
    ],
    defaultSauces: ["sauce-ketchup", "sauce-mustard"],
    toppingsCustomizable: true,
    variants: null,
  },
  {
    id: "filet-o-fish",
    categoryId: "burgers",
    name: "Filet-O-Fish",
    description:
      "A steamed bun with a crispy fish fillet, half a slice of cheddar cheese and creamy tartar sauce.",
    basePrice: 5.99,
    image: "/menu/burgers/filet-o-fish.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: ["topping-cheddar-cheese"],
    defaultSauces: ["sauce-mayo"],
    toppingsCustomizable: true,
    variants: null,
  },

  // ─── Fries & Sides ──────────────────────────────────────────
  {
    id: "fries",
    categoryId: "fries-sides",
    name: "Fries",
    description: "Golden, crispy, and made with quality potatoes.",
    basePrice: 3.29,
    image: "/menu/fries-sides/fries.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "fries-small", name: "Small", price: 2.49 },
      { id: "fries-medium", name: "Medium", price: 3.29 },
      { id: "fries-large", name: "Large", price: 3.99 },
    ],
  },
  {
    id: "poutine",
    categoryId: "fries-sides",
    name: "Poutine",
    description:
      "Our famous fries topped with gravy and real cheese curds.",
    basePrice: 5.99,
    image: "/menu/fries-sides/poutine.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "poutine-regular", name: "Regular", price: 5.99 },
      { id: "poutine-large", name: "Large", price: 7.49 },
    ],
  },
  {
    id: "apple-pie",
    categoryId: "fries-sides",
    name: "Apple Pie",
    description:
      "A delicious hot pie filled with 100% Canadian apples in a flaky, crispy crust.",
    basePrice: 1.89,
    image: "/menu/fries-sides/apple_pie.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: null,
  },

  // ─── Drinks ──────────────────────────────────────────────────
  {
    id: "coca-cola",
    categoryId: "drinks",
    name: "Coca-Cola",
    description: "Ice-cold Coca-Cola, perfectly refreshing.",
    basePrice: 1.99,
    image: "/menu/drinks/cocacola.avif",
    isActive: true,
    isFeatured: true,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "coca-cola-small", name: "Small", price: 1.49 },
      { id: "coca-cola-medium", name: "Medium", price: 1.99 },
      { id: "coca-cola-large", name: "Large", price: 2.49 },
    ],
  },
  {
    id: "coca-cola-zero",
    categoryId: "drinks",
    name: "Coca-Cola Zero Sugar",
    description: "Great Coca-Cola taste with zero sugar.",
    basePrice: 1.99,
    image: "/menu/drinks/cocacola_zero.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "coke-zero-small", name: "Small", price: 1.49 },
      { id: "coke-zero-medium", name: "Medium", price: 1.99 },
      { id: "coke-zero-large", name: "Large", price: 2.49 },
    ],
  },
  {
    id: "fuze-iced-tea",
    categoryId: "drinks",
    name: "Fuze Iced Tea",
    description: "Refreshing brewed iced tea with a hint of lemon.",
    basePrice: 1.99,
    image: "/menu/drinks/fuze-iced-tea.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "fuze-small", name: "Small", price: 1.49 },
      { id: "fuze-medium", name: "Medium", price: 1.99 },
      { id: "fuze-large", name: "Large", price: 2.49 },
    ],
  },
  {
    id: "pineapple-mango-smoothie",
    categoryId: "drinks",
    name: "Pineapple Mango Smoothie",
    description:
      "A tropical blend of pineapple and mango with low-fat yogurt.",
    basePrice: 4.49,
    image: "/menu/drinks/pinapple-mango.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "pm-smoothie-small", name: "Small", price: 3.49 },
      { id: "pm-smoothie-medium", name: "Medium", price: 4.49 },
      { id: "pm-smoothie-large", name: "Large", price: 5.49 },
    ],
  },
  {
    id: "blueberry-sprite",
    categoryId: "drinks",
    name: "Blueberry Sprite",
    description: "Sprite with a burst of blueberry flavour.",
    basePrice: 1.99,
    image: "/menu/drinks/blueberry-sprite.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "blueberry-sprite-small", name: "Small", price: 1.49 },
      { id: "blueberry-sprite-medium", name: "Medium", price: 1.99 },
      { id: "blueberry-sprite-large", name: "Large", price: 2.49 },
    ],
  },
  {
    id: "strawberry-banana-smoothie",
    categoryId: "drinks",
    name: "Strawberry Banana Smoothie",
    description:
      "A creamy blend of strawberries and bananas with low-fat yogurt.",
    basePrice: 4.49,
    image: "/menu/drinks/strawberry-banana-smoothie.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "sb-smoothie-small", name: "Small", price: 3.49 },
      { id: "sb-smoothie-medium", name: "Medium", price: 4.49 },
      { id: "sb-smoothie-large", name: "Large", price: 5.49 },
    ],
  },

  // ─── Sweets & Treats ──────────────────────────────────────────
  {
    id: "mcflurry-oreo",
    categoryId: "sweets-treats",
    name: "McFlurry Oreo",
    description:
      "Creamy vanilla soft serve with Oreo cookie pieces mixed in.",
    basePrice: 4.99,
    image: "/menu/sweets-treats/mcflurry-oreo.jpg",
    isActive: true,
    isFeatured: true,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "mcflurry-oreo-regular", name: "Regular", price: 4.99 },
      { id: "mcflurry-oreo-snack", name: "Snack Size", price: 3.49 },
    ],
  },
  {
    id: "mcflurry-smarties",
    categoryId: "sweets-treats",
    name: "McFlurry Smarties",
    description:
      "Creamy vanilla soft serve with colourful Smarties candy pieces.",
    basePrice: 4.99,
    image: "/menu/sweets-treats/mcflurry-smarties.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "mcflurry-smarties-regular", name: "Regular", price: 4.99 },
      { id: "mcflurry-smarties-snack", name: "Snack Size", price: 3.49 },
    ],
  },
  {
    id: "chocolate-milkshake",
    categoryId: "sweets-treats",
    name: "Chocolate Milkshake",
    description: "Thick, creamy chocolate milkshake made with vanilla soft serve.",
    basePrice: 4.49,
    image: "/menu/sweets-treats/chocolate-milkshake.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "choc-shake-small", name: "Small", price: 3.49 },
      { id: "choc-shake-medium", name: "Medium", price: 4.49 },
      { id: "choc-shake-large", name: "Large", price: 5.49 },
    ],
  },
  {
    id: "strawberry-milkshake",
    categoryId: "sweets-treats",
    name: "Strawberry Milkshake",
    description: "Thick, creamy strawberry milkshake made with vanilla soft serve.",
    basePrice: 4.49,
    image: "/menu/sweets-treats/strawberry-milkshake.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "straw-shake-small", name: "Small", price: 3.49 },
      { id: "straw-shake-medium", name: "Medium", price: 4.49 },
      { id: "straw-shake-large", name: "Large", price: 5.49 },
    ],
  },
  {
    id: "vanilla-milkshake",
    categoryId: "sweets-treats",
    name: "Vanilla Milkshake",
    description: "Thick, creamy vanilla milkshake made with vanilla soft serve.",
    basePrice: 4.49,
    image: "/menu/sweets-treats/vanilla-milkshake.jpg",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: [
      { id: "van-shake-small", name: "Small", price: 3.49 },
      { id: "van-shake-medium", name: "Medium", price: 4.49 },
      { id: "van-shake-large", name: "Large", price: 5.49 },
    ],
  },
  {
    id: "ice-cream-cone",
    categoryId: "sweets-treats",
    name: "Ice Cream Cone",
    description: "Vanilla soft serve in a crispy cone.",
    basePrice: 1.99,
    image: "/menu/sweets-treats/icecreamcone-mcd.avif",
    isActive: true,
    isFeatured: false,
    defaultToppings: [],
    defaultSauces: [],
    toppingsCustomizable: false,
    variants: null,
  },

];

// Helper: get products by category
export function getProductsByCategory(categoryId) {
  return products.filter((p) => p.categoryId === categoryId && p.isActive);
}

// Helper: get a product by id
export function getProductById(productId) {
  return products.find((p) => p.id === productId) ?? null;
}

// Helper: get topping details by id
export function getToppingById(toppingId) {
  return toppings.find((t) => t.id === toppingId) ?? null;
}

// Helper: get sauce details by id
export function getSauceById(sauceId) {
  return sauces.find((s) => s.id === sauceId) ?? null;
}

// Helper: resolve default toppings for a product into full topping objects
export function getDefaultToppings(productId) {
  const product = getProductById(productId);
  if (!product) return [];
  return product.defaultToppings
    .map((id) => getToppingById(id))
    .filter(Boolean);
}

// Helper: resolve default sauces for a product into full sauce objects
export function getDefaultSauces(productId) {
  const product = getProductById(productId);
  if (!product) return [];
  return product.defaultSauces.map((id) => getSauceById(id)).filter(Boolean);
}

// Helper: build full menu grouped by category
export function getMenu() {
  return categories.map((cat) => ({
    ...cat,
    products: getProductsByCategory(cat.id),
  }));
}
