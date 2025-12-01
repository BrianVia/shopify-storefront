// Shopify Storefront API Types

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface Image {
  url: string;
  altText: string | null;
  width: number;
  height: number;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  quantityAvailable: number;
  price: Money;
  compareAtPrice: Money | null;
  selectedOptions: {
    name: string;
    value: string;
  }[];
  image: Image | null;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  compareAtPriceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  featuredImage: Image | null;
  images: {
    edges: {
      node: Image;
    }[];
  };
  options: ProductOption[];
  variants: {
    edges: {
      node: ProductVariant;
    }[];
  };
  metafields?: {
    key: string;
    value: string;
    namespace: string;
  }[];
}

export interface Collection {
  id: string;
  handle: string;
  title: string;
  description: string;
  image: Image | null;
  products: {
    edges: {
      node: Product;
    }[];
  };
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    product: {
      id: string;
      handle: string;
      title: string;
      featuredImage: Image | null;
    };
    price: Money;
    selectedOptions: {
      name: string;
      value: string;
    }[];
  };
  cost: {
    totalAmount: Money;
    compareAtAmountPerQuantity: Money | null;
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money | null;
  };
  lines: {
    edges: {
      node: CartLine;
    }[];
  };
}

// Simplified types for component props
export interface SimpleProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  price: number;
  compareAtPrice: number | null;
  currencyCode: string;
  images: string[];
  options: {
    name: string;
    values: string[];
  }[];
  variants: {
    id: string;
    title: string;
    available: boolean;
    price: number;
    options: Record<string, string>;
  }[];
  availableForSale: boolean;
}

export interface CartItem {
  id: string;
  variantId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  price: number;
  quantity: number;
  image: string | null;
}
