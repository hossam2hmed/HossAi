// --- FREE TRIAL SERVICE LOGIC ---

// Configuration (Should be moved to ENV in production)
const TELEGRAM_BOT_TOKEN = '8354324701:AAEVK6mBnFkacfRIycRpnomFLcxECCNa8iw';
const TELEGRAM_CHAT_ID = '6101247432'; // تم الضبط بنجاح ✅

function showFreeTrialForm() {
    const section = document.getElementById('free-trial-section');
    section.classList.remove('hidden');
    section.scrollIntoView({ behavior: 'smooth' });
}

async function handleFreeTrialSubmit(event) {
    event.preventDefault();

    const username = document.getElementById('instaUsername').value.trim();
    const quantity = document.getElementById('followerCount').value;
    const btn = document.getElementById('submitOrderBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');
    const statusDiv = document.getElementById('orderStatus');

    // 1. Validation
    if (!username) {
        showStatus('يرجى إدخال اسم المستخدم', 'error');
        return;
    }
    if (username.includes(' ')) {
        showStatus('اسم المستخدم لا يجب أن يحتوي على مسافات', 'error');
        return;
    }
    if (quantity > 100) {
        showStatus('الحد الأقصى هو 100 متابع', 'error');
        return;
    }

    // 2. Rate Limiting (1 request per 24h per IP/Browser)
    const lastOrder = localStorage.getItem('last_free_order');
    const now = new Date().getTime();
    if (lastOrder && (now - lastOrder) < 24 * 60 * 60 * 1000) {
        const hoursLeft = Math.ceil((24 * 60 * 60 * 1000 - (now - lastOrder)) / (1000 * 60 * 60));
        showStatus(`لقد استفدت من العرض بالفعل. يمكنك المحاولة مرة أخرى بعد ${hoursLeft} ساعة.`, 'error');
        return;
    }

    // 3. Processing Order
    setLoading(true);
    const orderId = 'HF-' + Math.floor(100000 + Math.random() * 900000);
    const date = new Date().toLocaleString('ar-EG');

    try {
        // Send Telegram Notification
        await sendTelegramNotification(username, quantity, orderId, date);

        // Save to LocalStorage (Simulation of DB)
        localStorage.setItem('last_free_order', now);

        // Success Simulation
        showStatus(`تم استلام طلبك بنجاح! رقم الطلب: ${orderId}. الحالة: Processing`, 'success');

        // Simulate Status Change
        setTimeout(() => {
            showStatus(`تحديث الطلب ${orderId}: الحالة الآن Completed ✅`, 'success');
        }, 10000);

    } catch (error) {
        console.error('Telegram Error:', error);
        showStatus('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة لاحقاً.', 'error');
    } finally {
        setLoading(false);
    }
}

async function sendTelegramNotification(username, quantity, orderId, date) {
    const message = `📢 New Instagram Order\n\n👤 Username: ${username}\n🔢 Quantity: ${quantity}\n💰 Price: Free\n🆔 Order ID: ${orderId}\n⏰ Time: ${date}`;

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
        })
    });

    if (!response.ok) throw new Error('Failed to send Telegram message');
}

function showStatus(msg, type) {
    const statusDiv = document.getElementById('orderStatus');
    statusDiv.textContent = msg;
    statusDiv.className = `order-status status-${type}`;
    statusDiv.classList.remove('hidden');
}

function setLoading(isLoading) {
    const btn = document.getElementById('submitOrderBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');

    if (isLoading) {
        btn.disabled = true;
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
    } else {
        btn.disabled = false;
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}

// --- EXISTING SCRIPTS ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Add some basic styling for mobile menu visibility
            if (navLinks.classList.contains('active')) {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '80px';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'var(--dark-bg)';
                navLinks.style.padding = '20px';
                navLinks.style.borderBottom = '1px solid var(--glass-border)';
            } else {
                navLinks.style.display = 'none';
            }
        });
    }

    // 2. Counter Animation
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // The lower the slower

    const startCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;

                // Lower inc means smoother animation
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 1);
                } else {
                    counter.innerText = target.toLocaleString();
                }
            };
            updateCount();
        });
    };

    // Intersection Observer to start counters when visible
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startCounters();
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const statsSection = document.querySelector('.hero-stats');
    if (statsSection) {
        observer.observe(statsSection);
    }

    // 3. Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
                // Close mobile menu if open
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    navLinks.style.display = 'none';
                }
            }
        });
    });

    // 4. Navbar Background Change on Scroll
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(15, 23, 42, 0.95)';
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
        } else {
            navbar.style.background = 'rgba(15, 23, 42, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });
});
