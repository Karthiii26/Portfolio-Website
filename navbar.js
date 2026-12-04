function toggleMenu() {
    const menu = document.querySelector('.menu');
    if (menu) menu.classList.toggle('active');
}

const ASSET_VERSION = '29.0';

const NAVBAR_HTML = `
<header class="navbar">
  <div class="logo">Portfolio</div>
  <div class="main-nav-container">
    <nav>
      <span class="nav-pill" aria-hidden="true"></span>
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
      <a href="skills.html">Skills</a>
      <a href="projects.html">Projects</a>
      <a href="globeperspectives.html">Perspectives</a>
      <a href="platforms.html">Platforms</a>
      <a href="contact.html">Contact</a>
    </nav>

    <div class="nav-right">
      <div id="nav-weather" class="weather-widget"></div>

      <div class="hamburger">
        <img src="photos/menu.svg" alt="hamburger" height="20px" width="20px" onclick="toggleMenu()">
        <div class="menu">
          <a href="index.html">Home</a>
          <a href="about.html">About</a>
          <a href="skills.html">Skills</a>
          <a href="projects.html">Projects</a>
          <a href="globeperspectives.html">Perspectives</a>
          <a href="platforms.html">Platforms</a>
          <a href="contact.html">Contact</a>
        </div>
      </div>
    </div>
  </div>
  <div id="scrollTopBtn" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round">
      <path d="m18 15-6-6-6 6" />
    </svg>
  </div>
</header>`;

