/* js/cart.js - Product catalog data, localStorage cart, total calculation, and toast notifications */

var PETWELL_PRODUCTS = [
    {
        name: 'Crunchy Training Bites',
        category: 'food',
        pet: 'dog',
        price: 89000,
        stock: 24,
        image: 'images/training-bites.jpg',
        description: 'Crunchy bite-sized rewards for dogs, ideal for daily training sessions and positive reinforcement.'
    },
    {
        name: 'Gentle Care Pet Shampoo',
        category: 'grooming',
        pet: 'dog',
        price: 99000,
        stock: 18,
        image: 'images/shampoo.jpg',
        description: 'Mild, soothing shampoo formulated for dogs to gently cleanse fur and support everyday coat care.'
    },
    {
        name: 'Playtime Plush Buddy',
        category: 'accessory',
        pet: 'dog',
        price: 119000,
        stock: 12,
        image: 'images/plush.jpg',
        description: 'Soft plush toy designed to keep pets active, entertained, and mentally stimulated.'
    },
    {
        name: 'Everyday Ceramic Bowl',
        category: 'accessory',
        pet: 'cat',
        price: 149000,
        stock: 9,
        image: 'images/bowl.jpg',
        description: 'Minimalist ceramic feeding bowl sized comfortably for everyday cat meals.'
    },
    {
        name: 'Indoor Cat Nutrition',
        category: 'food',
        pet: 'cat',
        price: 219000,
        stock: 15,
        image: 'images/cat-nutrition.jpg',
        description: 'Sample dry food formula tailored for adult indoor cats with balanced daily nutrients.'
    },
    {
        name: 'Pet Wellness Starter Kit',
        category: 'health',
        pet: 'dog',
        price: 189000,
        stock: 7,
        image: 'images/wellness-kit.jpg',
        description: 'Essential home care kit for routine pet hygiene. Not a substitute for veterinary treatment.'
    }
];

var cart = [];
var timer;

function loadCart() {
    var saved = [];
    try {
        saved = JSON.parse(localStorage.getItem('petwell-demo-qty') || '[]');
    } catch (error) {
        saved = [];
    }
    cart = [];
    for (var i = 0; i < PETWELL_PRODUCTS.length; i++) {
        var valid = Array.isArray(saved) &&
            saved[i] >= 0 &&
            saved[i] <= PETWELL_PRODUCTS[i].stock &&
            saved[i] % 1 === 0;
        cart.push(valid ? saved[i] : 0);
    }
}

function showToast(text) {
    var toast = byId('toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () {
        toast.classList.remove('show');
    }, 2000);
}

function changeQuantity(index, amount) {
    var next = cart[index] + amount;
    if (next > PETWELL_PRODUCTS[index].stock) {
        alert('Quantity exceeds available demo stock.');
        return;
    }
    cart[index] = Math.max(0, next);
    renderCart();
    if (amount > 0) showToast('Added ' + PETWELL_PRODUCTS[index].name);
}

function addCartRow(index, subtotal) {
    var tpl = byId('cart-row');
    if (!tpl) return;
    var row = tpl.content.cloneNode(true);
    row.querySelector('b').textContent = PETWELL_PRODUCTS[index].name;
    row.querySelector('small').textContent = money(PETWELL_PRODUCTS[index].price) + ' × ' + cart[index] + ' = ' + money(subtotal);
    row.querySelector('span').textContent = cart[index];
    var buttons = row.querySelectorAll('button');
    buttons[0].onclick = function () { changeQuantity(index, -cart[index]); };
    buttons[1].onclick = function () { changeQuantity(index, -1); };
    buttons[2].onclick = function () { changeQuantity(index, 1); };
    byId('cart-items').appendChild(row);
}

function renderCart() {
    var items = byId('cart-items');
    var count = 0;
    var total = 0;
    if (items) items.textContent = '';

    for (var i = 0; i < cart.length; i++) {
        if (cart[i] > 0) {
            var subtotal = cart[i] * PETWELL_PRODUCTS[i].price;
            count += cart[i];
            total += subtotal;
            if (items) addCartRow(i, subtotal);
        }
    }

    if (items && count === 0) {
        items.textContent = 'Your cart is currently empty.';
    }

    if (byId('cart-count')) byId('cart-count').textContent = count;
    if (byId('cart-total')) byId('cart-total').textContent = money(total);
    if (byId('checkout-summary')) {
        byId('checkout-summary').textContent = count + (count === 1 ? ' item' : ' items') + ' · Total ' + money(total) + ' (demo)';
    }
    if (byId('pay')) byId('pay').disabled = count === 0;

    try {
        localStorage.setItem('petwell-demo-qty', JSON.stringify(cart));
    } catch (error) {
        // Ignore if localStorage is blocked on local file access.
    }
}

function openCart() {
    renderCart();
    showModal('cart-modal');
}

document.addEventListener('DOMContentLoaded', function () {
    loadCart();
    renderCart();

    if (byId('show-cart')) byId('show-cart').addEventListener('click', openCart);
    if (byId('footer-cart')) byId('footer-cart').addEventListener('click', openCart);
    if (byId('pay')) {
        byId('pay').addEventListener('click', function () {
            if (cart.some(function (qty) { return qty > 0; })) {
                showModal('checkout-modal');
            }
        });
    }
});
