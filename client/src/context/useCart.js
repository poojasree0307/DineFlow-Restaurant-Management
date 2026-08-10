import { useContext } from 'react';
import CartContext from './CartContext';

// Convenience hook so components can consume the cart without importing the context
export function useCart() {
  return useContext(CartContext);
}
