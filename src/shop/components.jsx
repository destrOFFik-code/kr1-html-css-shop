import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { cartKey, grindOptions, selectedGrind } from './coffee.js';
import { MAX_COMPARE, MAX_QUANTITY, money, picture, useShop } from './store.jsx';

export function AddButton({ product, grind }) {
  const { cart, changeQuantity } = useShop();
  const quantity = cart[cartKey(product.id, selectedGrind(product, grind))] ?? 0;

  return (
    <button type="button" className="button add-button" data-added={quantity > 0} onClick={() => changeQuantity(product, 1, grind)} disabled={quantity >= MAX_QUANTITY}>
      <Icon name={quantity ? 'check' : 'plus'} />
      {quantity ? `В корзине · ${quantity}` : 'В корзину'}
    </button>
  );
}

export function GrindSelect({ product, value, onChange }) {
  return (
    <label className="stacked-field">
      <span>Помол<span className="sr-only"> — {product.name}</span></span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(grindOptions).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
      </select>
    </label>
  );
}

export function CompareButton({ id }) {
  const { compare, toggleCompare } = useShop();
  const selected = compare.includes(id);

  return (
    <button
      type="button"
      className="text-button compare-button"
      onClick={() => toggleCompare(id)}
      aria-pressed={selected}
      disabled={!selected && compare.length >= MAX_COMPARE}
    >
      <Icon name="compare" />
      {selected ? 'В сравнении' : 'Сравнить'}
    </button>
  );
}

export function FavoriteButton({ product }) {
  const { favorites, setFavorite } = useShop();
  const selected = favorites.has(product.id);

  return (
    <button
      type="button"
      className="text-button favorite-button"
      onClick={() => setFavorite(product, !selected)}
      aria-pressed={selected}
    >
      <Icon name="heart" />
      Избранное<span className="sr-only"> — {product.name}</span>
    </button>
  );
}

export function ProductCard({ product, backTo }) {
  const href = `/product/${product.id}`;
  const [grind, setGrind] = useState('beans');

  return (
    <article className="card">
      <Link to={href} state={backTo && { backTo }} className="card-image" aria-label={product.name}>
        <img src={picture(product.id)} alt="" width="506" height="506" loading="lazy" />
        <span className="card-category">{product.category}</span>
      </Link>
      <div className="card-content">
        <p className="meta">{product.spec}</p>
        <h3><Link to={href} state={backTo && { backTo }}>{product.name}</Link></h3>
        <p className="card-description">{product.description}</p>
        {product.category === 'Кофе' && <GrindSelect product={product} value={grind} onChange={setGrind} />}
        <div className="card-actions">
          <strong>{money(product.price)}</strong>
          <AddButton product={product} grind={grind} />
        </div>
        <div className="card-secondary-actions">
          <CompareButton id={product.id} />
          <FavoriteButton product={product} />
        </div>
      </div>
    </article>
  );
}
