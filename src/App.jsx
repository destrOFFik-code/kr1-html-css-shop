import React, { useEffect } from 'react';
import { Link, NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Icon from './shop/Icon.jsx';
import { categories, catalogLink } from './shop/navigation.js';
import { ShopProvider, useShop } from './shop/store.jsx';
import { CatalogPage, ComparePage, FavoritesPage, HomePage, ProductPage } from './pages/Products.jsx';
import { CartPage, CheckoutPage, OrderPage } from './pages/Order.jsx';
import { AboutPage, DeliveryPage, NotFoundPage } from './pages/Info.jsx';

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Пролив — главная">
      <span className="brand-mark"><Icon name="brew" /></span>
      ПРОЛИВ<span className="brand-dot" aria-hidden="true">.</span>
    </Link>
  );
}

function Header() {
  const { count, compare } = useShop();
  const bagLabel = `Корзина, товаров: ${count}`;
  const compareLabel = `Сравнение, товаров: ${compare.length}`;

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Brand />
        <nav className="site-nav" aria-label="Основное меню">
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/favorites">Избранное</NavLink>
          <NavLink to="/about">О магазине</NavLink>
          <NavLink to="/delivery">Доставка</NavLink>
        </nav>
        <div className="header-actions">
          <Link className="icon-button" to="/catalog#catalog-search" aria-label="Поиск по каталогу" title="Поиск">
            <Icon name="search" />
          </Link>
          <NavLink className="icon-button" to="/compare" aria-label={compareLabel} title="Сравнение">
            <Icon name="compare" />
            {compare.length > 0 && <span className="compare-count" aria-hidden="true">{compare.length}</span>}
          </NavLink>
          <NavLink className="basket-button" to="/cart" aria-label={bagLabel}>
            <Icon name="bag" /> <span className="basket-label">Корзина</span><span className="basket-count" aria-hidden="true">{count}</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-inner">
          <div className="footer-brand">
            <Brand />
            <p>Кофе в зёрнах и принадлежности для домашнего заваривания.</p>
          </div>
          <nav aria-label="Разделы каталога">
            <h2>Каталог</h2>
            {categories.map(({ name }) => <Link key={name} to={catalogLink(name)}>{name}</Link>)}
          </nav>
          <nav aria-label="Помощь с заказом">
            <h2>Покупателям</h2>
            <Link to="/delivery">Доставка и оплата</Link>
            <Link to="/order">Проверить заказ</Link>
            <Link to="/cart">Корзина</Link>
          </nav>
          <nav aria-label="О магазине и заваривании">
            <h2>Пролив</h2>
            <Link to="/about">О магазине</Link>
            <Link to="/about#brew-guide">Как заваривать</Link>
            <Link to="/about#faq">Частые вопросы</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <small>© Пролив · Учебный интернет-магазин</small>
          <a href="#page-top">Наверх <Icon name="up" /></a>
        </div>
      </div>
    </footer>
  );
}

function Layout() {
  const { pathname, hash } = useLocation();
  const { favoriteNotice } = useShop();

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target instanceof HTMLInputElement) {
      window.scrollTo(0, 0);
      target.focus({ preventScroll: true });
    } else if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return (
    <>
      <div id="page-top" />
      <a href="#main" className="skip-link">К содержимому</a>
      <Header />
      <main id="main" className="wrap" tabIndex="-1">
        {favoriteNotice && <p className="meta shop-notice" role="status">{favoriteNotice}</p>}
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="product/:id" element={<ProductPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="order" element={<OrderPage />} />
          <Route path="order/:id" element={<OrderPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="delivery" element={<DeliveryPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ShopProvider>
  );
}
