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
  <div class="mobile-nav-wrapper" aria-label="Mobile navigation">
    <div class="mobile-nav-pill" role="tablist">
      <span class="mobile-nav-capsule" aria-hidden="true"></span>
      <a href="index.html" class="mobile-nav-item" data-page="index" role="tab" aria-label="Home">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>
        <span class="mobile-nav-label">Home</span>
      </a>
      <a href="about.html" class="mobile-nav-item" data-page="about" role="tab" aria-label="About">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>
        <span class="mobile-nav-label">About</span>
      </a>
      <a href="projects.html" class="mobile-nav-item" data-page="projects" role="tab" aria-label="Projects">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>
        <span class="mobile-nav-label">Projects</span>
      </a>
      <a href="contact.html" class="mobile-nav-item" data-page="contact" role="tab" aria-label="Contact">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
        <span class="mobile-nav-label">Contact</span>
      </a>
      <button type="button" class="mobile-nav-item mobile-more-btn" data-page="more" role="tab" aria-expanded="false" aria-label="More">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
        <span class="mobile-nav-label">More</span>
      </button>
    </div>
    <div class="mobile-more-menu" aria-hidden="true">
      <a href="skills.html" class="mobile-more-card" data-page="skills">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 9-4 3 4 3"/><path d="m16 9 4 3-4 3"/><path d="m13.5 7-3 10"/></svg>
        <span>Skills</span>
      </a>
      <a href="platforms.html" class="mobile-more-card" data-page="platforms">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><rect x="5" y="12" width="3" height="8" rx="1"/><rect x="10.5" y="6" width="3" height="14" rx="1"/><rect x="16" y="10" width="3" height="10" rx="1"/></svg>
        <span>Platforms</span>
      </a>
      <a href="globeperspectives.html" class="mobile-more-card" data-page="globeperspectives">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2h6c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z"/></svg>
        <span>Perspectives</span>
      </a>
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
        syncMobileActiveTab(targetName, true);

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
            const shouldShrink = currentY > 30;
            if (header.classList.contains('nav-shrunk') !== shouldShrink) {
                header.classList.toggle('nav-shrunk', shouldShrink);
            }
        }

        const scrollBtn = document.getElementById('scrollTopBtn');
        if (scrollBtn) {
            const isAtBottom = (window.innerHeight + currentY) >= (document.documentElement.scrollHeight - 10);
            if (scrollBtn.classList.contains('show') !== isAtBottom) {
                scrollBtn.classList.toggle('show', isAtBottom);
            }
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
        setupMobileNavbar();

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

        window.addEventListener('popstate', () => {
            syncMobileActiveTab(normalizePageName(window.location.pathname), true);
        });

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

    function triggerHaptic() {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try {
                navigator.vibrate(10);
            } catch (_) { /* ignore */ }
        }
    }

    function isReducedMotion() {
        return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function positionMobileCapsule(targetItem, animate = true) {
        const pill = document.querySelector('#navbar .mobile-nav-pill');
        const capsule = pill ? pill.querySelector('.mobile-nav-capsule') : null;
        if (!pill || !capsule || !targetItem) return;

        const reduced = isReducedMotion();
        const toLeft = targetItem.offsetLeft;
        const toWidth = targetItem.offsetWidth;

        if (!animate || reduced) {
            capsule.style.transition = 'none';
            capsule.style.left = `${toLeft}px`;
            capsule.style.width = `${toWidth}px`;
            capsule.classList.add('ready');
            void capsule.offsetWidth;
            capsule.style.transition = '';
            return;
        }

        capsule.classList.add('is-stretching');
        capsule.style.left = `${toLeft}px`;
        capsule.style.width = `${toWidth}px`;
        capsule.classList.add('ready');
        window.clearTimeout(capsule._stretchTimer);
        capsule._stretchTimer = setTimeout(() => {
            capsule.classList.remove('is-stretching');
        }, 280);
        window.clearTimeout(capsule._resyncTimer);
        window.clearTimeout(capsule._resyncFinalTimer);
        capsule._resyncTimer = setTimeout(() => {
            if (targetItem.isConnected) {
                capsule.style.left = `${targetItem.offsetLeft}px`;
                capsule.style.width = `${targetItem.offsetWidth}px`;
            }
        }, 160);
        capsule._resyncFinalTimer = setTimeout(() => {
            if (targetItem.isConnected) {
                capsule.style.left = `${targetItem.offsetLeft}px`;
                capsule.style.width = `${targetItem.offsetWidth}px`;
            }
        }, 320);
    }

    function syncMobileActiveTab(pageName, animate = true) {
        const pill = document.querySelector('#navbar .mobile-nav-pill');
        if (!pill) return;
        const morePages = new Set(['skills', 'platforms', 'globeperspectives']);
        const targetPage = morePages.has(pageName) ? 'more' : (pageName || 'index');

        const items = Array.from(pill.querySelectorAll('.mobile-nav-item'));
        let activeItem = null;
        items.forEach((item) => {
            const match = item.dataset.page === targetPage;
            item.classList.toggle('active', match);
            item.setAttribute('aria-selected', match ? 'true' : 'false');
            if (match) activeItem = item;
        });

        const moreCards = document.querySelectorAll('#navbar .mobile-more-card');
        moreCards.forEach((card) => {
            card.classList.toggle('active', card.dataset.page === pageName);
        });

        if (activeItem) {
            requestAnimationFrame(() => positionMobileCapsule(activeItem, animate));
        }
    }

    function setupMobileNavbar() {
        const pill = document.querySelector('#navbar .mobile-nav-pill');
        const capsule = pill ? pill.querySelector('.mobile-nav-capsule') : null;
        const moreBtn = pill ? pill.querySelector('.mobile-more-btn') : null;
        const moreMenu = document.querySelector('#navbar .mobile-more-menu');
        if (!pill || !capsule || pill.dataset.mobileInit === '1') return;
        pill.dataset.mobileInit = '1';

        const page = normalizePageName(window.location.pathname);
        syncMobileActiveTab(page, false);

        // iOS-style startup animation (once per session, after fonts & icons load)
        if (window.innerWidth <= 780) {
            const wrapper = document.querySelector('#navbar .mobile-nav-wrapper');
            const header = document.querySelector('#navbar .navbar');
            let alreadyPlayed = false;
            try {
                alreadyPlayed = sessionStorage.getItem('portfolio_mobile_startup_done') === '1';
            } catch (_) { /* ignore */ }

            if (!alreadyPlayed && wrapper && header) {
                const startAnim = () => {
                    try {
                        sessionStorage.setItem('portfolio_mobile_startup_done', '1');
                    } catch (_) { /* ignore */ }
                    if (isReducedMotion()) {
                        header.classList.add('is-mobile-reduced-fade');
                        setTimeout(() => header.classList.remove('is-mobile-reduced-fade'), 240);
                        return;
                    }
                    header.classList.add('is-mobile-startup');
                    setTimeout(() => {
                        header.classList.remove('is-mobile-startup');
                    }, 1250);
                };

                if (document.fonts && document.fonts.ready) {
                    document.fonts.ready.then(() => requestAnimationFrame(startAnim));
                } else {
                    requestAnimationFrame(startAnim);
                }
            }
        }

        function closeMoreMenu(restoreTab = true) {
            if (!moreMenu || !moreMenu.classList.contains('open')) return;
            moreMenu.classList.remove('open');
            moreMenu.setAttribute('aria-hidden', 'true');
            if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
            if (restoreTab) {
                syncMobileActiveTab(normalizePageName(window.location.pathname), true);
            }
        }

        function toggleMoreMenu() {
            if (!moreMenu || !moreBtn) return;
            const willOpen = !moreMenu.classList.contains('open');
            triggerHaptic();
            if (willOpen) {
                moreMenu.classList.add('open');
                moreMenu.setAttribute('aria-hidden', 'false');
                moreBtn.setAttribute('aria-expanded', 'true');
                pill.querySelectorAll('.mobile-nav-item').forEach((el) => {
                    el.classList.toggle('active', el === moreBtn);
                });
                requestAnimationFrame(() => positionMobileCapsule(moreBtn, true));
            } else {
                closeMoreMenu(true);
            }
        }

        if (moreBtn) {
            moreBtn.addEventListener('click', (e) => {
                if (pill.dataset.justDragged === 'true') {
                    e.preventDefault();
                    return;
                }
                e.stopPropagation();
                toggleMoreMenu();
            });
        }

        document.addEventListener('click', (e) => {
            if (moreMenu && moreMenu.classList.contains('open')) {
                const wrapper = document.querySelector('#navbar .mobile-nav-wrapper');
                if (wrapper && !wrapper.contains(e.target)) {
                    closeMoreMenu(true);
                }
            }
        });

        // Smooth-scroll on click for in-page sections or current page top
        pill.querySelectorAll('a.mobile-nav-item').forEach((link) => {
            link.addEventListener('click', (e) => {
                if (pill.dataset.justDragged === 'true') {
                    e.preventDefault();
                    return;
                }
                triggerHaptic();
                closeMoreMenu(false);
                const href = link.getAttribute('href') || '';
                const targetPage = link.dataset.page;
                syncMobileActiveTab(targetPage, true);
                const current = normalizePageName(window.location.pathname);
                if (href.startsWith('#')) {
                    const sec = document.querySelector(href);
                    if (sec) {
                        e.preventDefault();
                        sec.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth' });
                    }
                } else if (targetPage === current) {
                    window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
                }
            });
        });

        if (moreMenu) {
            moreMenu.querySelectorAll('a.mobile-more-card').forEach((card) => {
                card.addEventListener('click', () => {
                    triggerHaptic();
                    syncMobileActiveTab(card.dataset.page, true);
                    closeMoreMenu(false);
                });
            });
        }

        // Press-and-hold (1.15x scale + brighten glass) & Drag-across-pill
        let holdTimer = null;
        let heldItem = null;
        let isDragging = false;
        let startX = 0;
        let pointerId = null;

        function clearHold() {
            clearTimeout(holdTimer);
            holdTimer = null;
            if (heldItem) {
                heldItem.classList.remove('is-holding');
                heldItem = null;
            }
            pill.classList.remove('is-bright');
        }

        function findNearestItem(clientX) {
            const items = Array.from(pill.querySelectorAll('.mobile-nav-item'));
            let best = items[0];
            let bestDist = Infinity;
            items.forEach((item) => {
                const r = item.getBoundingClientRect();
                const center = r.left + r.width / 2;
                const dist = Math.abs(clientX - center);
                if (dist < bestDist) {
                    bestDist = dist;
                    best = item;
                }
            });
            return best;
        }

        pill.addEventListener('pointerdown', (e) => {
            if (window.innerWidth > 780) return;
            const item = e.target.closest('.mobile-nav-item');
            if (!item) return;
            pointerId = e.pointerId;
            startX = e.clientX;
            isDragging = false;
            pill.dataset.justDragged = 'false';

            holdTimer = setTimeout(() => {
                if (!isDragging && !isReducedMotion()) {
                    heldItem = item;
                    item.classList.add('is-holding');
                    pill.classList.add('is-bright');
                    triggerHaptic();
                }
            }, 150);
        });

        let dragRaf = 0;

        pill.addEventListener('pointermove', (e) => {
            if (pointerId === null || e.pointerId !== pointerId) return;
            const clientX = e.clientX;
            const dx = clientX - startX;
            if (!isDragging && Math.abs(dx) > 8) {
                isDragging = true;
                clearHold();
                capsule.classList.add('is-dragging');
                if (pill.setPointerCapture) {
                    try { pill.setPointerCapture(pointerId); } catch (_) { /* ignore */ }
                }
            }
            if (isDragging) {
                if (dragRaf) cancelAnimationFrame(dragRaf);
                dragRaf = requestAnimationFrame(() => {
                    dragRaf = 0;
                    const pillRect = pill.getBoundingClientRect();
                    const capWidth = capsule.offsetWidth || 44;
                    const minLeft = 5;
                    const maxLeft = Math.max(minLeft, pillRect.width - capWidth - 5);
                    const relX = clientX - pillRect.left - capWidth / 2;
                    const clamped = Math.max(minLeft, Math.min(maxLeft, relX));
                    capsule.style.left = `${clamped}px`;

                    const nearest = findNearestItem(clientX);
                    if (nearest) {
                        pill.querySelectorAll('.mobile-nav-item').forEach((el) => {
                            el.classList.toggle('active', el === nearest);
                        });
                    }
                });
            }
        });

        function endPointer(e) {
            if (pointerId === null || e.pointerId !== pointerId) return;
            clearHold();
            if (isDragging) {
                isDragging = false;
                capsule.classList.remove('is-dragging');
                pill.dataset.justDragged = 'true';
                setTimeout(() => { pill.dataset.justDragged = 'false'; }, 80);

                const nearest = findNearestItem(e.clientX);
                if (nearest) {
                    triggerHaptic();
                    if (nearest === moreBtn) {
                        toggleMoreMenu();
                    } else if (nearest.tagName === 'A') {
                        pill.dataset.justDragged = 'false';
                        nearest.click();
                    }
                }
            }
            pointerId = null;
        }

        pill.addEventListener('pointerup', endPointer);
        pill.addEventListener('pointercancel', endPointer);

        // Weather chip tap: press-scale + small glass tooltip with condition
        const weatherEl = document.getElementById('nav-weather');
        if (weatherEl) {
            let tooltipEl = weatherEl.querySelector('.mobile-weather-tooltip');
            if (!tooltipEl) {
                tooltipEl = document.createElement('div');
                tooltipEl.className = 'mobile-weather-tooltip';
                weatherEl.appendChild(tooltipEl);
            }
            let tipTimer = null;
            weatherEl.addEventListener('click', (e) => {
                e.stopPropagation();
                triggerHaptic();
                weatherEl.classList.add('is-tapped');
                setTimeout(() => weatherEl.classList.remove('is-tapped'), 180);

                const cond =
                    weatherEl.getAttribute('data-tooltip') ||
                    weatherEl.getAttribute('aria-label') ||
                    (weatherEl.querySelector('.weather-label') && weatherEl.querySelector('.weather-label').textContent) ||
                    'Current Weather';
                tooltipEl.textContent = cond;
                tooltipEl.classList.add('show');
                clearTimeout(tipTimer);
                tipTimer = setTimeout(() => tooltipEl.classList.remove('show'), 2200);
            });
        }

        // IntersectionObserver for in-page sections
        if ('IntersectionObserver' in window) {
            const sectionIds = ['home', 'projects', 'about', 'contact', 'skills', 'platforms', 'perspectives'];
            const observed = sectionIds
                .map((id) => document.getElementById(id))
                .filter(Boolean);
            if (observed.length > 0) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            const id = entry.target.id;
                            const mapped = id === 'home' ? 'index' : id === 'perspectives' ? 'globeperspectives' : id;
                            syncMobileActiveTab(mapped, true);
                        }
                    });
                }, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });
                observed.forEach((sec) => observer.observe(sec));
            }
        }

        window.addEventListener('popstate', () => {
            syncMobileActiveTab(normalizePageName(window.location.pathname), true);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 780) {
                const active = pill.querySelector('.mobile-nav-item.active');
                if (active) positionMobileCapsule(active, false);
            }
        });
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
