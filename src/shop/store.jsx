import React, { createContext, useContext, useEffect, useState } from 'react';
import products from '../../cli/catalog.json';
import { cartKey, grindOptions, selectedGrind } from './coffee.js';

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
const productsById = new Map(products.map((product) => [product.id, product]));
const favoritePrefix = 'proliv:favorite:';

function readFavorites() {
  try {
    return new Set(products.map(({ id }) => id).filter((id) => localStorage.getItem(favoritePrefix + id) === '1'));
  } catch {
    return new Set();
  }
}

function updatedCart(cart, additions) {
  const next = { ...cart };
  for (const { id, grind, quantity } of additions) {
    const product = productsById.get(id);
    if (!product || !Number.isInteger(quantity) || quantity <= 0) return null;
    const key = cartKey(id, selectedGrind(product, grind));
    next[key] = (next[key] ?? 0) + quantity;
    if (next[key] > MAX_QUANTITY) return null;
  }
  return next;
}

export function money(value) {
  return rubles.format(value);
}

export function picture(id) {
  return pictures[`../assets/${id}.jpg`];
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState({});
  const [compare, setCompare] = useState([]);
  const [favorites, setFavorites] = useState(readFavorites);
  const [favoriteNotice, setFavoriteNotice] = useState('');
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    function syncFavorites(event) {
      if (event.key === null || event.key.startsWith(favoritePrefix)) setFavorites(readFavorites());
    }

    window.addEventListener('storage', syncFavorites);
    return () => window.removeEventListener('storage', syncFavorites);
  }, []);

  function setFavorite(product, selected) {
    let notice = '';
    try {
      const key = favoritePrefix + product.id;
      if (selected) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
    } catch {
      notice = 'Браузер не сохранил изменение в избранном. После перезагрузки список может восстановиться.';
    }

    setFavorites((current) => {
      const next = new Set(current);
      if (selected) next.add(product.id);
      else next.delete(product.id);
      return next;
    });
    setFavoriteNotice(notice);
    setAnnouncement(`${product.name}. ${selected ? 'В избранном.' : 'Удалено из избранного.'}`);
  }

  function clearCart() {
    setCart({});
  }

  function changeQuantity(product, amount, grind) {
    const variant = selectedGrind(product, grind);
    const key = cartKey(product.id, variant);
    setCart((current) => {
      const next = { ...current };
      const quantity = Math.min(MAX_QUANTITY, (current[key] ?? 0) + amount);
      if (quantity > 0) next[key] = quantity;
      else delete next[key];
      return next;
    });
    setAnnouncement([product.name, grindOptions[variant], 'Количество в корзине изменено.'].filter(Boolean).join('. '));
  }

  function canAddItems(items) {
    return updatedCart(cart, items) !== null;
  }

  function addItems(items) {
    setCart((current) => updatedCart(current, items) ?? current);
  }

  function toggleCompare(id) {
    setCompare((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      return current.length < MAX_COMPARE ? [...current, id] : current;
    });
  }

  const lines = Object.entries(cart).map(([key, quantity]) => {
    const [id, grind] = key.split(':');
    const product = productsById.get(id);
    return { ...product, key, grind, quantity, subtotal: product.price * quantity };
  });
  const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Shop.Provider value={{ products, cart, lines, total, count, changeQuantity, canAddItems, addItems, clearCart, compare, toggleCompare, favorites, favoriteNotice, setFavorite }}>
      {children}
      <span className="sr-only" role="status">{announcement}</span>
    </Shop.Provider>
  );
}

export function useShop() {
  return useContext(Shop);
}
