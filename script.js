
// Mobile Menu Toggle & Header Scroll Effect
const header = document.getElementById('header');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
});

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const icon = menuToggle.querySelector('i');
    icon.classList.toggle('fa-bars');
    icon.classList.toggle('fa-xmark');
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        const icon = menuToggle.querySelector('i');
        icon.classList.add('fa-bars');
        icon.classList.remove('fa-xmark');
    });
});

// Scroll Reveal Animation
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.14 });

revealElements.forEach(el => revealObserver.observe(el));

// Animated Counters
const counters = document.querySelectorAll('.counter');

const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = +entry.target.getAttribute('data-target');
            const duration = 1400;
            const stepTime = 20;
            const increment = target / (duration / stepTime);
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    entry.target.textContent = target;
                    clearInterval(timer);
                } else {
                    entry.target.textContent = Math.floor(current);
                }
            }, stepTime);

            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));

// Star Rating Picker
const stars = document.querySelectorAll('#starPicker i');
const ratingInput = document.getElementById('ratingValue');

stars.forEach(star => {
    star.addEventListener('click', () => {
        const selectedValue = +star.getAttribute('data-value');
        ratingInput.value = selectedValue;
        stars.forEach(s => {
            s.classList.toggle('active', +s.getAttribute('data-value') <= selectedValue);
        });
    });
});

// Live Reviews System
const STORAGE_KEY = 'velvet_bean_reviews';

const defaultReviews = [
    {
        name: 'Sneha Joshi',
        item: 'Hazelnut Cold Frappe & Pasta',
        rating: 5,
        message: 'Super cozy ambience and great music! The Hazelnut Cold Frappe and Creamy Alfredo Pasta are hands-down the best in town.',
        time: '2 days ago'
    },
    {
        name: 'Aman Verma',
        item: 'Classic Cappuccino',
        rating: 5,
        message: 'Perfect place to work from for a few hours. Good Wi-Fi, polite staff, and freshly brewed coffee that actually tastes rich.',
        time: '4 days ago'
    },
    {
        name: 'Neha Rathore',
        item: 'Sizzling Walnut Brownie',
        rating: 4,
        message: 'Came here with college friends for a birthday meetup. Loved the seating and the brownie. Evening time gets lively, so booking on WhatsApp is smart.',
        time: '1 week ago'
    }
];

function getReviews() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : defaultReviews;
}

function saveReviews(reviews) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

function escapeHTML(str) {
    return str.replace(/[&<>"']/g, match => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[match]));
}

function renderStars(count) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += i <= count
            ? '<i class="fa-solid fa-star"></i>'
            : '<i class="fa-regular fa-star"></i>';
    }
    return html;
}

function renderReviews(isNewAdded = false) {
    const reviews = getReviews();
    const list = document.getElementById('reviewsList');
    const avgEl = document.getElementById('avgRating');
    const totalEl = document.getElementById('totalReviews');
    const avgStarsEl = document.getElementById('avgStars');

    const totalScore = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avg = (totalScore / reviews.length).toFixed(1);

    avgEl.textContent = avg;
    totalEl.textContent = reviews.length;
    avgStarsEl.innerHTML = renderStars(Math.round(avg));

    list.innerHTML = reviews.map((review, index) => `
        <div class="review-card ${isNewAdded && index === 0 ? 'new-review' : ''}">
            <div class="review-top">
                <div class="reviewer-info">
                    <h4>${escapeHTML(review.name)}</h4>
                    ${review.item ? `<span class="reviewer-item"><i class="fa-solid fa-mug-hot"></i> ${escapeHTML(review.item)}</span>` : ''}
                </div>
                <div class="review-stars">${renderStars(review.rating)}</div>
            </div>
            <p class="review-msg">${escapeHTML(review.message)}</p>
            <span class="review-time">${escapeHTML(review.time)}</span>
        </div>
    `).join('');
}

function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

document.getElementById('feedbackForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('guestName').value.trim();
    const item = document.getElementById('favItem').value.trim();
    const rating = +ratingInput.value;
    const message = document.getElementById('guestMessage').value.trim();

    if (!name || !message) return;

    const now = new Date();
    const timeLabel = 'Just now • ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const reviews = getReviews();
    reviews.unshift({ name, item, rating, message, time: timeLabel });
    saveReviews(reviews);

    renderReviews(true);
    showToast();

    e.target.reset();
    ratingInput.value = 5;
    stars.forEach(s => s.classList.add('active'));
});

renderReviews();