import type { Article, Idea } from './types'

export const NAV = [
  { to: '/', label: 'Главная' },
  { to: '/gallery', label: 'Галерея' },
  { to: '/articles', label: 'Статьи' },
  { to: '/tools', label: 'Инструменты' },
  { to: '/admin', label: 'Админка' },
]

export const ACCENTS = ['#5b3df5', '#ff5a4d', '#00c2a0', '#ffc233', '#ff5aaf', '#2954ff']

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

export const SEED_IDEAS: Idea[] = [
  { id: 's1', title: 'Parallax Identity', author: 'Deeezy', tag: 'Логотипы', color: '#2954ff', likes: 761, image: img('photo-1597418895783-f7de85be2839') },
  { id: 's2', title: 'Common Ground', author: 'Haberdoedas', tag: 'Постеры', color: '#ff7b61', likes: 1382, image: img('photo-1780404361406-14cc5150ac1f') },
  { id: 's3', title: 'Form / Function', author: 'Studio North', tag: 'Постеры', color: '#ff6846', likes: 842, image: img('photo-1513909894411-7d7e04c28ecd') },
  { id: 's4', title: 'Say It Clearly', author: 'Nick Fewings', tag: 'Логотипы', color: '#7047eb', likes: 517, image: img('photo-1619632973808-4acf8041df42') },
  { id: 's5', title: 'Future Intelligence', author: 'Shubham Dhage', tag: 'Типографика', color: '#ff5aaf', likes: 1598, image: img('photo-1738003667850-a2fb736e31b3') },
  { id: 's6', title: 'Chromatic Matter', author: 'Maxim Berg', tag: 'Иллюстрация', color: '#a394ff', likes: 1204, image: img('photo-1697033300784-6c9d143a30e2') },
  { id: 's7', title: 'Bold Systems', author: 'Maria Zimmermann', tag: 'Типографика', color: '#ffc233', likes: 984, image: img('photo-1554830909-a838f1634c17') },
  { id: 's8', title: 'Aura 05', author: 'Andrei Castanha', tag: 'Иллюстрация', color: '#00c2a0', likes: 629, image: img('photo-1789938725934-0b97b0bfd365') },
]

export const SEED_ARTICLES: Article[] = [
  {
    id: 'a1', quiz: { question: 'Что чаще всего делает палитру «грязной»?', options: ['Слишком много цветов с разной насыщенностью', 'Использование чистого белого', 'Один ведущий цвет'], correct: 0 }, category: 'Цвет', color: '#ff5a4d', minutes: 6, date: '2026-10-28',
    title: 'Почему палитры получаются «грязными» и как это исправить',
    excerpt: 'Три причины мутных цветов и быстрый способ вернуть палитре чистоту.',
    body: 'Грязная палитра чаще всего возникает, когда в неё попадают цвета с разной насыщенностью и разной «температурой». Сначала выберите один ведущий цвет и два поддерживающих.\n\nДобавьте нейтральные оттенки с лёгким подмешиванием ведущего цвета — так серый перестанет выглядеть чужеродным. И не бойтесь чистого белого: он освежает всю композицию.',
  },
  {
    id: 'a2', quiz: { question: 'Какой коэффициент хорошо подходит для типографской шкалы интерфейсов?', options: ['3', '1.25', '0.5'], correct: 1 }, category: 'Типографика', color: '#5b3df5', minutes: 8, date: '2026-10-21',
    title: 'Пять типографских шкал, которые делают макет осмысленным',
    excerpt: 'Модульная шкала избавляет от случайных размеров шрифта.',
    body: 'Типографская шкала — это набор размеров, связанных одним коэффициентом. Для интерфейсов хорошо работает 1.25, для плакатов — 1.5 и выше.\n\nВыберите базовый размер, умножайте его на коэффициент и округляйте. Макет сразу обретёт ритм, а иерархия станет очевидной.',
  },
  {
    id: 'a3', quiz: { question: 'Какое правило помогает сгруппировать элементы с помощью отступов?', options: ['Одинаковые отступы везде', 'Между связанными элементами отступ меньше, чем между группами', 'Чем больше отступ, тем лучше'], correct: 1 }, category: 'Композиция', color: '#00c2a0', minutes: 5, date: '2026-10-14',
    title: 'Практическое руководство по ритму и пустому пространству',
    excerpt: 'Воздух — такой же инструмент, как цвет и шрифт.',
    body: 'Пустое пространство группирует элементы и расставляет акценты. Одинаковые отступы создают спокойствие, а контрастные — динамику.\n\nПопробуйте правило: расстояние между связанными элементами вдвое меньше, чем между разными группами.',
  },
  {
    id: 'a4', quiz: { question: 'Что важнее всего показать в проекте для портфолио?', options: ['Только финальные картинки', 'Как можно больше проектов', 'Задачу, решение и результат'], correct: 2 }, category: 'Карьера', color: '#ffc233', minutes: 7, date: '2026-10-07',
    title: 'Как собрать портфолио без реальных клиентов',
    excerpt: 'Учебные и самостоятельные проекты — тоже сильный аргумент.',
    body: 'Придумайте вымышленного клиента и пройдите весь путь: бриф, исследование, концепция, финальные макеты. Работодателю важен процесс мышления.\n\nПоказывайте 4–6 лучших проектов и коротко описывайте задачу, решение и результат каждого.',
  },
]

export const PALETTES = [
  { name: 'Сочный закат', colors: ['#FF5A4D', '#FF8A3D', '#FFC233', '#2B1B3D', '#FFF4E6'] },
  { name: 'Свежая мята', colors: ['#00C2A0', '#7BE8CF', '#C6FF3D', '#0B3D3A', '#F0FFFA'] },
  { name: 'Электро-фиолет', colors: ['#5B3DF5', '#A394FF', '#FF5AAF', '#14141A', '#F4F1FF'] },
  { name: 'Спокойный океан', colors: ['#2954FF', '#5C86FF', '#9CC2FF', '#0D1B4C', '#EEF4FF'] },
]

export const FONT_PAIRS = [
  { name: 'Смелый и чистый', head: 'Unbounded', body: 'Inter', fallback: 'sans-serif' },
  { name: 'Редакционный', head: 'Playfair Display', body: 'Manrope', fallback: 'serif' },
  { name: 'Геометрия и классика', head: 'Montserrat', body: 'Lora', fallback: 'sans-serif' },
  { name: 'Плакатный', head: 'Oswald', body: 'PT Serif', fallback: 'sans-serif' },
  { name: 'Дружелюбный', head: 'Rubik', body: 'Onest', fallback: 'sans-serif' },
]
