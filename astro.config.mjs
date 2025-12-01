import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  integrations: [
    react(),
    tailwind()
  ],
  
  // Astro 5: static by default, add prerender = false per-page for SSR
  output: 'static',
  
  // Astro 5: Type-safe environment variables
  env: {
    schema: {
      PUBLIC_SHOPIFY_STORE_DOMAIN: envField.string({
        context: 'client',
        access: 'public',
      }),
      PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN: envField.string({
        context: 'client', 
        access: 'public',
      }),
      PUBLIC_SHOPIFY_API_VERSION: envField.string({
        context: 'client',
        access: 'public',
        default: '2024-10',
      }),
    },
  },
});
