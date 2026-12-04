'use strict';

const $ = id => document.getElementById(id);
const colors = {
    'Графит': '#34343d',
    'Серебро': '#c3c6ce',
    'Бежевый': '#d7c3a5',
    'Золото': '#d4ad55'
};
const selected = new Map();
const basket = [];
const money = value => value.toLocaleString('ru-RU') + ' €';
const currentColor = index => selected.get(index) || products[index].colors[0] || '';

// Навигация
function tab(id) {
    document.querySelectorAll('.page').forEach(page => {
        page.hidden = page.id !== id;
    });
    document.querySelectorAll('[data-tab]').forEach(button => {
        button.classList.toggle('active', button.dataset.tab === id);
    });
    window.scrollTo(0, 0);
}

// Каталог и поиск
function render() {
    const words = $('search').value.toLowerCase().trim().split(/\s+/);
    const category = $('category').value;
    const matches = products.map((product, index) => ({ product, index }))
        .filter(({ product }) => {
            const text = [product.name, product.category, product.description,
                ...product.colors].join(' ').toLowerCase();
            return (category === 'Все товары' || product.category === category)
                && words.every(word => text.includes(word));
        });
    $('results').textContent = `Найдено товаров: ${matches.length}`;
    $('products').innerHTML = matches.map(({ product, index }) => {
        const color = currentColor(index);
        const image = product.variants[color] || product.image;
        const swatches = product.colors.map(option => `
            <button data-product="${index}" data-color="${option}"
                class="${option === color ? 'chosen' : ''}"
                aria-pressed="${option === color}">
                <span class="dot" style="background:${colors[option]}"></span>${option}
            </button>`).join('');
        return `
            <article class="card product">
                <img class="pic" src="${image}" alt="${product.name} ${color}">
                <small>${product.category}</small>
                <h3>NEURO ${product.name}</h3>
                <p>${product.description}</p>
                ${color ? `<div>Цвет: ${color}</div><div class="swatches">${swatches}</div>` : ''}
                <div class="price">${money(product.price)}</div>
                <button class="buy" data-buy="${index}">В корзину</button>
            </article>`;
    }).join('') || '<p>Ничего не найдено. Попробуйте другой запрос.</p>';
}

// Корзина
function updateCart() {
    $('cartBtn').textContent = `Корзина (${basket.length})`;
    $('items').innerHTML = basket.map(({ index, color }, position) => `
        <div class="cartrow">
            <span>${products[index].name} ${color} — ${money(products[index].price)}</span>
            <button data-remove="${position}">Удалить</button>
        </div>`).join('') || '<p>Корзина пуста</p>';
    $('total').textContent = 'Итого: ' + money(basket.reduce(
        (sum, item) => sum + products[item.index].price, 0));
}

// Обработчики событий
const actions = {
    home: () => tab('home'),
    catalog: () => tab('catalog'),
    delivery: () => tab('delivery'),
    accessories: () => { tab('catalog'); $('category').value = 'Аксессуары'; render(); },
    cart: () => { updateCart(); $('cart').showModal(); },
    close: () => $('cart').close(),
    top: () => window.scrollTo(0, 0)
};
document.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => tab(button.dataset.tab));
});
document.querySelectorAll('[data-action]').forEach(button => {
    button.addEventListener('click', actions[button.dataset.action]);
});
$('contactsBtn').addEventListener('click', () => $('contacts').scrollIntoView());
$('cartBtn').addEventListener('click', actions.cart);
$('search').addEventListener('input', render);
$('category').addEventListener('change', render);
$('products').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.color) {
        selected.set(Number(button.dataset.product), button.dataset.color);
        render();
    } else if (button.dataset.buy !== undefined) {
        const index = Number(button.dataset.buy);
        basket.push({ index, color: currentColor(index) });
        updateCart();
    }
});
$('items').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    basket.splice(Number(button.dataset.remove), 1);
    updateCart();
});
render();
