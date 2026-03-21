// codeacode — Main Script

// ── Hero Particle Mesh Animation ──
(function () {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const section = document.getElementById('heroSection');

    let width, height;
    let particles = [];
    let mouse = { x: -9999, y: -9999 };
    let animationId;

    // Config
    const isMobile = window.innerWidth < 768;
    const PARTICLE_COUNT = isMobile ? 40 : 80;
    const CONNECTION_DISTANCE = isMobile ? 100 : 150;
    const MOUSE_RADIUS = 200;
    const PARTICLE_SIZE_MIN = 1;
    const PARTICLE_SIZE_MAX = 2.5;

    // Colors (indigo/purple palette)
    const COLORS = [
        { r: 99, g: 102, b: 241 },   // indigo-500
        { r: 129, g: 140, b: 248 },   // indigo-400
        { r: 168, g: 85, b: 247 },    // purple-500
        { r: 192, g: 132, b: 252 },   // purple-400
        { r: 199, g: 210, b: 254 },   // indigo-200
    ];

    function resize() {
        const rect = section.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.scale(dpr, dpr);
    }

    class Particle {
        constructor() {
            this.reset();
        }

        reset() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 0.4;
            this.vy = (Math.random() - 0.5) * 0.4;
            this.size = PARTICLE_SIZE_MIN + Math.random() * (PARTICLE_SIZE_MAX - PARTICLE_SIZE_MIN);
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
            this.baseAlpha = 0.3 + Math.random() * 0.4;
            this.alpha = this.baseAlpha;
            // Organic floating
            this.angle = Math.random() * Math.PI * 2;
            this.angleSpeed = (Math.random() - 0.5) * 0.005;
            this.floatAmplitude = 0.2 + Math.random() * 0.3;
        }

        update() {
            // Organic floating motion
            this.angle += this.angleSpeed;
            this.x += this.vx + Math.sin(this.angle) * this.floatAmplitude;
            this.y += this.vy + Math.cos(this.angle * 0.7) * this.floatAmplitude;

            // Wrap around edges
            if (this.x < -10) this.x = width + 10;
            if (this.x > width + 10) this.x = -10;
            if (this.y < -10) this.y = height + 10;
            if (this.y > height + 10) this.y = -10;

            // Mouse interaction — glow near cursor
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < MOUSE_RADIUS) {
                const force = (1 - dist / MOUSE_RADIUS) * 0.015;
                this.vx += dx * force;
                this.vy += dy * force;
                this.alpha = this.baseAlpha + (1 - dist / MOUSE_RADIUS) * 0.5;
            } else {
                this.alpha += (this.baseAlpha - this.alpha) * 0.05;
            }

            // Damping
            this.vx *= 0.99;
            this.vy *= 0.99;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`;
            ctx.fill();
        }
    }

    function init() {
        resize();
        particles = [];
        for (let i = 0; i < PARTICLE_COUNT; i++) {
            particles.push(new Particle());
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < CONNECTION_DISTANCE) {
                    const opacity = (1 - dist / CONNECTION_DISTANCE) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }

        // Draw connections to mouse
        if (mouse.x > -9000) {
            for (let i = 0; i < particles.length; i++) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < MOUSE_RADIUS) {
                    const opacity = (1 - dist / MOUSE_RADIUS) * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(129, 140, 248, ${opacity})`;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        drawConnections();

        animationId = requestAnimationFrame(animate);
    }

    // Mouse tracking relative to the hero section
    section.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    section.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });


    // Resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resize();
            // Reposition particles that are out of bounds
            particles.forEach(p => {
                if (p.x > width) p.x = Math.random() * width;
                if (p.y > height) p.y = Math.random() * height;
            });
        }, 200);
    });

    // Pause animation when section is not visible
    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                if (!animationId) animate();
            } else {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        });
    }, { threshold: 0.1 });

    heroObserver.observe(section);

    init();
    animate();
})();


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
        .then(async response => {
            const btn = document.getElementById('submitBtn');
            const btnText = document.getElementById('btnText');
            
            btn.classList.remove('loading');
            btnText.textContent = 'Enviar Propuesta';

            const toast = document.getElementById('toast');

            if (response.ok) {
                // Éxito
                toast.textContent = '✓ Mensaje enviado correctamente';
                toast.style.background = '#6366f1'; // Indigo
                toast.classList.add('show');
                setTimeout(() => toast.classList.remove('show'), 4000);
                
                // Reset form
                form.reset();
            } else {
                // Falló, tratamos de sacar el JSON
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || 'Error del servidor de correo.');
            }
        })
        .catch(error => {
            const btn = document.getElementById('submitBtn');
            const btnText = document.getElementById('btnText');

            btn.classList.remove('loading');
            btnText.textContent = 'Enviar Propuesta';

            const toast = document.getElementById('toast');
            toast.textContent = '✕ ' + (error.message || 'Error al enviar. Intenta de nuevo.');
            toast.style.background = '#ef4444'; // Red
            toast.classList.add('show');
            setTimeout(() => {
                toast.classList.remove('show');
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

// ── Launch Rocket on Page Load ──
window.addEventListener('load', () => {
    const rocket = document.getElementById('launchRocket');
    if (!rocket) return;

    // Small delay so user sees the page first
    setTimeout(() => {
        rocket.classList.add('flying');

        // When animation ends → flash + hide
        rocket.addEventListener('animationend', function handler(e) {
            // Only respond to the main rocketLaunch animation
            if (e.animationName !== 'rocketLaunch') return;
            rocket.removeEventListener('animationend', handler);

            // Create screen flash
            const flash = document.createElement('div');
            flash.className = 'launch-flash';
            document.body.appendChild(flash);
            setTimeout(() => flash.remove(), 1000);

            // Hide rocket
            rocket.classList.add('done');
        });
    }, 300);
});
