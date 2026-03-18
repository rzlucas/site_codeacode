// codeacode — Main Script

// ── Scroll Reveal (IntersectionObserver) ──
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
});
revealElements.forEach(el => revealObserver.observe(el));

// ── Parallax Blobs on Mouse Move ──
const blob1 = document.getElementById('blob1');
const blob2 = document.getElementById('blob2');

document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;

    if (blob1) blob1.style.transform = `translate(${x * 30}px, ${y * 20}px)`;
    if (blob2) blob2.style.transform = `translate(${x * -20}px, ${y * -30}px)`;
});

// ── Mobile Menu Toggle ──
function toggleMobile() {
    const menu = document.getElementById('mobileMenu');
    const btn = document.getElementById('hamburgerBtn');
    menu.classList.toggle('open');
    btn.classList.toggle('active');
    document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
}

function closeMobile() {
    const menu = document.getElementById('mobileMenu');
    const btn = document.getElementById('hamburgerBtn');
    menu.classList.remove('open');
    btn.classList.remove('active');
    document.body.style.overflow = '';
}

// Close mobile menu on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMobile();
});

// ── Form Submit with Loading State ──
const form = document.getElementById('contactForm');
form.addEventListener('submit', function (e) {
    e.preventDefault();

    const btn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');

    btn.classList.add('loading');
    btnText.textContent = 'Enviando...';

    const formData = new FormData(form);

    fetch('enviar.php', {
        method: 'POST',
        body: formData
    })
        .then(response => {
            btn.classList.remove('loading');
            btnText.textContent = 'Enviar Propuesta';

            // Show toast
            const toast = document.getElementById('toast');
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 4000);

            // Reset form
            form.reset();
        })
        .catch(error => {
            btn.classList.remove('loading');
            btnText.textContent = 'Enviar Propuesta';

            const toast = document.getElementById('toast');
            toast.textContent = '✕ Error al enviar. Intenta de nuevo.';
            toast.style.background = '#ef4444';
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
                toast.textContent = '✓ Mensaje enviado correctamente';
                toast.style.background = '#6366f1';
            }, 4000);
        });
});

// ── Smooth scroll for anchor links ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
