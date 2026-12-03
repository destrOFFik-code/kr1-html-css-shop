import React, { useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { AddButton, CompareButton, FavoriteButton, GrindSelect, ProductCard } from '../shop/components.jsx';
import { coffeeFilters, grindOptions } from '../shop/coffee.js';
import Icon from '../shop/Icon.jsx';
import { categories, catalogLink } from '../shop/navigation.js';
import { money, picture, useShop } from '../shop/store.jsx';
import { NotFoundPage, PageTitle } from './Info.jsx';

const featured = ['ethiopia', 'colombia', 'kettle', 'frenchpress'];
const kits = [
  { name: 'Первый пролив', items: [{ id: 'dripper' }, { id: 'filters' }, { id: 'ethiopia', grind: 'pourOver' }] },
  { name: 'Утро с френч-прессом', items: [{ id: 'frenchpress' }, { id: 'cup' }, { id: 'brazil', grind: 'frenchPress' }] },
];

function StarterKit({ name, items }) {
  const { products, addItems, canAddItems } = useShop();
  const [message, setMessage] = useState('');
  const contents = items.map(({ id, grind }) => ({ product: products.find((item) => item.id === id), grind }));
  const additions = items.map((item) => ({ ...item, quantity: 1 }));
  const total = contents.reduce((sum, { product }) => sum + product.price, 0);

  function addKit() {
    if (!canAddItems(additions)) {
      setMessage('В корзине уже максимальное количество одной из позиций набора.');
      return;
    }
    addItems(additions);
    setMessage('Набор в корзине.');
  }

  return (
    <article className="info-card kit">
      <h3>{name}</h3>
      <ul>
        {contents.map(({ product, grind }) => (
          <li key={product.id}>
            <Link to={`/product/${product.id}`}>{product.name}</Link>
            {grind && <span className="meta"> · {grindOptions[grind].toLocaleLowerCase('ru-RU')}</span>}
          </li>
        ))}
      </ul>
      <div className="detail-actions">
        <strong>{money(total)}</strong>
        <button type="button" className="button" onClick={addKit}>Добавить набор</button>
      </div>
      <div className="meta" role="status">{message}</div>
    </article>
  );
}

export function HomePage() {
  const { products } = useShop();

  return (
    <>
      <title>Пролив — кофе и всё для заваривания</title>
      <section className="hero">
        <div className="hero-content">
          <h1>Хороший кофе начинается дома</h1>
          <p>Зерно, воронки, кофемолки и фильтры для тех, кто любит заваривать сам.</p>
          <Link className="button hero-button" to="/catalog">Перейти в каталог <Icon name="arrow" /></Link>
          <Link className="hero-guide" to="/about#brew-guide">Как заваривать</Link>
        </div>
        <div className="hero-media">
          <img src={picture('hero')} alt="Керамическая воронка на стеклянном сервере с кофе" width="1320" height="880" fetchPriority="high" />
        </div>
      </section>

      <nav className="category-grid" aria-label="Разделы каталога">
        {categories.map(({ name, icon, description }) => (
          <Link key={name} to={catalogLink(name)}>
            <span className="category-icon"><Icon name={icon} /></span>
            <span><strong>{name}</strong><small>{description}</small></span>
            <Icon name="arrow" />
          </Link>
        ))}
      </nav>

      <section className="home-catalog" aria-labelledby="home-catalog-title">
        <div className="section-heading">
          <h2 id="home-catalog-title">Подборка магазина</h2>
          <Link className="button button-outline" to="/catalog">Весь каталог <Icon name="arrow" /></Link>
        </div>
        <div className="product-grid">
          {products.filter((product) => featured.includes(product.id)).map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <section className="about-section" aria-labelledby="kit-title">
          <div className="section-heading"><h2 id="kit-title">Стартовые наборы</h2></div>
          <div className="info-grid guide-grid">
            {kits.map((kit) => <StarterKit key={kit.name} {...kit} />)}
          </div>
        </section>
      </section>
    </>
  );
}

export function CatalogPage() {
  const { products } = useShop();
  const [params, setParams] = useSearchParams();
  const { pathname, search: locationSearch } = useLocation();
  const query = params.get('q') ?? '';
  const requestedSort = params.get('sort');
  const sort = ['asc', 'desc'].includes(requestedSort) ? requestedSort : '';
  const category = params.get('category');
  const activeCategory = categories.some(({ name }) => name === category) ? category : '';
  const showCoffeeFilters = !activeCategory || activeCategory === 'Кофе';
  const filters = coffeeFilters.map(({ param, options, label }) => {
    const value = params.get(param);
    return { param, label, options, value: showCoffeeFilters && Object.hasOwn(options, value) ? value : '' };
  });
  const search = query.trim().toLocaleLowerCase('ru-RU');
  const matches = products.filter((product) =>
    (!activeCategory || product.category === activeCategory)
    && `${product.name} ${product.description} ${product.spec} ${product.detail}`.toLocaleLowerCase('ru-RU').includes(search)
    && filters.every(({ param, value }) => !value || product[param]?.includes(value)),
  );
  if (sort === 'asc') matches.sort((a, b) => a.price - b.price);
  if (sort === 'desc') matches.sort((a, b) => b.price - a.price);

  function updateParam(name, value, replace = false) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name === 'category' && value && value !== 'Кофе') {
      coffeeFilters.forEach(({ param }) => next.delete(param));
    }
    setParams(next, { replace });
  }

  return (
    <section className="page">
      <title>Каталог — Пролив</title>
      <PageTitle>Каталог</PageTitle>
      <div className="catalog-tools">
        <div className="categories" role="group" aria-label="Категории каталога">
          {['', ...categories.map(({ name }) => name)].map((name) => (
            <button key={name} aria-pressed={name === activeCategory} onClick={() => updateParam('category', name)}>
              {name || 'Всё'}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Icon name="search" />
          <span className="sr-only">Поиск по каталогу</span>
          <input id="catalog-search" type="search" placeholder="Поиск по каталогу" value={query} onChange={(event) => updateParam('q', event.target.value, true)} />
        </label>
        <select aria-label="Сортировка" value={sort} onChange={(event) => updateParam('sort', event.target.value)}>
          <option value="">По умолчанию</option>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
        </select>
      </div>
      {showCoffeeFilters && (
        <div className="coffee-filters" role="group" aria-label="Фильтры кофе">
          {filters.map(({ param, label, options, value }) => (
            <label key={param} className="stacked-field">
              <span>{label}</span>
              <select value={value} onChange={(event) => updateParam(param, event.target.value)}>
                <option value="">Любой вариант</option>
                {Object.entries(options).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
      <p className="catalog-count" role="status">Найдено позиций: {matches.length}</p>
      {matches.length ? (
        <div className="product-grid">
          {matches.map((product) => <ProductCard key={product.id} product={product} backTo={pathname + locationSearch} />)}
        </div>
      ) : <p className="empty" role="status">По вашему запросу ничего не найдено.</p>}
    </section>
  );
}

export function FavoritesPage() {
  const { products, favorites } = useShop();
  const saved = products.filter(({ id }) => favorites.has(id));

  return (
    <section className="page">
      <title>Избранное — Пролив</title>
      <PageTitle>Избранное</PageTitle>
      {saved.length ? (
        <div className="product-grid">
          {saved.map((product) => <ProductCard key={product.id} product={product} backTo="/favorites" />)}
        </div>
      ) : (
        <div className="empty">
          <p>Сохраните товары, к которым хотите вернуться.</p>
          <Link className="button" to="/catalog">Перейти в каталог</Link>
        </div>
      )}
    </section>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const { products } = useShop();
  const product = products.find((item) => item.id === id);
  if (!product) return <NotFoundPage product />;

  const compatible = (product.compatible ?? []).map((item) => products.find(({ id }) => id === item)).filter(Boolean);
  return <ProductDetail key={product.id} product={product} compatible={compatible} backTo={state?.backTo ?? state?.catalog} />;
}

function ProductDetail({ product, compatible, backTo }) {
  const [grind, setGrind] = useState('beans');
  return (
    <section className="page">
      <title>{product.name + ' — Пролив'}</title>
      <Link className="back-link" to={backTo ?? '/catalog'}>
        <span aria-hidden="true">←</span> {backTo === '/favorites' ? 'Избранное' : 'Каталог'}
      </Link>
      <div className="product-detail">
        <img src={picture(product.id)} alt={product.name} width="506" height="506" />
        <div>
          <p className="meta">{product.category}</p>
          <PageTitle>{product.name}</PageTitle>
          <p className="product-description">{product.detail}</p>
          <p className="spec">{product.spec}</p>
          <strong className="price">{money(product.price)}</strong>
          {product.category === 'Кофе' && <GrindSelect product={product} value={grind} onChange={setGrind} />}
          <div className="detail-actions">
            <AddButton product={product} grind={grind} />
            <CompareButton id={product.id} />
            <FavoriteButton product={product} />
          </div>
        </div>
      </div>
      {compatible.length > 0 && (
        <section className="about-section" aria-labelledby="compatible-title">
          <div className="section-heading"><h2 id="compatible-title">Совместимые товары</h2></div>
          <div className="product-grid">
            {compatible.map((item) => <ProductCard key={item.id} product={item} backTo={backTo} />)}
          </div>
        </section>
      )}
    </section>
  );
}

export function ComparePage() {
  const { products, compare, toggleCompare } = useShop();
  const selections = compare.map((id) => products.find((product) => product.id === id)).filter(Boolean);

  return (
    <section className="page">
      <title>Сравнение — Пролив</title>
      <PageTitle>Сравнение товаров</PageTitle>
      {selections.length === 0 ? (
        <div className="empty">
          <p>Добавьте до трёх товаров для сравнения.</p>
          <Link className="button" to="/catalog">Выбрать товары</Link>
        </div>
      ) : (
        <div className="comparison" tabIndex="0" role="region" aria-label="Таблица сравнения">
          <table>
            <thead>
              <tr>
                <th scope="col">Товар</th>
                {selections.map((product) => (
                  <th scope="col" key={product.id}>
                    <Link to={`/product/${product.id}`}><img src={picture(product.id)} alt="" />{product.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Категория</th>{selections.map((p) => <td key={p.id}>{p.category}</td>)}</tr>
              <tr><th scope="row">Характеристики</th>{selections.map((p) => <td key={p.id}>{p.spec}</td>)}</tr>
              <tr><th scope="row">Описание</th>{selections.map((p) => <td key={p.id}>{p.description}</td>)}</tr>
              <tr><th scope="row">Цена</th>{selections.map((p) => <td key={p.id}>{money(p.price)}</td>)}</tr>
              <tr>
                <td></td>
                {selections.map((product) => (
                  <td key={product.id}>
                    <div className="detail-actions">
                      <AddButton product={product} />
                      <button className="text-button" onClick={() => toggleCompare(product.id)}>Убрать</button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
