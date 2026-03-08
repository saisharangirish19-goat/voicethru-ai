export const translations = {
  en: {
    available_toppings: 'Available Toppings',
    available_sauces: 'Available Sauces',
    available_sizes: 'Available Sizes',
    order_placed: 'Order Placed!',
    order_preparing: 'Your order is being prepared. Thank you!',
    done: 'Done',
    cart_empty: 'Your cart is empty',
    cart_empty_hint: 'Order using your voice',
    your_order: 'Your Order',
    subtotal: 'Subtotal',
    tax: 'Tax (13%)',
    total: 'Total',
    place_order: 'Place Order',
    view_cart: 'View Cart',
    tap_to_order: 'Tap to order',
    ai_speaking: 'AI Speaking',
    listening: 'Listening',
    free: 'Free',
  },
  fr: {
    available_toppings: 'Garnitures disponibles',
    available_sauces: 'Sauces disponibles',
    available_sizes: 'Tailles disponibles',
    order_placed: 'Commande passée !',
    order_preparing: 'Votre commande est en cours de préparation. Merci !',
    done: 'Terminé',
    cart_empty: 'Votre panier est vide',
    cart_empty_hint: 'Commandez avec votre voix',
    your_order: 'Votre commande',
    subtotal: 'Sous-total',
    tax: 'Taxe (13 %)',
    total: 'Total',
    place_order: 'Passer la commande',
    view_cart: 'Voir le panier',
    tap_to_order: 'Touchez pour commander',
    ai_speaking: "L'IA parle",
    listening: "À l'écoute",
    free: 'Gratuit',
  },
} as const;

export type Language = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

// Menu item translations (products, variants, toppings, sauces)
// Only entries that differ from English are needed — falls back to original name
const menuTranslations: Partial<Record<string, Partial<Record<Language, string>>>> = {
  // Products
  'Quarter Pounder with Cheese': { fr: 'Quart de livre au fromage' },
  'McDouble':                    { fr: 'McDouble' },
  'Filet-O-Fish':                { fr: 'Filet-O-Fish' },
  'Fries':                       { fr: 'Frites' },
  'Apple Pie':                  { fr: 'Tarte aux pommes' },
  'Spicy McCrispy':             { fr: 'McCrispy épicé' },
  'Coca-Cola Zero Sugar':       { fr: 'Coca-Cola Zéro sucre' },
  'Fuze Iced Tea':              { fr: 'Thé glacé Fuze' },
  'Blueberry Sprite':           { fr: 'Sprite bleuets' },
  'Pineapple Mango Smoothie':   { fr: 'Smoothie ananas mangue' },
  'Strawberry Banana Smoothie': { fr: 'Smoothie fraise banane' },
  'Chocolate Milkshake':        { fr: 'Lait frappé chocolat' },
  'Strawberry Milkshake':       { fr: 'Lait frappé fraise' },
  'Vanilla Milkshake':          { fr: 'Lait frappé vanille' },
  'Ice Cream Cone':             { fr: 'Cornet de crème glacée' },
  // Variants
  'Small':      { fr: 'Petit' },
  'Medium':     { fr: 'Moyen' },
  'Large':      { fr: 'Grand' },
  'Regular':    { fr: 'Régulier' },
  'Snack Size': { fr: 'Format collation' },
  // Toppings
  'Lettuce':        { fr: 'Laitue' },
  'Tomato':         { fr: 'Tomate' },
  'Onion':          { fr: 'Oignon' },
  'Cheddar Cheese': { fr: 'Fromage cheddar' },
  'White Cheese':   { fr: 'Fromage blanc' },
  'Pickles':        { fr: 'Cornichons' },
  // Sauces
  'Mustard':       { fr: 'Moutarde' },
  'Mayonnaise':    { fr: 'Mayonnaise' },
  'Big Mac Sauce': { fr: 'Sauce Big Mac' },
};

export function translateMenuItem(name: string, language: Language): string {
  if (language === 'en') return name;
  return menuTranslations[name]?.[language] ?? name;
}
