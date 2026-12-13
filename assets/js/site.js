(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var nav = document.getElementById('navbar');
    var menu = document.getElementById('navMenu');
    var toggle = document.querySelector('.menu-toggle');

    /* ---------------- Mobile menu ---------------- */
    function setMenu(open) {
        if (!menu || !toggle) return;
        menu.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        var icon = toggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !open);
            icon.classList.toggle('fa-times', open);
        }
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            setMenu(!menu.classList.contains('active'));
        });
    }
    if (menu) {
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) setMenu(false);
        });
    }
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenu(false);
    });

    /* ---------------- Header on scroll (rAF throttled) ---------------- */
    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------------- Smooth in-page scrolling ---------------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var id = link.getAttribute('href');
            if (!id || id.length < 2) return;
            var target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({
                behavior: reduceMotion.matches ? 'auto' : 'smooth',
                block: 'start'
            });
            if (history.pushState) history.pushState(null, '', id);
        });
    });

    /* ---------------- About section intro ---------------- */
    var aboutSection = document.getElementById('about');
    if (aboutSection) {
        function restartAnimations() {
            aboutSection.querySelectorAll('.animate-text, .animate-stat').forEach(function (el) {
                el.style.animation = 'none';
                void el.offsetHeight; /* force reflow */
                el.style.animation = '';
            });
        }
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                if (entries[0].isIntersecting) {
                    aboutSection.classList.add('visible');
                    if (!reduceMotion.matches) restartAnimations();
                }
            }, { threshold: 0.2 }).observe(aboutSection);
        } else {
            aboutSection.classList.add('visible');
        }
        if (!reduceMotion.matches) setTimeout(restartAnimations, 500);
    }

    /* ---------------- Resume availability ---------------- */
    (function checkResume() {
        var resumePath = 'assets/Arnesh_Resume.pdf';
        var heroLink = document.getElementById('downloadResumeHero');
        var contactLink = document.getElementById('downloadResumeContact');
        if (!heroLink && !contactLink) return;

        fetch(resumePath, { method: 'HEAD' })
            .then(function (res) {
                if (!res.ok) {
                    if (heroLink) heroLink.style.display = 'none';
                    if (contactLink) contactLink.style.display = 'none';
                } else {
                    if (heroLink) heroLink.setAttribute('download', 'Arnesh_Karunagaran_Resume.pdf');
                    if (contactLink) contactLink.setAttribute('download', 'Arnesh_Karunagaran_Resume.pdf');
                }
            })
            .catch(function () {
                /* file:// preview — leave links as-is */
            });
    })();

    /* ---------------- Active nav link ---------------- */
    var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-menu a'));
    if ('IntersectionObserver' in window && sections.length && navLinks.length) {
        var ratios = {};

        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                ratios[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
            });

            var current = null;
            var best = 0;
            Object.keys(ratios).forEach(function (id) {
                if (ratios[id] > best) {
                    best = ratios[id];
                    current = id;
                }
            });

            navLinks.forEach(function (link) {
                var isActive = current && link.getAttribute('href') === '#' + current;
                link.classList.toggle('active', !!isActive);
                if (isActive) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }, { threshold: [0.15, 0.4, 0.7], rootMargin: '-80px 0px -40% 0px' });

        sections.forEach(function (section) { navObserver.observe(section); });
    }

    /* ---------------- Subtle shape parallax (desktop, motion-safe) ---------------- */
    if (!reduceMotion.matches && window.matchMedia('(pointer: fine)').matches) {
        var shapes = document.querySelectorAll('.shape');
        var shapeTick = false;
        window.addEventListener('mousemove', function (e) {
            if (shapeTick) return;
            shapeTick = true;
            requestAnimationFrame(function () {
                var x = e.clientX / window.innerWidth;
                var y = e.clientY / window.innerHeight;
                shapes.forEach(function (shape, index) {
                    var speed = (index + 1) * 30;
                    shape.style.transform = 'translate(' + (x - 0.5) * speed + 'px, ' + (y - 0.5) * speed + 'px)';
                });
                shapeTick = false;
            });
        }, { passive: true });
    }
})();
