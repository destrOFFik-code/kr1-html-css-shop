import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../shop/Icon.jsx';
import { catalogLink } from '../shop/navigation.js';
import { picture } from '../shop/store.jsx';

export function PageTitle({ children }) {
  return <h1 className="page-title">{children}</h1>;
}

const questions = [
  ['Можно ли заказать молотый кофе?', 'Да. В карточке кофе выберите зёрна или помол для воронки, френч-пресса или гейзерной кофеварки.'],
  ['Какие фильтры подойдут к воронке?', 'К нашей керамической воронке подходят конусные фильтры размера 02. У френч-пресса уже есть встроенный металлический фильтр.'],
  ['Нужны ли весы, если я только начинаю?', 'Можно начать с того, что уже есть на кухне. Весы пригодятся, когда захочется точнее отмерять кофе и воду и повторять удачные пропорции.'],
  ['Где посмотреть оформленный заказ?', 'Откройте историю на странице проверки заказа в том же браузере, где его оформили. Можно также найти заказ по номеру.'],
];

const recipes = [
  { name: 'Воронка', grams: 15 },
  { name: 'Френч-пресс', grams: 16 },
];
const recipeWater = 250;
const gramsFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

function BrewCalculator() {
  const [method, setMethod] = useState('0');
  const [water, setWater] = useState(String(recipeWater));
  const recipe = recipes[Number(method)];
  const grams = Number(water) / recipeWater * recipe.grams;

  return (
    <div className="info-card brew-calculator">
      <h3>Калькулятор заваривания</h3>
      <div className="detail-actions">
        <label className="stacked-field">
          <span>Способ заваривания</span>
          <select value={method} onChange={(event) => setMethod(event.target.value)}>
            {recipes.map(({ name }, index) => <option value={index} key={name}>{name}</option>)}
          </select>
        </label>
        <label className="stacked-field">
          <span>Вода, мл</span>
          <input type="number" min="1" step="any" value={water} onChange={(event) => setWater(event.target.value)} />
        </label>
      </div>
      <output>
        {Number(water) >= 1 && Number.isFinite(grams) ? `${gramsFormat.format(grams)} г кофе` : 'Укажите объём воды от 1 мл.'}
      </output>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="page about">
      <title>О магазине — Пролив</title>
      <section className="about-intro" aria-labelledby="about-title">
        <div>
          <h1 className="page-title" id="about-title">О магазине «Пролив»</h1>
          <p>«Пролив» — учебный интернет-магазин для тех, кто готовит кофе дома. Здесь можно выбрать зерно по вкусу и собрать комплект под привычный способ заваривания.</p>
          <p>В каталоге есть кофе из четырёх стран и всё, что понадобится для воронки или френч-пресса. В карточках указаны обжарка, вес, объём и размер фильтров, а в сравнении удобно проверить характеристики рядом.</p>
          <Link className="button" to="/catalog">Открыть каталог <Icon name="arrow" /></Link>
        </div>
        <img src={picture('about')} alt="Ручное заваривание кофе в керамической воронке" width="1200" height="800" />
      </section>

      <section className="about-section" aria-labelledby="taste-title">
        <div className="section-heading"><h2 id="taste-title">Как выбрать кофе</h2></div>
        <div className="info-grid">
          <article className="info-card">
            <span className="category-icon"><Icon name="bean" /></span>
            <h3>Мягкий и ореховый</h3>
            <p>Бразилия Серрадо с нотами какао и фундука подойдёт для гейзерной кофеварки или напитка с молоком.</p>
            <Link to="/product/brazil">Бразилия Серрадо <Icon name="arrow" /></Link>
          </article>
          <article className="info-card">
            <span className="category-icon"><Icon name="cup" /></span>
            <h3>Фруктовый и сладкий</h3>
            <p>В Колумбии Уила чувствуются красное яблоко и мёд. Попробуйте её в воронке или аэропрессе.</p>
            <Link to="/product/colombia">Колумбия Уила <Icon name="arrow" /></Link>
          </article>
          <article className="info-card">
            <span className="category-icon"><Icon name="brew" /></span>
            <h3>Цветочный и ягодный</h3>
            <p>У Эфиопии Сидамо — бергамот и жасмин, у Кении Ньери — смородина и слива. Оба сорта хорошо раскрываются в фильтре.</p>
            <Link to={catalogLink('Кофе')}>Смотреть весь кофе <Icon name="arrow" /></Link>
          </article>
        </div>
      </section>

      <section className="about-section brew-guide" id="brew-guide" aria-labelledby="brew-title">
        <div className="section-heading"><h2 id="brew-title">Как заваривать дома</h2></div>
        <div className="info-grid guide-grid">
          <article className="info-card">
            <h3>Воронка</h3>
            <p>Для начала возьмите {recipes[0].grams} г кофе и {recipeWater} мл воды. Промойте бумажный фильтр горячей водой, слейте её и засыпьте молотый кофе. Сначала смочите кофе, затем добавляйте остальную воду порциями.</p>
            <a href="https://www.hario-europe.com/blogs/hario-community/v60-ambassadors-agnieszka-rojewska">Рецепт HARIO Europe <Icon name="arrow" /></a>
          </article>
          <article className="info-card">
            <h3>Френч-пресс</h3>
            <p>Для начала возьмите {recipes[1].grams} г кофе крупного помола и {recipeWater} мл воды. Залейте кофе горячей водой и перемешайте. Дайте настояться четыре минуты, затем медленно опустите поршень и разлейте кофе по чашкам.</p>
            <a href="https://www.bodum.com/us/en/10948-04bus-brazil">Инструкция Bodum <Icon name="arrow" /></a>
          </article>
        </div>
        <BrewCalculator />
      </section>

      <section className="about-section" id="faq" aria-labelledby="faq-title">
        <div className="section-heading"><h2 id="faq-title">Частые вопросы</h2></div>
        <div className="faq">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Icon name="plus" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

export function DeliveryPage() {
  return (
    <section className="page prose">
      <title>Доставка и оплата — Пролив</title>
      <PageTitle>Доставка и оплата</PageTitle>
      <p>Оформление работает в учебном режиме. Оплата и доставка в проекте отключены.</p>
      <h2>Как оформить заказ</h2>
      <ol>
        <li>Добавьте товары в корзину и перейдите к оформлению.</li>
        <li>Проверьте итоговую стоимость и нажмите «Подтвердить заказ».</li>
        <li>Сохраните номер заказа. Его можно проверить в том же браузере.</li>
      </ol>
      <Link className="button" to="/order">Проверить заказ <Icon name="box" /></Link>
    </section>
  );
}

export function NotFoundPage({ product = false }) {
  const message = product ? 'Товар не найден' : 'Страница не найдена';

  return (
    <section className="page">
      <title>{message + ' — Пролив'}</title>
      <PageTitle>{message}</PageTitle>
      <Link className="button" to="/catalog">Вернуться в каталог</Link>
    </section>
  );
}
