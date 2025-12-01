import { useStore } from '@nanostores/react';
import { X, Minus, Plus, ShoppingBag, Loader2 } from 'lucide-react';
import { 
  $cart, 
  $cartOpen, 
  $cartLoading, 
  $cartItems, 
  $cartTotal,
  closeCart, 
  updateItemQuantity, 
  removeItem 
} from '../lib/cart';
import { formatPrice } from '../lib/shopify';

export default function CartDrawer() {
  const cart = useStore($cart);
  const isOpen = useStore($cartOpen);
  const isLoading = useStore($cartLoading);
  const items = useStore($cartItems);
  const total = useStore($cartTotal);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="overlay animate-fade-in"
        onClick={closeCart}
      />
      
      {/* Drawer */}
      <div className="drawer animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand-200">
          <h2 className="font-display text-xl font-semibold">Your Cart</h2>
          <button 
            onClick={closeCart}
            className="btn-ghost"
            aria-label="Close cart"
          >
            <X className="w-5 h-5 text-sand-600" />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-6 text-center">
              <ShoppingBag className="w-12 h-12 text-sand-300 mb-4" />
              <p className="text-sand-600 mb-2">Your cart is empty</p>
              <p className="text-sm text-sand-500 mb-6">
                Add some beautiful pieces to get started
              </p>
              <button 
                onClick={closeCart}
                className="btn-secondary"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-sand-100">
              {items.map((item) => (
                <CartItem 
                  key={item.id} 
                  item={item} 
                  isLoading={isLoading}
                />
              ))}
            </ul>
          )}
        </div>
        
        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-sand-200 px-6 py-4 space-y-4 bg-sand-50">
            <div className="flex items-center justify-between">
              <span className="text-sand-600">Subtotal</span>
              <span className="font-semibold text-lg">
                {formatPrice(total, cart?.cost.totalAmount.currencyCode)}
              </span>
            </div>
            <p className="text-xs text-sand-500">
              Shipping and taxes calculated at checkout
            </p>
            <a 
              href={cart?.checkoutUrl}
              className="btn-primary w-full text-center block"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
              ) : (
                'Checkout'
              )}
            </a>
            <button 
              onClick={closeCart}
              className="btn-secondary w-full"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}

interface CartItemProps {
  item: {
    id: string;
    quantity: number;
    merchandise: {
      id: string;
      title: string;
      product: {
        id: string;
        handle: string;
        title: string;
        featuredImage: {
          url: string;
          altText: string | null;
        } | null;
      };
      price: {
        amount: string;
        currencyCode: string;
      };
      selectedOptions: {
        name: string;
        value: string;
      }[];
    };
    cost: {
      totalAmount: {
        amount: string;
        currencyCode: string;
      };
    };
  };
  isLoading: boolean;
}

function CartItem({ item, isLoading }: CartItemProps) {
  const { merchandise, quantity, cost } = item;
  const variantTitle = merchandise.selectedOptions
    .filter(opt => opt.value !== 'Default Title')
    .map(opt => opt.value)
    .join(' / ');

  return (
    <li className="px-6 py-4">
      <div className="flex gap-4">
        {/* Image */}
        <a 
          href={`/products/${merchandise.product.handle}`}
          className="w-20 h-20 bg-sand-100 rounded-lg overflow-hidden flex-shrink-0"
        >
          {merchandise.product.featuredImage ? (
            <img 
              src={merchandise.product.featuredImage.url}
              alt={merchandise.product.featuredImage.altText || merchandise.product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-sand-300" />
            </div>
          )}
        </a>
        
        {/* Details */}
        <div className="flex-1 min-w-0">
          <a 
            href={`/products/${merchandise.product.handle}`}
            className="font-medium text-sand-900 hover:text-sand-700 line-clamp-1"
          >
            {merchandise.product.title}
          </a>
          {variantTitle && (
            <p className="text-sm text-sand-500 mt-0.5">{variantTitle}</p>
          )}
          <p className="text-sm font-medium mt-1">
            {formatPrice(merchandise.price.amount, merchandise.price.currencyCode)}
          </p>
          
          {/* Quantity controls */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center border border-sand-200 rounded-lg">
              <button
                onClick={() => updateItemQuantity(item.id, quantity - 1)}
                disabled={isLoading}
                className="p-1.5 hover:bg-sand-50 transition-colors disabled:opacity-50"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3 h-3 text-sand-600" />
              </button>
              <span className="w-8 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => updateItemQuantity(item.id, quantity + 1)}
                disabled={isLoading}
                className="p-1.5 hover:bg-sand-50 transition-colors disabled:opacity-50"
                aria-label="Increase quantity"
              >
                <Plus className="w-3 h-3 text-sand-600" />
              </button>
            </div>
            <button
              onClick={() => removeItem(item.id)}
              disabled={isLoading}
              className="text-xs text-sand-500 hover:text-sand-900 underline underline-offset-2 disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        </div>
        
        {/* Line total */}
        <div className="text-right">
          <p className="font-medium">
            {formatPrice(cost.totalAmount.amount, cost.totalAmount.currencyCode)}
          </p>
        </div>
      </div>
    </li>
  );
}
