/* js/main.js - Shared helpers, mobile navigation, dropdown menu, and back-to-top button */

function byId(id) {
    return document.getElementById(id);
}

function money(value) {
    return '₫' + value.toLocaleString('en-US');
}

function clean(text) {
    return text.toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .trim();
}

function pagePrefix() {
    return window.location.pathname.indexOf('/pages/') !== -1 ? '' : 'pages/';
}

function setupNavigation() {
    var menu = byId('nav');
    var menuBtn = byId('menu');
    if (menuBtn && menu) {
        menuBtn.addEventListener('click', function () {
            menu.classList.toggle('show');
        });
    }

    var toggles = document.querySelectorAll('.dropdown-trigger');
    for (var i = 0; i < toggles.length; i++) {
        toggles[i].addEventListener('click', function (event) {
            // Desktop: clicking "Services" goes straight to services.html (full services list).
            if (window.innerWidth > 1000) {
                return;
            }
            // Mobile: first tap expands the dropdown, second tap follows the link.
            var item = this.closest('.has-dropdown');
            if (item && !item.classList.contains('open')) {
                event.preventDefault();
                item.classList.add('open');
                this.setAttribute('aria-expanded', 'true');
            }
        });
    }

    document.addEventListener('click', function (event) {
        var openItems = document.querySelectorAll('.has-dropdown.open');
        for (var j = 0; j < openItems.length; j++) {
            if (!openItems[j].contains(event.target)) {
                openItems[j].classList.remove('open');
                var btn = openItems[j].querySelector('.dropdown-trigger');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            }
        }
    });
}

function setupBackToTop() {
    var topBtn = byId('back-to-top');
    if (!topBtn) return;

    window.addEventListener('scroll', function () {
        if (window.scrollY > 320) {
            topBtn.classList.add('show');
        } else {
            topBtn.classList.remove('show');
        }
    });

    topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}


function setupBannerSlider() {
    var slider = byId('banner-slider');
    var track = byId('banner-track');
    var prevBtn = byId('banner-prev');
    var nextBtn = byId('banner-next');
    var dots = document.querySelectorAll('#banner-dots .banner-dot');
    if (!slider || !track || !dots.length) return;

    var current = 0;
    var total = dots.length;
    var autoTimer;

    function goTo(index) {
        current = (index + total) % total;
        track.style.transform = 'translateX(-' + (current * 100) + '%)';
        for (var i = 0; i < dots.length; i++) {
            dots[i].classList.toggle('active', i === current);
        }
    }

    function startAuto() {
        stopAuto();
        autoTimer = setInterval(function () {
            goTo(current + 1);
        }, 4000);
    }

    function stopAuto() {
        if (autoTimer) clearInterval(autoTimer);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', function () {
            goTo(current - 1);
            startAuto();
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', function () {
            goTo(current + 1);
            startAuto();
        });
    }
    for (var j = 0; j < dots.length; j++) {
        dots[j].addEventListener('click', function () {
            goTo(Number(this.dataset.slide));
            startAuto();
        });
    }

    slider.addEventListener('mouseenter', stopAuto);
    slider.addEventListener('mouseleave', startAuto);

    goTo(0);
    startAuto();
}

document.addEventListener('DOMContentLoaded', function () {
    setupNavigation();
    setupBackToTop();
});
