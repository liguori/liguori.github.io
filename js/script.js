(() => {
    'use strict';

    const menu = document.querySelector('.navbar-collapse');
    const menuButton = document.querySelector('.navbar-toggle');
    const navLinks = [...document.querySelectorAll('#navs a')];
    const languageLinks = [...document.querySelectorAll('[data-set-language]')];
    const sections = [...document.querySelectorAll('[data-language]')];
    const topLink = document.querySelector('.scroll-top');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let menuAnimation;
    let language = new URLSearchParams(location.search).get('lang') === 'it' ? 'it' : 'en';

    function setLanguage(next, updateUrl) {
        const activeId = document.querySelector('#navs li.active a')?.getAttribute('href').slice(1);
        const preserveSection = updateUrl && next !== language && activeId && activeId !== 'home';
        language = next;
        document.documentElement.lang = next;
        document.querySelector('link[rel="canonical"]').href = next === 'it'
            ? 'https://liguori.github.io/?lang=it' : 'https://liguori.github.io/';
        document.querySelector('meta[name="description"]').content = next === 'it'
            ? 'Gianluigi Liguori - Cloud Solution Architect specializzato in Azure, AI, DevOps e GitHub.'
            : 'Gianluigi Liguori - Cloud Solution Architect specializing in Azure, AI, DevOps and GitHub.';
        sections.forEach(section => { section.hidden = section.dataset.language !== next; });
        document.querySelectorAll('[data-label="language"]').forEach(label => {
            label.textContent = next === 'it' ? 'Lingua:' : 'Language:';
        });
        document.querySelector('.skip-link').textContent = next === 'it' ? 'Vai al contenuto' : 'Skip to content';
        document.querySelector('.header-logo').setAttribute('aria-label', next === 'it' ? "Torna all'inizio" : 'Back to home');
        menuButton.querySelector('.sr-only').textContent = next === 'it' ? 'Apri o chiudi il menu' : 'Toggle navigation';
        topLink.setAttribute('aria-label', next === 'it' ? "Torna all'inizio" : 'Back to top');
        const names = next === 'it'
            ? ['Home', 'Info', 'Curriculum', 'Competenze', 'Lavoro', 'Contatti']
            : ['Home', 'About', 'Resume', 'Skill', 'Works', 'Contact'];
        navLinks.forEach((link, index) => { link.textContent = names[index]; });
        languageLinks.forEach(link => {
            if (link.dataset.setLanguage === next) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        if (updateUrl) {
            const url = new URL(location.href);
            if (next === 'it') url.searchParams.set('lang', 'it');
            else url.searchParams.delete('lang');
            history.replaceState(null, '', url);
        }
        if (preserveSection) {
            document.getElementById(next === 'it' ? `${activeId}-it` : activeId)
                .scrollIntoView({ behavior: 'instant', block: 'start' });
        }
        updateNavigation();
    }

    function setMenu(open, animate = true) {
        if (menuAnimation) menuAnimation.cancel();
        menuButton.setAttribute('aria-expanded', String(open));
        if (!animate || reducedMotion.matches || !menu.animate) {
            menu.classList.toggle('in', open);
            return;
        }
        menu.classList.add('in');
        const height = menu.scrollHeight;
        menuAnimation = menu.animate(
            [{ height: open ? '0px' : `${height}px`, overflow: 'hidden' },
             { height: open ? `${height}px` : '0px', overflow: 'hidden' }],
            { duration: 250, easing: 'ease' }
        );
        menuAnimation.onfinish = () => {
            menu.classList.toggle('in', open);
            menuAnimation = null;
        };
    }

    languageLinks.forEach(link => link.addEventListener('click', event => {
        event.preventDefault();
        setLanguage(link.dataset.setLanguage, true);
        setMenu(false, false);
    }));

    menuButton.addEventListener('click', () => {
        setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        const id = link.getAttribute('href').slice(1);
        if (!id && !link.classList.contains('scroll-top')) return;
        const translatedId = language === 'it' && id && id !== 'home' && !id.endsWith('-it')
            ? `${id}-it` : id;
        const target = document.getElementById(translatedId);
        if (id && !target) return;
        event.preventDefault();
        setMenu(false, false);
        const top = target ? target.getBoundingClientRect().top + window.scrollY : 0;
        window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        if (id) history.replaceState(null, '', `#${id.replace(/-it$/, '')}`);
    });

    function updateNavigation() {
        const position = window.innerHeight * 0.25;
        let current = 'home';
        for (const id of ['about', 'resume', 'skills', 'wprocess', 'contact']) {
            const section = document.getElementById(language === 'it' ? `${id}-it` : id);
            if (section.getBoundingClientRect().top <= position) current = id;
        }
        navLinks.forEach(link => {
            link.parentElement.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
        topLink.classList.toggle('visible', window.scrollY > 400);
    }

    window.addEventListener('scroll', updateNavigation, { passive: true });
    window.addEventListener('popstate', () => setLanguage(new URLSearchParams(location.search).get('lang') === 'it' ? 'it' : 'en', false));
    function scrollToAnchor() {
        if (!location.hash) return;
        const id = location.hash.slice(1).replace(/-it$/, '');
        const target = document.getElementById(language === 'it' && id !== 'home' ? `${id}-it` : id);
        if (target) target.scrollIntoView({ behavior: 'instant' });
    }
    window.addEventListener('hashchange', scrollToAnchor);
    setLanguage(language, false);
    if (location.hash) {
        const restoreAnchor = () => setTimeout(scrollToAnchor, 0);
        if (document.readyState === 'complete') restoreAnchor();
        else window.addEventListener('load', restoreAnchor, { once: true });
    }
})();
