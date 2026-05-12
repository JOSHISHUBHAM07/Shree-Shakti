import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      cartItems: [],
      
      addToCart: (product, size, color) => {
        const { cartItems } = get();
        // Unique ID based on product, size and color
        const cartItemId = `${product.id}-${size}-${color}`;
        const existingItem = cartItems.find(item => item.cartItemId === cartItemId);

        if (existingItem) {
          set({
            cartItems: cartItems.map(item => 
              item.cartItemId === cartItemId 
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          });
        } else {
          set({
            cartItems: [...cartItems, { ...product, cartItemId, size, color, quantity: 1 }]
          });
        }
      },

      removeFromCart: (cartItemId) => {
        set({
          cartItems: get().cartItems.filter(item => item.cartItemId !== cartItemId)
        });
      },

      updateQuantity: (cartItemId, newQuantity) => {
        if (newQuantity < 1) return;
        set({
          cartItems: get().cartItems.map(item => 
            item.cartItemId === cartItemId 
              ? { ...item, quantity: newQuantity }
              : item
          )
        });
      },

      clearCart: () => set({ cartItems: [] }),

      getCartTotal: () => {
        return get().cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      },

      getCartCount: () => {
        return get().cartItems.reduce((count, item) => count + item.quantity, 0);
      }
    }),
    {
      name: 'shree-shakti-cart',
    }
  )
);

export default useCartStore;
