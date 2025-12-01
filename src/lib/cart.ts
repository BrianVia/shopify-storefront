import { atom, computed } from 'nanostores';
import type { Cart, CartLine } from '../types/shopify';

// Cart state
export const $cart = atom<Cart | null>(null);
export const $cartOpen = atom<boolean>(false);
export const $cartLoading = atom<boolean>(false);

// Computed values
export const $cartItems = computed($cart, (cart): CartLine[] => {
  if (!cart) return [];
  return cart.lines.edges.map((edge) => edge.node);
});

export const $cartTotal = computed($cart, (cart): number => {
  if (!cart) return 0;
  return parseFloat(cart.cost.totalAmount.amount);
});

export const $cartQuantity = computed($cart, (cart): number => {
  if (!cart) return 0;
  return cart.totalQuantity;
});

// Cart ID persistence
const CART_ID_KEY = 'moda_cart_id';

export function getStoredCartId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CART_ID_KEY);
}

export function setStoredCartId(cartId: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_ID_KEY, cartId);
}

export function clearStoredCartId(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CART_ID_KEY);
}

// Cart actions
export async function initializeCart(): Promise<void> {
  const { createCart, getCart } = await import('./shopify');
  
  const storedCartId = getStoredCartId();
  
  if (storedCartId) {
    try {
      const existingCart = await getCart(storedCartId);
      if (existingCart) {
        $cart.set(existingCart);
        return;
      }
    } catch (error) {
      console.warn('Could not retrieve stored cart, creating new one');
      clearStoredCartId();
    }
  }
  
  // Create new cart
  const newCart = await createCart();
  $cart.set(newCart);
  setStoredCartId(newCart.id);
}

export async function addItemToCart(variantId: string, quantity: number = 1): Promise<void> {
  const { addToCart, createCart } = await import('./shopify');
  
  $cartLoading.set(true);
  
  try {
    let cart = $cart.get();
    
    // Create cart if doesn't exist
    if (!cart) {
      cart = await createCart();
      setStoredCartId(cart.id);
    }
    
    const updatedCart = await addToCart(cart.id, variantId, quantity);
    $cart.set(updatedCart);
    $cartOpen.set(true);
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  } finally {
    $cartLoading.set(false);
  }
}

export async function updateItemQuantity(lineId: string, quantity: number): Promise<void> {
  const { updateCartLine, removeFromCart } = await import('./shopify');
  
  const cart = $cart.get();
  if (!cart) return;
  
  $cartLoading.set(true);
  
  try {
    let updatedCart: Cart;
    
    if (quantity <= 0) {
      updatedCart = await removeFromCart(cart.id, [lineId]);
    } else {
      updatedCart = await updateCartLine(cart.id, lineId, quantity);
    }
    
    $cart.set(updatedCart);
  } catch (error) {
    console.error('Error updating cart:', error);
    throw error;
  } finally {
    $cartLoading.set(false);
  }
}

export async function removeItem(lineId: string): Promise<void> {
  const { removeFromCart } = await import('./shopify');
  
  const cart = $cart.get();
  if (!cart) return;
  
  $cartLoading.set(true);
  
  try {
    const updatedCart = await removeFromCart(cart.id, [lineId]);
    $cart.set(updatedCart);
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  } finally {
    $cartLoading.set(false);
  }
}

export function openCart(): void {
  $cartOpen.set(true);
}

export function closeCart(): void {
  $cartOpen.set(false);
}

export function toggleCart(): void {
  $cartOpen.set(!$cartOpen.get());
}