(function initNavbarAndRouter() {
    const pageCache = new Map();
    const warmedCss = new Set();
    const spaCleanups = [];
    let activeNavId = 0;
    let currentPageName = '';
    let scrollTicking = false;
    let progressEl = null;
    let progressTimer = null;
    let isLiquidIntroActive = false;
    let cancelLiquidIntroFn = null;

    function getProgressBar() {
        if (!progressEl) {
            progressEl = document.createElement('div');
            progressEl.id = 'spa-progress';
            document.body.appendChild(progressEl);
        }
        return progressEl;
    }

    function startProgressDelayed() {
        clearTimeout(progressTimer);
        progressTimer = setTimeout(() => {
            const bar = getProgressBar();
            bar.classList.remove('done');
            bar.classList.add('active');
        }, 70);
    }

    function finishProgress() {
        clearTimeout(progressTimer);
        if (!progressEl) return;
        progressEl.classList.remove('active');
        progressEl.classList.add('done');
        setTimeout(() => {
            if (progressEl) progressEl.classList.remove('done');
        }, 220);
    }

    window.__spaRegisterCleanup = function registerSpaCleanup(fn) {
        if (typeof fn === 'function') {
            spaCleanups.push(fn);
        }
    };

    function runSpaCleanups() {
        while (spaCleanups.length > 0) {
            const fn = spaCleanups.pop();
            try {
                fn();
            } catch (_) { /* ignore cleanup errors */ }
        }
    }

    function normalizePageName(path) {
        const file = (path || '').split('/').pop().split('?')[0].split('#')[0];
        const name = file.replace(/\.html$/i, '');
        return name || 'index';
    }

    function isPageStylesheet(linkEl) {
        if (!linkEl || linkEl.rel !== 'stylesheet') return false;
        const href = linkEl.getAttribute('href') || '';
        if (!href) return false;
        if (href.includes('fonts.googleapis.com')) return false;
        if (/^navbar\.css(\?|$)/i.test(href) || /\/navbar\.css(\?|$)/i.test(href)) return false;
        if (/^weather\.css(\?|$)/i.test(href) || /\/weather\.css(\?|$)/i.test(href)) return false;
        return true;
    }

    function measureNaturalNavWidth(nav) {
        if (!nav) return 0;
        const cs = getComputedStyle(nav);
        const padH = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
        const borderH = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0);
        const gap = parseFloat(cs.columnGap || cs.gap) || 0;
        const links = Array.from(nav.querySelectorAll('a'));
        const linksW = links.reduce((sum, a) => sum + a.offsetWidth, 0);
        const gapsW = Math.max(0, links.length - 1) * gap;
        return Math.ceil(padH + borderH + linksW + gapsW) + 2;
    }

    function positionPill(targetLink, animate = true) {
        const nav = document.querySelector('#navbar nav');
        const pill = nav ? nav.querySelector('.nav-pill') : null;
        if (!nav || !pill || !targetLink) return;
        if (window.innerWidth <= 780 || nav.offsetParent === null) return;

        const navWidth = nav.clientWidth;
        const toLeft = targetLink.offsetLeft;
        const toWidth = targetLink.offsetWidth;
        const toRight = Math.max(0, navWidth - (toLeft + toWidth));
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (!animate || reducedMotion) {
            pill.style.transition = 'none';
            pill.style.left = `${toLeft}px`;
            pill.style.right = `${toRight}px`;
            pill.classList.add('ready');
            void pill.offsetWidth;
            pill.style.transition = '';
            return;
        }

        const hasPositionedLeft = pill.style.left !== '';
        const fromLeft = hasPositionedLeft ? pill.offsetLeft : toLeft;
        const movingRight = toLeft > fromLeft + 1;
        const movingLeft = toLeft < fromLeft - 1;

        if (movingRight) {
            pill.style.transition = [
                'right 0.58s cubic-bezier(0.22, 1, 0.36, 1) 0s',
                'left 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.06s',
                'opacity 0.38s ease 0s',
                'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0s'
            ].join(', ');
        } else if (movingLeft) {
            pill.style.transition = [
                'left 0.58s cubic-bezier(0.22, 1, 0.36, 1) 0s',
                'right 0.78s cubic-bezier(0.22, 1, 0.36, 1) 0.06s',
                'opacity 0.38s ease 0s',
                'transform 0.62s cubic-bezier(0.22, 1, 0.36, 1) 0s'
            ].join(', ');
        } else {
            pill.style.transition = '';
        }

        pill.style.left = `${toLeft}px`;
        pill.style.right = `${toRight}px`;
        pill.classList.add('ready');
    }

    function syncActiveLinks(activeName) {
        let activeDesktopLink = null;
        document.querySelectorAll('#navbar nav a, #navbar .menu a').forEach(link => {
            const isMatch = normalizePageName(link.getAttribute('href')) === activeName;
            link.classList.toggle('active', isMatch);
            if (isMatch && link.closest('nav')) {
                activeDesktopLink = link;
            }
        });
        return activeDesktopLink;
    }

    function wrapInitialSpaContent() {
        let spaContent = document.getElementById('spa-content');
        if (spaContent) return spaContent;

        spaContent = document.createElement('main');
        spaContent.id = 'spa-content';

        const persistentIds = new Set(['loader', 'navbar', 'weather-script']);
        const children = Array.from(document.body.childNodes);
        const navbarEl = document.getElementById('navbar');

        for (const node of children) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (persistentIds.has(node.id) || node.classList.contains('toast-container')) {
                    continue;
                }
            }
            spaContent.appendChild(node);
        }

        if (navbarEl && navbarEl.nextSibling) {
            document.body.insertBefore(spaContent, navbarEl.nextSibling);
        } else {
            document.body.appendChild(spaContent);
        }

        document.querySelectorAll('head link[rel="stylesheet"]').forEach(link => {
            if (isPageStylesheet(link)) {
                link.setAttribute('data-spa-page-css', 'true');
            }
        });

        return spaContent;
    }

    function isInternalPageUrl(url) {
        if (location.protocol === 'file:') return false;
        if (url.origin !== location.origin) return false;
        const p = url.pathname;
        return p === '/' || /\.html?$/i.test(p) || !/\.[a-z0-9]{2,6}$/i.test(p);
    }

    function warmStylesheetsFromHtml(html, baseHref) {
        const matches = html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/gi);
        for (const match of matches) {
            const href = match[1];
            if (!href || href.includes('fonts.googleapis.com')) continue;
            if (/navbar\.css|weather\.css/i.test(href)) continue;
            const cssUrl = new URL(href, baseHref).href;
            if (warmedCss.has(cssUrl)) continue;
            warmedCss.add(cssUrl);
            fetch(cssUrl, { credentials: 'same-origin' }).catch(() => {});
        }
    }

    function prefetchPage(href) {
        if (!href || location.protocol === 'file:') return Promise.resolve(null);
        const url = new URL(href, location.href);
        if (url.origin !== location.origin) return Promise.resolve(null);
        const key = url.pathname + url.search;
        if (pageCache.has(key)) return pageCache.get(key);

        const promise = fetch(url.href, { credentials: 'same-origin' })
            .then(res => {
                if (!res.ok) throw new Error(`Failed to fetch ${url.href}`);
                return res.text();
            })
            .then(html => {
                warmStylesheetsFromHtml(html, url.href);
                return html;
            })
            .catch(() => {
                pageCache.delete(key);
                return null;
            });

        pageCache.set(key, promise);
        return promise;
    }

    function swapPageStylesheets(doc, isCurrentNav) {
        const oldLinks = Array.from(document.querySelectorAll('head link[data-spa-page-css="true"]'));
        const nextHrefs = Array.from(doc.querySelectorAll('head link[rel="stylesheet"]'))
            .filter(isPageStylesheet)
            .map(l => l.getAttribute('href'));

        const oldHrefs = oldLinks.map(l => l.getAttribute('href'));
        const sameCss = nextHrefs.length === oldHrefs.length &&
            nextHrefs.every((h, idx) => h === oldHrefs[idx]);

        if (sameCss) return Promise.resolve(true);

        const navbarCssLink = document.querySelector('head link[rel="stylesheet"][href*="navbar.css"]');
        const newLinks = [];

        const loadPromises = nextHrefs.map(href => new Promise(resolve => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.setAttribute('data-spa-page-css', 'true');
            newLinks.push(link);

            let done = false;
            let timer = null;
            const finish = (ok) => {
                if (done) return;
                done = true;
                if (timer) clearTimeout(timer);
                resolve(ok);
            };
            link.addEventListener('load', () => finish(true), { once: true });
            link.addEventListener('error', () => finish(false), { once: true });
            timer = setTimeout(() => finish(Boolean(link.sheet)), 12000);

            if (navbarCssLink && navbarCssLink.parentNode === document.head) {
                document.head.insertBefore(link, navbarCssLink);
            } else {
                document.head.appendChild(link);
            }
        }));

        return Promise.all(loadPromises).then((results) => {
            const allOk = results.every(Boolean);
            if (!isCurrentNav() || !allOk) {
                newLinks.forEach(l => l.remove());
                return false;
            }
            oldLinks.forEach(old => old.remove());
            return true;
        });
    }

    function executePageScripts(doc, spaContent) {
        const externalScripts = Array.from(doc.querySelectorAll('script[src]')).filter(s => {
            const src = s.getAttribute('src') || '';
            return !src.includes('navbar.js') && !src.includes('weather.js');
        });

        const inlineScripts = Array.from(doc.querySelectorAll('body script:not([src])'));

        for (const oldScript of inlineScripts) {
            const code = oldScript.textContent || '';
            if (!code.trim()) continue;
            const script = document.createElement('script');
            script.textContent = code;
            spaContent.appendChild(script);
        }

        for (const ext of externalScripts) {
            const src = ext.getAttribute('src') || '';
            if (src.includes('platforms.js') && typeof window.initPlatformsPage === 'function') {
                window.initPlatformsPage();
            } else {
                const script = document.createElement('script');
                script.src = src;
                script.defer = true;
                spaContent.appendChild(script);
            }
        }
    }

    async function navigateTo(targetHref, { pushState = true } = {}) {
        const url = new URL(targetHref, location.href);
        const targetName = normalizePageName(url.pathname);

        const menu = document.querySelector('.menu');
        if (menu) menu.classList.remove('active');

        if (isLiquidIntroActive && typeof cancelLiquidIntroFn === 'function') {
            cancelLiquidIntroFn(false);
        }

        const spaContent = wrapInitialSpaContent();

        if (targetName === currentPageName && url.hash === '') {
            if (spaContent.classList.contains('spa-leaving')) {
                ++activeNavId;
                spaContent.classList.remove('spa-leaving');
                finishProgress();
                const currentActive = syncActiveLinks(currentPageName);
                if (currentActive) positionPill(currentActive, true);
            } else if (window.scrollY > 20) {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }

        const navId = ++activeNavId;

        const activeLink = syncActiveLinks(targetName);
        if (activeLink) {
            positionPill(activeLink, true);
        }

        spaContent.classList.remove('spa-entering');
        spaContent.classList.add('spa-leaving');
        startProgressDelayed();

        const waitFade = new Promise(resolve => setTimeout(resolve, 210));
        const [html] = await Promise.all([prefetchPage(url.href), waitFade]);

        if (navId !== activeNavId) return;

        if (!html) {
            spaContent.classList.remove('spa-leaving');
            finishProgress();
            window.location.href = url.href;
            return;
        }

        const parsed = new DOMParser().parseFromString(html, 'text/html');
        const cssOk = await swapPageStylesheets(parsed, () => navId === activeNavId);

        if (navId !== activeNavId) return;

        if (!cssOk) {
            spaContent.classList.remove('spa-leaving');
            finishProgress();
            if (navigator.onLine) {
                window.location.href = url.href;
            } else {
                const prevActive = syncActiveLinks(currentPageName);
                if (prevActive) positionPill(prevActive, true);
                if (typeof window.showToast === 'function') {
                    window.showToast('Offline or slow connection — staying on current page', 3000);
                }
            }
            return;
        }

        runSpaCleanups();

        document.body.className = '';
        document.body.style.overflow = '';

        const header = document.querySelector('#navbar .navbar');
        if (header) header.classList.remove('nav-shrunk');

        spaContent.classList.remove('spa-leaving', 'spa-entering');
        spaContent.innerHTML = '';
        const skipIds = new Set(['loader', 'navbar', 'weather-script']);
        for (const node of Array.from(parsed.body.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (skipIds.has(node.id) || node.classList.contains('toast-container')) continue;
                if (node.tagName === 'SCRIPT') continue;
            }
            spaContent.appendChild(document.importNode(node, true));
        }

        document.title = parsed.title || document.title;
        currentPageName = targetName;

        if (pushState) {
            history.pushState({ url: url.href }, document.title, url.href);
        }

        window.scrollTo(0, 0);
        finishProgress();

        void spaContent.offsetWidth;
        spaContent.classList.add('spa-entering');
        document.body.classList.add('page-ready', 'loaded');
        executePageScripts(parsed, spaContent);
    }

    function setupSpaRouting() {
        document.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            const link = e.target.closest('a[href]');
            if (!link) return;
            if (link.hasAttribute('download') || link.target === '_blank') return;

            const rawHref = link.getAttribute('href');
            if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;

            const url = new URL(link.href, location.href);
            if (!isInternalPageUrl(url)) return;

            e.preventDefault();
            navigateTo(url.href, { pushState: true });
        });

        const prefetchHandler = (e) => {
            const link = e.target.closest('#navbar a[href], #spa-content a[href]');
            if (!link) return;
            const rawHref = link.getAttribute('href');
            if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:')) return;
            const url = new URL(link.href, location.href);
            if (isInternalPageUrl(url)) {
                prefetchPage(url.href);
            }
        };

        document.addEventListener('mouseover', prefetchHandler, { passive: true });
        document.addEventListener('touchstart', prefetchHandler, { passive: true });

        window.addEventListener('popstate', () => {
            navigateTo(location.href, { pushState: false });
        });
    }

    function prefetchNavPagesIdle() {
        const links = Array.from(document.querySelectorAll('#navbar nav a'));
        const run = () => {
            links.forEach(link => {
                if (normalizePageName(link.getAttribute('href')) !== currentPageName) {
                    prefetchPage(link.href);
                }
            });
        };
        if ('requestIdleCallback' in window) {
            requestIdleCallback(run, { timeout: 1500 });
        } else {
            setTimeout(run, 600);
        }
    }

    function updateScrollEffects() {
        scrollTicking = false;
        const currentY = window.scrollY || 0;
        const header = document.querySelector('#navbar .navbar');

        if (header) {
            header.classList.toggle('nav-shrunk', currentY > 30);
        }

        const scrollBtn = document.getElementById('scrollTopBtn');
        if (scrollBtn) {
            const isAtBottom = (window.innerHeight + currentY) >= (document.documentElement.scrollHeight - 10);
            scrollBtn.classList.toggle('show', isAtBottom);
        }
    }

    function runHomeLiquidIntro(header, activeLink) {
        const nav = header ? header.querySelector('nav') : null;
        const pill = nav ? nav.querySelector('.nav-pill') : null;
        const isDesktop = window.innerWidth > 780 && nav && nav.offsetParent !== null;

        let pillTimer = null;
        let cleanupTimer = null;
        let raf1 = 0;
        let raf2 = 0;

        isLiquidIntroActive = true;

        if (isDesktop) {
            const fullNavWidth = Math.ceil(nav.getBoundingClientRect().width) + 2;
            nav.style.setProperty('--intro-nav-target-width', `${fullNavWidth}px`);
        }

        header.classList.add('is-liquid-intro');
        void header.offsetWidth;

        const finishIntroClasses = () => {
            header.classList.remove('is-liquid-intro', 'is-liquid-intro-active');
            if (nav) {
                nav.style.removeProperty('--intro-nav-target-width');
            }
            isLiquidIntroActive = false;
            cancelLiquidIntroFn = null;
        };

        cancelLiquidIntroFn = (snapToActive = true) => {
            if (raf1) cancelAnimationFrame(raf1);
            if (raf2) cancelAnimationFrame(raf2);
            clearTimeout(pillTimer);
            clearTimeout(cleanupTimer);
            finishIntroClasses();
            const currentActive = document.querySelector('#navbar nav a.active') || activeLink;
            if (currentActive && (snapToActive || !pill || !pill.classList.contains('ready'))) {
                positionPill(currentActive, false);
            }
        };

        raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(() => {
                if (!isLiquidIntroActive) return;
                header.classList.add('is-liquid-intro-active');
            });
        });

        pillTimer = setTimeout(() => {
            if (!isLiquidIntroActive || !nav || !pill || !activeLink) return;
            if (window.innerWidth <= 780 || nav.offsetParent === null) return;

            const links = nav.querySelectorAll('a');
            const seedLink = links[2] || activeLink;
            if (seedLink && seedLink !== activeLink) {
                const navW = nav.clientWidth;
                const sLeft = seedLink.offsetLeft;
                const sRight = Math.max(0, navW - (sLeft + seedLink.offsetWidth));
                pill.style.transition = 'none';
                pill.style.left = `${sLeft}px`;
                pill.style.right = `${sRight}px`;
                void pill.offsetWidth;
                pill.style.transition = '';
            }
            positionPill(activeLink, true);
        }, 980);

        cleanupTimer = setTimeout(() => {
            if (!isLiquidIntroActive) return;
            finishIntroClasses();
            const currentActive = document.querySelector('#navbar nav a.active') || activeLink;
            if (currentActive) {
                positionPill(currentActive, false);
            }
        }, 1820);
    }

    function loadNavbar() {
        const navContainer = document.getElementById('navbar');
        if (!navContainer) return;

        navContainer.innerHTML = NAVBAR_HTML;
        wrapInitialSpaContent();

        currentPageName = normalizePageName(location.pathname);
        const activeLink = syncActiveLinks(currentPageName);
        const header = navContainer.querySelector('.navbar');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (currentPageName === 'index' && header && !reducedMotion) {
            runHomeLiquidIntro(header, activeLink);
        } else if (activeLink) {
            positionPill(activeLink, false);
        }

        setupSpaRouting();

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                const nav = document.querySelector('#navbar nav');
                if (isLiquidIntroActive) {
                    if (nav && window.innerWidth > 780 && nav.offsetParent !== null) {
                        const updatedWidth = measureNaturalNavWidth(nav);
                        if (updatedWidth > 0) {
                            nav.style.setProperty('--intro-nav-target-width', `${updatedWidth}px`);
                        }
                    }
                    return;
                }
                const currentActive = document.querySelector('#navbar nav a.active');
                if (currentActive) positionPill(currentActive, false);
            });
        }

        window.addEventListener('load', () => {
            if (isLiquidIntroActive) return;
            const currentActive = document.querySelector('#navbar nav a.active');
            if (currentActive) positionPill(currentActive, false);
        }, { once: true });

        window.addEventListener('resize', () => {
            if (isLiquidIntroActive && typeof cancelLiquidIntroFn === 'function') {
                cancelLiquidIntroFn(true);
            }
            const currentActive = document.querySelector('#navbar nav a.active');
            if (currentActive) positionPill(currentActive, false);
        });

        let scrollBarTimer;
        window.addEventListener('scroll', () => {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(updateScrollEffects);
            }
            document.body.classList.add('is-scrolling');
            window.clearTimeout(scrollBarTimer);
            scrollBarTimer = setTimeout(() => {
                document.body.classList.remove('is-scrolling');
            }, 1000);
        }, { passive: true });

        if (typeof initWeatherAutomation === 'function') {
            initWeatherAutomation();
        }

        if (document.readyState === 'complete') {
            prefetchNavPagesIdle();
        } else {
            window.addEventListener('load', prefetchNavPagesIdle, { once: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadNavbar);
    } else {
        loadNavbar();
    }
})();

(function injectWeather() {
    function doInject() {
        if (!document.getElementById('weather-script') && document.body) {
            if (!document.querySelector('link[href^="weather.css"]')) {
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = 'weather.css?v=' + ASSET_VERSION;
                document.head.appendChild(link);
            }

            const script = document.createElement('script');
            script.id = 'weather-script';
            script.src = 'weather.js?v=' + ASSET_VERSION;
            script.defer = true;
            document.body.appendChild(script);
        }
    }

    if (document.body) {
        doInject();
    } else {
        document.addEventListener('DOMContentLoaded', doInject);
    }
})();

window.showToast = function(message, duration = 2500) {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.setProperty('--duration', `${duration}ms`);
    toast.innerHTML = `
        <div class="toast-loader"></div>
        <span>${message}</span>
        <div class="toast-progress"></div>
    `;
    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    setTimeout(() => {
        if (toast) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 700);
        }
    }, duration);
};
