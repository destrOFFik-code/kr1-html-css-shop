export const grindOptions = {
  beans: 'В зёрнах',
  pourOver: 'Для воронки',
  frenchPress: 'Для френч-пресса',
  moka: 'Для гейзерной кофеварки',
};

export function cartKey(id, grind) {
  return grind ? `${id}:${grind}` : id;
}

export function selectedGrind(product, grind) {
  if (product.category !== 'Кофе') return;
  return Object.hasOwn(grindOptions, grind) ? grind : 'beans';
}

export const coffeeFilters = [
  { param: 'taste', label: 'Вкус', options: { nutty: 'Ореховый', fruity: 'Фруктовый', floral: 'Цветочный', berry: 'Ягодный' } },
  { param: 'roast', label: 'Обжарка', options: { light: 'Светлая', medium: 'Средняя' } },
  { param: 'method', label: 'Способ заваривания', options: { pourOver: 'Воронка', aeropress: 'Аэропресс', filter: 'Фильтр-кофеварка', espresso: 'Эспрессо', moka: 'Гейзерная кофеварка', frenchPress: 'Френч-пресс' } },
];
