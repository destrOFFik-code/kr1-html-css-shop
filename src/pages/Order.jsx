import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../shop/Icon.jsx';
import { MAX_QUANTITY, money, picture, useShop } from '../shop/store.jsx';
import { PageTitle } from './Info.jsx';

function EmptyCart() {
  return (
    <div className="empty empty-cart">
      <span className="category-icon"><Icon name="bag" /></span>
      <p>Корзина пуста.</p>
      <Link className="button" to="/catalog">Перейти в каталог</Link>
    </div>
  );
}

function OrderLines({ lines, total }) {
  return (
    <>
      <ul className="order-lines">
        {lines.map((item) => (
          <li key={item.id}>
            <span>{item.name} × {item.quantity}</span>
            <strong>{money(item.subtotal)}</strong>
          </li>
        ))}
      </ul>
      <div className="total"><span>Итого</span><strong>{money(total)}</strong></div>
    </>
  );
}

export function CartPage() {
  const { lines, total, changeQuantity } = useShop();

  return (
    <section className="page">
      <title>Корзина — Пролив</title>
      <PageTitle>Корзина</PageTitle>
      {lines.length === 0 ? <EmptyCart /> : (
        <div className="order-layout">
          <ul className="cart-list">
            {lines.map((item) => (
              <li key={item.id}>
                <img src={picture(item.id)} alt="" width="76" height="76" />
                <div className="cart-name">
                  <Link to={`/product/${item.id}`}>{item.name}</Link>
                  <span>{money(item.price)} за шт.</span>
                </div>
                <div className="quantity">
                  <button aria-label={`Уменьшить количество: ${item.name}`} onClick={() => changeQuantity(item, -1)}><Icon name="minus" /></button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Увеличить количество: ${item.name}`} disabled={item.quantity >= MAX_QUANTITY} onClick={() => changeQuantity(item, 1)}><Icon name="plus" /></button>
                </div>
                <strong className="cart-subtotal">{money(item.subtotal)}</strong>
              </li>
            ))}
          </ul>
          <aside className="panel">
            <div className="total"><span>Итого</span><strong>{money(total)}</strong></div>
            <Link className="button" to="/checkout">Перейти к оформлению <Icon name="arrow" /></Link>
          </aside>
        </div>
      )}
    </section>
  );
}

const receiptKey = 'proliv:order:';

export function CheckoutPage() {
  const { lines, total, clearCart } = useShop();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  function placeOrder() {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
    const receipt = {
      lines: lines.map(({ id, name, quantity, subtotal }) => ({ id, name, quantity, subtotal })),
      total,
    };

    try {
      localStorage.setItem(receiptKey + id, JSON.stringify(receipt));
    } catch {
      setError('Не удалось сохранить заказ в браузере. Проверьте настройки хранения данных сайта.');
      return;
    }
    clearCart();
    navigate(`/order/${id}`, { replace: true });
  }

  return (
    <section className="page">
      <title>Оформление заказа — Пролив</title>
      <PageTitle>Оформление заказа</PageTitle>
      {lines.length === 0 ? <EmptyCart /> : (
        <div className="order-layout">
          <div className="panel checkout">
            <h2>Подтверждение</h2>
            <p>Учебный заказ сохранится в вашем браузере.</p>
            <button type="button" className="button" onClick={placeOrder}>Подтвердить заказ <Icon name="check" /></button>
            {error && <p role="alert">{error}</p>}
          </div>
          <aside className="panel"><OrderLines lines={lines} total={total} /></aside>
        </div>
      )}
    </section>
  );
}

function OrderReceipt({ id }) {
  let order;
  try {
    order = JSON.parse(localStorage.getItem(receiptKey + id));
  } catch {
    return <p role="status">Не удалось прочитать заказ из хранилища браузера.</p>;
  }
  if (!order) return <p role="status">Заказ не найден в этом браузере. Проверьте номер.</p>;

  return (
    <div className="panel receipt">
      <h2>Учебный заказ оформлен</h2>
      <p className="meta">Номер {id}</p>
      <OrderLines lines={order.lines} total={order.total} />
    </div>
  );
}

export function OrderPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  function checkOrder(event) {
    event.preventDefault();
    const code = new FormData(event.currentTarget).get('code').trim().toLowerCase();
    navigate(`/order/${encodeURIComponent(code)}`);
  }

  return (
    <section className="page">
      <title>Проверка заказа — Пролив</title>
      <PageTitle>Проверка заказа</PageTitle>
      <form className="lookup" onSubmit={checkOrder}>
        <label htmlFor="order-number">Номер заказа</label>
        <input key={id} id="order-number" name="code" defaultValue={id ?? ''} required pattern="[A-Fa-f0-9]{16}" maxLength="16" spellCheck="false" />
        <button className="button">Проверить</button>
      </form>
      {id && <OrderReceipt id={id} />}
    </section>
  );
}
