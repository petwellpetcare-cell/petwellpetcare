/* js/forms.js - Booking rules and Regex form validation */

function today() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
}

function updatePets() {
    var service = byId('booking-service');
    var bookingForm = byId('booking-form');
    if (!service || !bookingForm) return;
    var pets = bookingForm.querySelectorAll('select')[1];
    if (!pets) return;
    pets.options[1].disabled = service.value === 'Pet Grooming Session';
    if (pets.options[1].disabled && pets.value === 'Cat') {
        pets.value = 'Dog';
    }
}

function invalid(field, message) {
    alert(message);
    field.focus();
    return false;
}

function validate(form) {
    var fields = form.querySelectorAll('[required]');
    for (var i = 0; i < fields.length; i++) {
        if (!fields[i].value.trim()) {
            return invalid(fields[i], 'Please fill in all required fields.');
        }
    }

    // Regex patterns (supports both English and Vietnamese letters)
    var namePattern = /^\p{L}[\p{L}\s'.-]{1,59}$/u;
    var letterPattern = /\p{L}/gu;
    var emailPattern = /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*\.[a-z]{2,}$/i;
    var phonePattern = /^0(3|5|7|8|9)[0-9]{8}$/;

    // Validate Full name / Contact person / Business name / Shipping address
    var inputs = form.querySelectorAll('input');
    for (var j = 0; j < inputs.length; j++) {
        var inp = inputs[j];
        var val = inp.value.trim();
        var hint = ((inp.getAttribute('name') || '') + ' ' + (inp.getAttribute('placeholder') || '')).toLowerCase();

        if (inp.name === 'name' || hint.indexOf('full name') !== -1 || hint.indexOf('contact person') !== -1) {
            if (!namePattern.test(val)) {
                return invalid(inp, 'Full name must contain letters only (at least 2 characters, no numbers or special symbols).');
            }
        } else if (hint.indexOf('business') !== -1 || hint.indexOf('organization') !== -1) {
            var bizLetters = val.match(letterPattern) || [];
            if (val.length < 2 || bizLetters.length < 2) {
                return invalid(inp, 'Business / Organization name must be at least 2 characters and contain letters.');
            }
        } else if (inp.name === 'address' || hint.indexOf('street') !== -1 || hint.indexOf('address') !== -1) {
            var addrLetters = val.match(letterPattern) || [];
            if (val.length < 8 || addrLetters.length < 3) {
                return invalid(inp, 'Please enter a valid shipping address (at least 8 characters including street/district name).');
            }
        }
    }

    var email = form.querySelector('input[type="email"]');
    var phone = form.querySelector('input[type="tel"]');
    var date = form.querySelector('input[type="date"]');

    if (phone && !phonePattern.test(phone.value.trim())) {
        return invalid(phone, 'Please enter a valid 10-digit Vietnamese phone number starting with 03, 05, 07, 08, or 09.');
    }
    if (email && !emailPattern.test(email.value.trim())) {
        return invalid(email, 'Invalid email address. Please check the format.');
    }
    if (date && (!date.value || date.value < today())) {
        return invalid(date, 'Preferred date cannot be in the past.');
    }
    if (form.id === 'checkout-form' && typeof cart !== 'undefined' && !cart.some(function (q) { return q > 0; })) {
        alert('Your cart is empty. Please add a product before checking out.');
        return false;
    }
    return true;
}

function setupForm(name, message) {
    var form = byId(name + '-form');
    var status = byId(name + '-status');
    if (!form || !status) return;

    form.addEventListener('input', function () {
        status.textContent = '';
    });
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!validate(form)) return;
        status.textContent = message;
        form.reset();
        if (name === 'booking') updatePets();
        alert(message);
    });
}



function toggleChat(open) {
    var box = byId('chatbox');
    var btn = byId('chat-toggle');
    if (!box || !btn) return;
    box.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    if (open && byId('chat-input')) byId('chat-input').focus();
}

function addBubble(text, type) {
    var row = document.createElement('div');
    row.className = 'bubble ' + type;
    row.textContent = text;
    var history = byId('chat-history');
    history.appendChild(row);
    history.scrollTop = history.scrollHeight;
    return row;
}

