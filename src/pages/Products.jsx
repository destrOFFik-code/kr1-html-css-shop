import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AddButton, CompareButton, ProductCard } from '../shop/components.jsx';
import Icon from '../shop/Icon.jsx';
import { categories, catalogLink } from '../shop/navigation.js';
import { money, picture, useShop } from '../shop/store.jsx';
import { NotFoundPage, PageTitle } from './Info.jsx';

const featured = ['ethiopia', 'colombia', 'kettle', 'frenchpress'];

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
      </section>
    </>
  );
}

export function CatalogPage() {
  const { products } = useShop();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');
  const category = params.get('category');
  const activeCategory = categories.some(({ name }) => name === category) ? category : '';
  const search = query.trim().toLocaleLowerCase('ru-RU');
  const matches = products.filter((product) =>
    (!activeCategory || product.category === activeCategory)
    && `${product.name} ${product.description}`.toLocaleLowerCase('ru-RU').includes(search),
  );
  if (sort === 'asc') matches.sort((a, b) => a.price - b.price);
  if (sort === 'desc') matches.sort((a, b) => b.price - a.price);

  return (
    <section className="page">
      <title>Каталог — Пролив</title>
      <PageTitle>Каталог</PageTitle>
      <div className="catalog-tools">
        <div className="categories" role="group" aria-label="Категории каталога">
          {['', ...categories.map(({ name }) => name)].map((name) => (
            <button key={name} aria-pressed={name === activeCategory} onClick={() => setParams(name ? { category: name } : {})}>
              {name || 'Всё'}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Icon name="search" />
          <span className="sr-only">Поиск по каталогу</span>
          <input id="catalog-search" type="search" placeholder="Поиск по каталогу" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <select aria-label="Сортировка" value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="default">По умолчанию</option>
          <option value="asc">Сначала дешевле</option>
          <option value="desc">Сначала дороже</option>
        </select>
      </div>
      <p className="catalog-count" role="status">Найдено позиций: {matches.length}</p>
      {matches.length ? (
        <div className="product-grid">
          {matches.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : <p className="empty" role="status">По вашему запросу ничего не найдено.</p>}
    </section>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const { products } = useShop();
  const product = products.find((item) => item.id === id);
  if (!product) return <NotFoundPage product />;

  return (
    <section className="page">
      <title>{product.name + ' — Пролив'}</title>
      <Link className="back-link" to="/catalog"><span aria-hidden="true">←</span> Каталог</Link>
      <div className="product-detail">
        <img src={picture(product.id)} alt={product.name} width="506" height="506" />
        <div>
          <p className="meta">{product.category}</p>
          <PageTitle>{product.name}</PageTitle>
          <p className="product-description">{product.detail}</p>
          <p className="spec">{product.spec}</p>
          <strong className="price">{money(product.price)}</strong>
          <div className="detail-actions">
            <AddButton product={product} />
            <CompareButton id={product.id} />
          </div>
        </div>
      </div>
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
