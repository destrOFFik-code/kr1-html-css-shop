export const categories = [
  { name: 'Кофе', icon: 'bean', description: 'Зерно для фильтра и эспрессо' },
  { name: 'Заваривание', icon: 'brew', description: 'Воронки, чайники и френч-прессы' },
  { name: 'Аксессуары', icon: 'cup', description: 'Кофемолки, весы, фильтры и чашки' },
];

export function catalogLink(category) {
  return category ? `/catalog?category=${encodeURIComponent(category)}` : '/catalog';
}