function answerQuestion(question) {
    var q = clean(question);
    var prefix = pagePrefix();

    if (/return|refund/.test(q)) {
        return ['Demo returns and refunds allow support requests within 7 days of simulated delivery.', prefix + 'policies.html#returns', 'View policy'];
    }
    if (/privacy|data/.test(q)) {
        return ['Form entries are for demonstration only and are not sent to any real server.', prefix + 'policies.html#privacy', 'View policy'];
    }
    if (/ship|deliver/.test(q)) {
        return ['Shipping fees and delivery steps are simulated strictly for this coursework demo.', prefix + 'policies.html#shipping', 'View policy'];
    }
    if (/term|disclaimer|demo|academic|payment/.test(q)) {
        return ['PetWell is an academic E-Commerce project with no real commercial transactions.', prefix + 'policies.html#disclaimer', 'Read disclaimer'];
    }
    if (/adopt/.test(q)) {
        return ['Learn about responsible adoption and send an enquiry on our Adoption page.', prefix + 'adoption.html', 'Open Adoption'];
    }
    if (/partner|clinic|shelter/.test(q)) {
        return ['Vet clinics, groomers, pet shops, and rescues can apply to connect with PetWell.', prefix + 'partners.html', 'Become a partner'];
    }

    var aliases = [/bites|treat|training/, /shampoo|wash/, /plush|toy/, /bowl|ceramic/, /cat nutrition|dry food/, /starter kit|wellness kit/];
    for (var i = 0; i < PETWELL_PRODUCTS.length; i++) {
        var p = PETWELL_PRODUCTS[i];
        if (aliases[i].test(q) || q.indexOf(clean(p.name)) !== -1) {
            return [p.name + ' — ' + money(p.price) + '. ' + p.description + ' (' + p.stock + ' in demo stock).', prefix + 'shop.html', 'View Pet Shop'];
        }
    }

    if (/shop|product|store|buy|food|accessory/.test(q)) {
        return ['Our Pet Shop features 6 demo essentials including treats, shampoo, toys, bowls, and care kits.', prefix + 'shop.html', 'Open Pet Shop'];
    }
    if (/sit|boarding|away/.test(q)) {
        return ['Pet Sitting Consultation — ₫120,000 / 30 min. Thoughtful care when you are away.', prefix + 'booking.html?service=0', 'Book sitting'];
    }
    if (/vet|health|checkup|wellness/.test(q)) {
        return ['Pet Wellness Consultation — ₫250,000 / 30 min. Routine checkups and health advice.', prefix + 'booking.html?service=1', 'Book vet visit'];
    }
    if (/groom|bath|trim/.test(q)) {
        return ['Pet Grooming Session — ₫180,000 / 1 hour (available for dogs in this demo).', prefix + 'booking.html?service=2', 'Book grooming'];
    }
    if (/book|appointment|schedule/.test(q)) {
        return ['Choose your service, pet type, and preferred date on our Booking page.', prefix + 'booking.html', 'Go to Booking'];
    }
    if (/service|price|pricing|rate/.test(q)) {
        return ['PetWell offers 3 core services: Sitting (₫120,000), Vet Wellness (₫250,000), and Grooming (₫180,000).', prefix + 'services.html', 'View Services'];
    }

    return ['Hi! I am the PetWell demo assistant. Ask me about services, pricing, shop items, booking, or adoption!', prefix + 'services.html', 'Explore Services'];
}

function sendChat(text) {
    if (!text.trim()) return;
    addBubble(text, 'user');
    var input = byId('chat-input');
    if (input) input.value = '';
    setTimeout(function () {
        var result = answerQuestion(text);
        var reply = addBubble(result[0], 'bot');
        var link = document.createElement('a');
        link.href = result[1];
        link.textContent = result[2];
        reply.appendChild(link);
        byId('chat-history').scrollTop = byId('chat-history').scrollHeight;
    }, 180);
}

document.addEventListener('DOMContentLoaded', function () {
    var dateInput = document.querySelector('#booking-form input[type="date"]');
    if (dateInput) dateInput.min = today();

    var serviceSelect = byId('booking-service');
    if (serviceSelect) {
        var params = new URLSearchParams(window.location.search);
        var svc = params.get('service');
        if (/^[012]$/.test(svc || '')) {
            serviceSelect.selectedIndex = Number(svc) + 1;
        }
        serviceSelect.addEventListener('change', updatePets);
        updatePets();
    }

    if (byId('enquire')) {
        byId('enquire').addEventListener('click', function () {
            var input = document.querySelector('#adoption-form input');
            if (input) input.focus();
        });
    }

    setupForm('booking', 'Your demo booking request has been recorded. No real appointment was created.');
    setupForm('adoption', 'Thank you! Your demo adoption enquiry has been recorded.');
    setupForm('partner', 'Thank you! Your demo partner enquiry has been recorded.');

    var checkoutForm = byId('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!validate(checkoutForm)) return;
            for (var i = 0; i < cart.length; i++) cart[i] = 0;
            renderCart();
            if (byId('order-id')) {
                byId('order-id').textContent = 'Demo Order ID: PW-' + Math.floor(100000 + Math.random() * 900000);
            }
            checkoutForm.reset();
            showModal('success-modal');
        });
    }



    if (byId('chat-toggle')) {
        byId('chat-toggle').addEventListener('click', function () {
            toggleChat(!byId('chatbox').classList.contains('open'));
        });
    }
    var closeChatBtn = document.querySelector('.chat-head button');
    if (closeChatBtn) {
        closeChatBtn.addEventListener('click', function () { toggleChat(false); });
    }
    if (byId('chat-form')) {
        byId('chat-form').addEventListener('submit', function (event) {
            event.preventDefault();
            sendChat(byId('chat-input').value);
        });
    }
    var suggestions = document.querySelectorAll('.chat-suggestions button');
    for (var j = 0; j < suggestions.length; j++) {
        suggestions[j].addEventListener('click', function () {
            sendChat(this.textContent);
        });
    }
});
