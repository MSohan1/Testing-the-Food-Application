import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/data/products';
import { wishlistApi } from '@/lib/api';
import { tokenStorage } from '@/lib/api';

interface WishlistState {
  items: Product[];
  // Toggle: adds if not present, removes if present (local + API)
  toggle: (product: Product) => void;
  remove: (productId: string) => void;
  has: (productId: string) => boolean;
  clear: () => void;
  // Sync helpers
  syncFromApi: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      toggle: async (product) => {
        const has = get().items.some((i) => i.id === product.id);
        if (has) {
          set((s) => ({ items: s.items.filter((i) => i.id !== product.id) }));
          // Sync to backend if logged in
          if (tokenStorage.getAccess()) {
            try { await wishlistApi.remove(Number(product.id)); } catch { /* silent fail */ }
          }
        } else {
          set((s) => ({ items: [...s.items, product] }));
          if (tokenStorage.getAccess()) {
            try { await wishlistApi.add(Number(product.id)); } catch { /* silent fail */ }
          }
        }
      },

      remove: async (productId) => {
        set((s) => ({ items: s.items.filter((i) => i.id !== productId) }));
        if (tokenStorage.getAccess()) {
          try { await wishlistApi.remove(Number(productId)); } catch { /* silent fail */ }
        }
      },

      has: (productId) => get().items.some((i) => i.id === productId),
      clear: () => set({ items: [] }),

      // Fetch wishlist from backend and merge with local store
      syncFromApi: async () => {
        if (!tokenStorage.getAccess()) return;
        try {
          const apiItems = await wishlistApi.get();
          // The API returns WishlistResponse[] with nested product
          // We map each to the local Product shape via adaptProduct
          const { adaptProduct } = await import('@/lib/adapters');
          const products = apiItems.map((w: any) => adaptProduct(w.product));
          set({ items: products });
        } catch {
          // Not logged in or error — keep local state
        }
      },
    }),
    { name: 'propstudio_wishlist' }
  )
);
