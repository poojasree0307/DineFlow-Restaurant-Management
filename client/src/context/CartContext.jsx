import { createContext, useState, useEffect, useCallback, useMemo } from 'react';

const CartContext = createContext(null);

const TAX_RATE = 0.08;
const DELIVERY_FEE = 4.99;

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem('lt_cart')) || [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem('lt_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = useCallback((menuItem, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem === menuItem._id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem === menuItem._id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          menuItem: menuItem._id,
          name: menuItem.name,
          price: menuItem.price,
          quantity,
          image: menuItem.image,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((menuItemId, quantity) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.menuItem !== menuItemId)
        : prev.map((i) => (i.menuItem === menuItemId ? { ...i, quantity } : i))
    );
  }, []);

  const removeItem = useCallback((menuItemId) => {
    setItems((prev) => prev.filter((i) => i.menuItem !== menuItemId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const { subtotal, tax, totalItems } = useMemo(() => {
    const sub = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { subtotal: Number(sub.toFixed(2)), tax: Number((sub * TAX_RATE).toFixed(2)), totalItems: items.reduce((sum, i) => sum + i.quantity, 0) };
  }, [items]);

  const grandTotal = useCallback((orderType) => {
    const fee = orderType === 'Delivery' ? DELIVERY_FEE : 0;
    return Number((subtotal + tax + fee).toFixed(2));
  }, [subtotal, tax]);

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeItem, clearCart, subtotal, tax, totalItems, grandTotal, DELIVERY_FEE }}
    >
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
