import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { MAX_COMPARE, MAX_QUANTITY, money, picture, useShop } from './store.jsx';

export function AddButton({ product }) {
  const { cart, changeQuantity } = useShop();
  const quantity = cart[product.id] ?? 0;

  return (
    <button type="button" className="button add-button" data-added={quantity > 0} onClick={() => changeQuantity(product, 1)} disabled={quantity >= MAX_QUANTITY}>
      <Icon name={quantity ? 'check' : 'plus'} />
      {quantity ? `В корзине · ${quantity}` : 'В корзину'}
    </button>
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

export function ProductCard({ product }) {
  const href = `/product/${product.id}`;

  return (
    <article className="card">
      <Link to={href} className="card-image" aria-label={product.name}>
        <img src={picture(product.id)} alt="" width="506" height="506" loading="lazy" />
        <span className="card-category">{product.category}</span>
      </Link>
      <div className="card-content">
        <p className="meta">{product.spec}</p>
        <h3><Link to={href}>{product.name}</Link></h3>
        <p className="card-description">{product.description}</p>
        <div className="card-actions">
          <strong>{money(product.price)}</strong>
          <AddButton product={product} />
        </div>
        <CompareButton id={product.id} />
      </div>
    </article>
  );
}
