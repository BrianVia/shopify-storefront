import { useState, useMemo } from 'react';
import { useStore } from '@nanostores/react';
import { 
  Heart, 
  Share2, 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  Truck, 
  RotateCcw, 
  Shield, 
  Headphones, 
  Minus, 
  Plus,
  Loader2,
  Check
} from 'lucide-react';
import type { SimpleProduct } from '../types/shopify';
import { formatPrice } from '../lib/shopify';
import { addItemToCart, $cartLoading } from '../lib/cart';

interface Props {
  product: SimpleProduct;
}

export default function ProductPage({ product }: Props) {
  const isCartLoading = useStore($cartLoading);
  
  // Initialize selected options from first variant
  const initialOptions = useMemo(() => {
    const first = product.variants[0];
    return first?.options || {};
  }, [product.variants]);
  
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(initialOptions);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  // Find matching variant based on selected options
  const selectedVariant = useMemo(() => {
    return product.variants.find((variant) => {
      return Object.entries(selectedOptions).every(
        ([key, value]) => variant.options[key] === value
      );
    });
  }, [product.variants, selectedOptions]);

  const price = selectedVariant?.price || product.price;
  const isAvailable = selectedVariant?.available ?? product.availableForSale;
  
  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - price) / product.compareAtPrice) * 100)
    : null;

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [optionName]: value }));
  };

  const handleAddToCart = async () => {
    if (!selectedVariant || !isAvailable) return;
    
    setIsAdding(true);
    try {
      await addItemToCart(selectedVariant.id, quantity);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  // Filter out "Title" option if it only has "Default Title"
  const displayOptions = product.options.filter(
    (opt) => !(opt.name === 'Title' && opt.values.length === 1 && opt.values[0] === 'Default Title')
  );

  return (
    <div className="grid lg:grid-cols-2 gap-12">
      {/* Image Gallery */}
      <div className="flex gap-4">
        {/* Thumbnails */}
        {product.images.length > 1 && (
          <div className="hidden sm:flex flex-col gap-3">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                  currentImageIndex === idx 
                    ? 'border-sand-900' 
                    : 'border-transparent hover:border-sand-300'
                }`}
              >
                <img 
                  src={img} 
                  alt="" 
                  className="w-full h-full object-cover" 
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Image */}
        <div className="flex-1 relative aspect-square bg-sand-100 rounded-2xl overflow-hidden group">
          {product.images[currentImageIndex] ? (
            <img
              src={product.images[currentImageIndex]}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-sand-400">No image</span>
            </div>
          )}
          
          {product.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          
          {/* Discount badge */}
          {discount && (
            <div className="absolute top-4 left-4">
              <span className="badge badge-sale">{discount}% OFF</span>
            </div>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-col">
        {/* Title & Actions */}
        <div className="flex items-start justify-between mb-4">
          <h1 className="font-display text-3xl font-semibold text-sand-900 leading-tight text-balance">
            {product.title}
          </h1>
          <div className="flex gap-2 flex-shrink-0 ml-4">
            <button className="btn-ghost" aria-label="Add to wishlist">
              <Heart className="w-5 h-5 text-sand-400" />
            </button>
            <button className="btn-ghost" aria-label="Share">
              <Share2 className="w-5 h-5 text-sand-400" />
            </button>
          </div>
        </div>

        {/* Vendor */}
        {product.vendor && (
          <p className="text-sm text-sand-500 uppercase tracking-wide mb-2">
            {product.vendor}
          </p>
        )}

        {/* Rating placeholder */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < 4 ? 'fill-amber-400 text-amber-400' : 'fill-sand-200 text-sand-200'
                }`}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-sand-900">4.8</span>
          <span className="text-sm text-sand-500">(124 reviews)</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl font-semibold text-sand-900">
            {formatPrice(price, product.currencyCode)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > price && (
            <>
              <span className="text-lg text-sand-400 line-through">
                {formatPrice(product.compareAtPrice, product.currencyCode)}
              </span>
              <span className="badge badge-sale">{discount}% OFF</span>
            </>
          )}
        </div>

        {/* Description */}
        <p className="text-sand-600 leading-relaxed mb-8">
          {product.description}
        </p>

        {/* Options */}
        {displayOptions.map((option) => (
          <div key={option.name} className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-sand-900">{option.name}</span>
              <span className="text-sm text-sand-500">{selectedOptions[option.name]}</span>
            </div>
            
            {/* Color swatches or regular buttons */}
            {option.name.toLowerCase() === 'color' ? (
              <div className="flex gap-3">
                {option.values.map((value) => (
                  <button
                    key={value}
                    onClick={() => handleOptionChange(option.name, value)}
                    className={`w-10 h-10 rounded-full transition-all ${
                      selectedOptions[option.name] === value
                        ? 'ring-2 ring-offset-2 ring-sand-900'
                        : 'hover:ring-2 hover:ring-offset-2 hover:ring-sand-300'
                    }`}
                    style={{ backgroundColor: getColorValue(value) }}
                    title={value}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {option.values.map((value) => (
                  <button
                    key={value}
                    onClick={() => handleOptionChange(option.name, value)}
                    className={`px-6 py-2.5 text-sm font-medium rounded-lg border transition-all ${
                      selectedOptions[option.name] === value
                        ? 'bg-sand-900 text-white border-sand-900'
                        : 'bg-white text-sand-900 border-sand-200 hover:border-sand-900'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Quantity */}
        <div className="mb-6">
          <span className="text-sm font-medium text-sand-900 block mb-3">Quantity</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-sand-200 rounded-lg">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-3 hover:bg-sand-50 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4 text-sand-600" />
              </button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="p-3 hover:bg-sand-50 transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4 text-sand-600" />
              </button>
            </div>
            {isAvailable ? (
              <span className="text-sm text-green-600 font-medium">
                In stock - ships within 2-3 days
              </span>
            ) : (
              <span className="text-sm text-red-600 font-medium">
                Out of stock
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={!isAvailable || isAdding || isCartLoading}
          className="w-full btn-primary py-4 mb-6 flex items-center justify-center gap-2"
        >
          {isAdding || isCartLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : justAdded ? (
            <>
              <Check className="w-5 h-5" />
              Added to Cart
            </>
          ) : (
            <>
              {isAvailable ? 'Add to Cart' : 'Sold Out'} — {formatPrice(price * quantity, product.currencyCode)}
            </>
          )}
        </button>

        {/* Trust Badges */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 text-sm text-sand-600">
            <Truck className="w-5 h-5 text-sand-400" />
            <span>Free Shipping</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-sand-600">
            <RotateCcw className="w-5 h-5 text-sand-400" />
            <span>30-Day Returns</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-sand-600">
            <Shield className="w-5 h-5 text-sand-400" />
            <span>5-Year Warranty</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-sand-600">
            <Headphones className="w-5 h-5 text-sand-400" />
            <span>24/7 Support</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper to convert color names to hex values
function getColorValue(colorName: string): string {
  const colors: Record<string, string> = {
    // Neutrals
    'sand': '#D4C5B5',
    'beige': '#D4C5B5',
    'cream': '#FAF9F7',
    'white': '#FFFFFF',
    'black': '#000000',
    'charcoal': '#2D2D2D',
    'gray': '#6B7280',
    'grey': '#6B7280',
    // Colors
    'navy': '#1E3A5F',
    'blue': '#3B82F6',
    'forest': '#2D5A3D',
    'green': '#22C55E',
    'red': '#EF4444',
    'burgundy': '#722F37',
    'brown': '#8B4513',
    'tan': '#D2B48C',
    'pink': '#EC4899',
    'purple': '#8B5CF6',
    'orange': '#F97316',
    'yellow': '#EAB308',
    // Add more as needed
  };
  
  const normalized = colorName.toLowerCase().trim();
  return colors[normalized] || '#9CA3AF'; // Default gray if not found
}
