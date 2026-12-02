import React, { createContext, useContext, useState } from 'react';
import products from '../../cli/catalog.json';

const Shop = createContext(null);
export const MAX_QUANTITY = 99;
export const MAX_COMPARE = 3;

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});
const pictures = import.meta.glob('../assets/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function money(value) {
  return rubles.format(value);
}

export function picture(id) {
  return pictures[`../assets/${id}.jpg`];
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState({});
  const [compare, setCompare] = useState([]);
  const [announcement, setAnnouncement] = useState('');

  function clearCart() {
    setCart({});
  }

  function changeQuantity(product, amount) {
    setCart((current) => {
      const next = { ...current };
      const quantity = Math.min(MAX_QUANTITY, (current[product.id] ?? 0) + amount);
      if (quantity > 0) next[product.id] = quantity;
      else delete next[product.id];
      return next;
    });
    setAnnouncement(`${product.name}. Количество в корзине изменено.`);
  }

  function toggleCompare(id) {
    setCompare((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      return current.length < MAX_COMPARE ? [...current, id] : current;
    });
  }

  const lines = products
    .filter((product) => cart[product.id])
    .map((product) => ({
      ...product,
      quantity: cart[product.id],
      subtotal: product.price * cart[product.id],
    }));
  const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Shop.Provider value={{ products, cart, lines, total, count, changeQuantity, clearCart, compare, toggleCompare }}>
      {children}
      <span className="sr-only" role="status">{announcement}</span>
    </Shop.Provider>
  );
}

export function useShop() {
  return useContext(Shop);
}
