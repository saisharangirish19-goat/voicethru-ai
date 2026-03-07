'use client';

import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';

export interface CartLineItem {
  id: string;
  productId: string;
  productName: string;
  basePrice: number;
  variant: string | null;
  toppings: string[];
  sauces: string[];
  toppingsCost: number;
  quantity: number;
  lineTotal: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: CartLineItem }
  | { type: 'UPDATE_ITEM'; payload: { id: string; quantity: number } }
  | { type: 'UPDATE_ITEM_DETAILS'; payload: { id: string; toppings: string[]; sauces: string[]; toppingsCost: number } }
  | { type: 'REMOVE_ITEM'; payload: { id: string } }
  | { type: 'CLEAR_CART' };

interface CartContextValue {
  items: CartLineItem[];
  addItem: (item: Omit<CartLineItem, 'id' | 'lineTotal'>) => void;
  updateItemQuantity: (id: string, quantity: number) => void;
  updateItemDetails: (id: string, toppings: string[], sauces: string[], toppingsCost: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function calcLineTotal(item: Pick<CartLineItem, 'basePrice' | 'toppingsCost' | 'quantity'>) {
  return Math.round((item.basePrice + item.toppingsCost) * item.quantity * 100) / 100;
}

function cartReducer(state: CartLineItem[], action: CartAction): CartLineItem[] {
  switch (action.type) {
    case 'ADD_ITEM':
      return [...state, action.payload];
    case 'UPDATE_ITEM':
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity, lineTotal: calcLineTotal({ ...item, quantity: action.payload.quantity }) }
          : item
      );
    case 'UPDATE_ITEM_DETAILS':
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              toppings: action.payload.toppings,
              sauces: action.payload.sauces,
              toppingsCost: action.payload.toppingsCost,
              lineTotal: calcLineTotal({ ...item, toppingsCost: action.payload.toppingsCost }),
            }
          : item
      );
    case 'REMOVE_ITEM':
      return state.filter((item) => item.id !== action.payload.id);
    case 'CLEAR_CART':
      return [];
    default:
      return state;
  }
}

let nextId = 1;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);

  const addItem = useCallback((item: Omit<CartLineItem, 'id' | 'lineTotal'>) => {
    const id = `cart-${nextId++}-${Date.now()}`;
    const lineTotal = calcLineTotal(item);
    dispatch({ type: 'ADD_ITEM', payload: { ...item, id, lineTotal } });
  }, []);

  const updateItemQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      dispatch({ type: 'REMOVE_ITEM', payload: { id } });
    } else {
      dispatch({ type: 'UPDATE_ITEM', payload: { id, quantity } });
    }
  }, []);

  const updateItemDetails = useCallback((id: string, toppings: string[], sauces: string[], toppingsCost: number) => {
    dispatch({ type: 'UPDATE_ITEM_DETAILS', payload: { id, toppings, sauces, toppingsCost } });
  }, []);

  const removeItem = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { id } });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  return (
    <CartContext.Provider value={{ items, addItem, updateItemQuantity, updateItemDetails, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
