/* js/shop.js - Service and shop filtering, modal helpers, and product detail view */

function closeModal() {
    var modals = document.querySelectorAll('.modal-backdrop');
    for (var i = 0; i < modals.length; i++) {
        modals[i].classList.remove('open');
    }
}

function showModal(id) {
    closeModal();
    var modal = byId(id);
    if (!modal) return;
    modal.classList.add('open');
    var inner = modal.querySelector('.modal');
    if (inner) inner.scrollTop = 0;
    var firstBtn = modal.querySelector('button');
    if (firstBtn) firstBtn.focus();
}

function setupModal(box) {
    box.addEventListener('click', function (event) {
        if (event.target === box || event.target.classList.contains('close')) {
            closeModal();
        }
    });
}

function filterCards(cards, searchId, categoryId, petId, priceId, emptyId) {
    var query = clean(byId(searchId).value);
    var category = byId(categoryId).value;
    var pet = byId(petId).value;
    var price = priceId ? byId(priceId).value : 'all';
    var count = 0;

    for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var data = card.dataset;
        var amount = Number(data.price || 0);
        var matchText = clean(card.textContent).indexOf(query) !== -1;
        var matchType = category === 'all' || data.category === category || data.service === category;
        var matchPet = pet === 'all' || data.pet === pet || data.pet === 'all';
        var matchPrice = price === 'all' ||
            (price === 'under100' && amount < 100000) ||
            (price === '100to200' && amount >= 100000 && amount <= 200000) ||
            (price === 'over200' && amount > 200000);

        card.hidden = !(matchText && matchType && matchPet && matchPrice);
        if (!card.hidden) count++;
    }
    var empty = byId(emptyId);
    if (empty) empty.hidden = count > 0;
}

function filterServices() {
    var cards = document.querySelectorAll('#service-grid article');
    if (cards.length) {
        filterCards(cards, 'service-search', 'service-type', 'service-pet', '', 'service-empty');
    }
}

function filterShop() {
    var cards = document.querySelectorAll('#products article');
    if (cards.length) {
        filterCards(cards, 'search', 'category', 'pet', 'price', 'shop-empty');
    }
}

function showProduct(index) {
    var item = PETWELL_PRODUCTS[index];
    if (!item) return;
    var imgPrefix = window.location.pathname.indexOf('/pages/') !== -1 ? '../' : '';
    var petLabel = item.pet === 'dog' ? 'Dogs' : 'Cats';

    byId('detail-image').src = imgPrefix + item.image;
    byId('detail-image').alt = item.name;
    byId('detail-name').textContent = item.name;
    byId('detail-description').textContent = item.description;
    byId('detail-stock').textContent = petLabel + ' · ' + item.stock + ' in demo stock';
    byId('detail-price').textContent = money(item.price);
    byId('detail-add').onclick = function () {
        if (typeof changeQuantity === 'function') {
            changeQuantity(index, 1);
        }
        closeModal();
    };
    showModal('product-modal');
}

function setupProductCards() {
    var cards = document.querySelectorAll('#products article');
    for (var i = 0; i < cards.length; i++) {
        (function (index) {
            cards[index].addEventListener('click', function (event) {
                if (event.target.tagName === 'BUTTON') {
                    changeQuantity(index, 1);
                } else {
                    showProduct(index);
                }
            });
        })(i);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    var boxes = document.querySelectorAll('.modal-backdrop');
    for (var i = 0; i < boxes.length; i++) setupModal(boxes[i]);

    var successBtn = document.querySelector('#success-modal button');
    if (successBtn) successBtn.addEventListener('click', closeModal);

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeModal();
    });

    var serviceFilters = document.querySelector('#services .filters');
    if (serviceFilters) {
        var params = new URLSearchParams(window.location.search);
        var presetType = params.get('type');
        if (presetType && byId('service-type')) {
            byId('service-type').value = presetType;
        }
        serviceFilters.addEventListener('input', filterServices);
        serviceFilters.addEventListener('change', filterServices);
        filterServices();
    }

    var shopFilters = document.querySelector('#shop .filters');
    if (shopFilters) {
        shopFilters.addEventListener('input', filterShop);
        shopFilters.addEventListener('change', filterShop);
        filterShop();
    }

    setupProductCards();
});
