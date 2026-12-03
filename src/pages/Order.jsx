import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../shop/Icon.jsx';
import { cartKey, grindOptions } from '../shop/coffee.js';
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
          <li key={cartKey(item.id, item.grind)}>
            <span>{item.name} × {item.quantity}{item.grind && <span className="line-grind meta">{grindOptions[item.grind]}</span>}</span>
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
              <li key={item.key}>
                <img src={picture(item.id)} alt="" width="76" height="76" />
                <div className="cart-name">
                  <Link to={`/product/${item.id}`}>{item.name}</Link>
                  {item.grind && <span>{grindOptions[item.grind]}</span>}
                  <span>{money(item.price)} за шт.</span>
                </div>
                <div className="quantity">
                  <button aria-label={`Уменьшить количество: ${item.name}${item.grind ? ` (${grindOptions[item.grind]})` : ''}`} onClick={() => changeQuantity(item, -1, item.grind)}><Icon name="minus" /></button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Увеличить количество: ${item.name}${item.grind ? ` (${grindOptions[item.grind]})` : ''}`} disabled={item.quantity >= MAX_QUANTITY} onClick={() => changeQuantity(item, 1, item.grind)}><Icon name="plus" /></button>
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
const orderNumber = /^[a-f0-9]{16}$/;
const orderDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' });

function readOrder(id) {
  const receipt = JSON.parse(localStorage.getItem(receiptKey + id));
  if (!receipt || !Number.isFinite(receipt.total) || !Array.isArray(receipt.lines) || !receipt.lines.length) return null;
  return receipt.lines.every((item) =>
    typeof item?.id === 'string' && typeof item.name === 'string'
    && Number.isInteger(item.quantity) && item.quantity > 0 && Number.isFinite(item.subtotal)
    && (item.grind === undefined || Object.hasOwn(grindOptions, item.grind)),
  ) ? receipt : null;
}

function savedOrders() {
  const orders = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key?.startsWith(receiptKey)) continue;
    const id = key.slice(receiptKey.length);
    if (!orderNumber.test(id)) continue;
    try {
      const order = readOrder(id);
      if (order) orders.push({ ...order, id });
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }
  return orders.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export function CheckoutPage() {
  const { lines, total, clearCart } = useShop();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  function placeOrder() {
    const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
    const receipt = {
      lines: lines.map(({ id, name, quantity, subtotal, grind }) => ({ id, name, quantity, subtotal, grind })),
      total,
      createdAt: Date.now(),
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

function RepeatOrder({ lines }) {
  const { products, canAddItems, addItems } = useShop();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');

  function repeat() {
    if (lines.some((item) => !products.some(({ id }) => id === item.id))) {
      setMessage('Некоторые товары из заказа больше недоступны.');
    } else if (!canAddItems(lines)) {
      setMessage('В корзине будет больше 99 единиц одной из позиций. Уменьшите её количество и попробуйте снова.');
    } else {
      addItems(lines);
      navigate('/cart');
    }
  }

  return (
    <div>
      <button type="button" className="button button-outline" onClick={repeat}>Повторить заказ</button>
      {message && <p className="meta" role="status">{message}</p>}
    </div>
  );
}

function OrderReceipt({ id }) {
  const [copyMessage, setCopyMessage] = useState('');
  let order;
  try {
    order = readOrder(id);
  } catch {
    return <p role="status">Не удалось прочитать заказ из хранилища браузера.</p>;
  }
  if (!order) return <p role="status">Заказ не найден в этом браузере. Проверьте номер.</p>;

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(id);
      setCopyMessage('Номер скопирован.');
    } catch {
      setCopyMessage('Не удалось скопировать номер автоматически. Выделите его и скопируйте вручную.');
    }
  }

  return (
    <div className="panel receipt">
      <h2>Учебный заказ оформлен</h2>
      <p className="meta">Номер {id}</p>
      <OrderLines lines={order.lines} total={order.total} />
      <div className="detail-actions receipt-actions">
        <button type="button" className="button" onClick={copyNumber}>Скопировать номер</button>
        <RepeatOrder lines={order.lines} />
      </div>
      <div className="meta" role="status">{copyMessage}</div>
    </div>
  );
}

function OrderHistory() {
  let orders;
  try {
    orders = savedOrders();
  } catch {
    return <p role="status">Не удалось открыть историю заказов в этом браузере.</p>;
  }

  return (
    <section className="order-history" aria-labelledby="history-title">
      <h2 id="history-title">История заказов</h2>
      {orders.length ? (
        <ul className="order-lines">
          {orders.map((order) => (
            <li key={order.id}>
              <div>
                <Link to={`/order/${order.id}`}>Заказ {order.id}</Link>
                <div className="meta">
                  {Number.isFinite(order.createdAt) && Math.abs(order.createdAt) <= 8.64e15 && `${orderDate.format(order.createdAt)} · `}
                  {money(order.total)}
                </div>
              </div>
              <RepeatOrder lines={order.lines} />
            </li>
          ))}
        </ul>
      ) : <p className="meta">В этом браузере пока нет заказов.</p>}
    </section>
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
      {id && <OrderReceipt key={id} id={id} />}
      <OrderHistory />
    </section>
  );
}
