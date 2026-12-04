(() => {
let isSyncing = false;
const PLATFORM_CACHE_TTL = 6 * 60 * 60 * 1000;

function initPlatformsPage() {
    if (!document.getElementById('leetcode-rating')) return;
    isSyncing = false;
    fetchLeetCode();
    fetchCodeChef();
    fetchCodeforces();
    setTimeout(checkAndShowToast, 600);
}

window.initPlatformsPage = initPlatformsPage;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlatformsPage);
} else {
    initPlatformsPage();
}

function checkAndShowToast() {
    const hasBeenShown = sessionStorage.getItem('platforms_toast_shown');
    
    const leetMissing = !getCachedPlatformData('leetcode_data');
    const chefMissing = !getCachedPlatformData('codechef_data');
    const forcesMissing = !getCachedPlatformData('codeforces_data');

    if (!hasBeenShown && (isSyncing || leetMissing || chefMissing || forcesMissing)) {
        if (typeof showToast === 'function') {
            showToast("Syncing coding profiles...", 3500);
        }
        sessionStorage.setItem('platforms_toast_shown', 'true');
    }
}

function tryParseJSON(str) {
    try {
        return JSON.parse(str);
    } catch (e) {
        return null;
    }
}

function getCachedPlatformData(key) {
    const cached = localStorage.getItem(key);
    if (!cached) return null;

    const data = tryParseJSON(cached);
    if (!data || !data.timestamp || Date.now() - data.timestamp > PLATFORM_CACHE_TTL) {
        localStorage.removeItem(key);
        return null;
    }

    return data.value;
}

function setCachedPlatformData(key, value) {
    localStorage.setItem(key, JSON.stringify({
        value,
        timestamp: Date.now()
    }));
}

async function fetchLeetCode() {
    const username = 'Karthii_26';
    const ratingEl = document.getElementById('leetcode-rating');
    const solvedEl = document.getElementById('leetcode-solved');

    const cached = getCachedPlatformData('leetcode_data');
    if (cached && typeof cached.totalSolved === 'number') {
        animateTextValue(solvedEl, 0, cached.totalSolved, " Problems Solved");
        if (typeof cached.contestRating === 'number') {
            animateValue(ratingEl, 0, Math.round(cached.contestRating));
        }
        return;
    }

    isSyncing = true;

    try {
        let totalSolved = null;
        let contestRating = null;

        try {
            const response = await fetch(`/api/leetcode?username=${encodeURIComponent(username)}`);
            if (!response.ok) throw new Error(`Primary LeetCode API returned ${response.status}`);
            const data = await response.json();

            if (data && typeof data.totalSolved === 'number') {
                totalSolved = data.totalSolved;
                contestRating = typeof data.contestRating === 'number' ? data.contestRating : null;
            }
        } catch (primaryError) {
            const fallbackRes = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${encodeURIComponent(username)}`);
            if (!fallbackRes.ok) throw new Error(`Fallback LeetCode API returned ${fallbackRes.status}`);
            const fallbackData = await fallbackRes.json();

            if (fallbackData && typeof fallbackData.totalSolved === 'number') {
                totalSolved = fallbackData.totalSolved;
            }
        }

        if (typeof totalSolved !== 'number') {
            throw new Error('Invalid LeetCode data');
        }

        const savedData = {
            totalSolved,
            contestRating: typeof contestRating === 'number' ? contestRating : 1404
        };

        animateTextValue(solvedEl, 0, savedData.totalSolved, " Problems Solved");
        animateValue(ratingEl, 0, Math.round(savedData.contestRating));
        setCachedPlatformData('leetcode_data', savedData);
    } catch (error) {
        animateValue(ratingEl, 0, 1408);
        animateTextValue(solvedEl, 0, 293, " Problems Solved");
    }
}

async function fetchCodeChef() {
    const username = 'kit28aiml034';
    const ratingEl = document.getElementById('codechef-rating');
    const contestsEl = document.getElementById('codechef-contests');

    const cached = getCachedPlatformData('codechef_data');
    if (cached) {
        if (cached.rating) {
            animateValue(ratingEl, 0, parseInt(cached.rating));
            if (cached.contests && cached.contests !== 'N/A') {
                animateTextValue(contestsEl, 0, parseInt(cached.contests), ' Contests');
            }
        }
        return;
    }

    isSyncing = true;

    try {
        const response = await fetch(`/api/codechef?handle=${username}`);
        if (!response.ok) throw new Error('CodeChef API failed');
        const data = await response.json();

        if (data && data.rating) {
            setCachedPlatformData('codechef_data', data);
            animateValue(ratingEl, 0, parseInt(data.rating));
            if (data.contests && data.contests !== 'N/A') {
                animateTextValue(contestsEl, 0, parseInt(data.contests), ' Contests');
            }
        } else {
            throw new Error('Invalid data');
        }
    } catch (error) {
        animateValue(ratingEl, 0, 1126);
    }
}

async function fetchCodeforces() {
    const username = 'karthikesh';
    const ratingEl = document.getElementById('codeforces-rating');
    const statusEl = document.getElementById('codeforces-status');

    const cached = getCachedPlatformData('codeforces_data');
    if (cached) {
        if (cached.rating) {
            animateValue(ratingEl, 0, cached.rating);
            statusEl.textContent = "Active";
            statusEl.style.opacity = '1';
        }
        return;
    }

    isSyncing = true;

    try {
        const response = await fetch(`https://codeforces.com/api/user.info?handles=${username}`);
        const data = await response.json();

        if (data.status === 'OK' && data.result.length > 0) {
            const user = data.result[0];
            if (user.rating) {
                setCachedPlatformData('codeforces_data', { rating: user.rating });
                animateValue(ratingEl, 0, user.rating);
            }
            statusEl.textContent = "Active";
            statusEl.style.opacity = '0';
            setTimeout(() => {
                statusEl.style.transition = 'opacity 1s ease';
                statusEl.style.opacity = '1';
            }, 100);
        }
    } catch (error) {
        animateValue(ratingEl, 0, 815);
    }
}

function animateValue(obj, start, end, duration = 1000) {
    if (isNaN(start) || isNaN(end) || start === end) {
        obj.innerHTML = isNaN(end) ? (obj.dataset.fallback || "0") : end; 
        return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}
function animateTextValue(obj, start, end, suffix, duration = 1200) {
    if (isNaN(start) || isNaN(end)) {
        obj.innerHTML = isNaN(end) ? (obj.dataset.fallback || end) : `${end}${suffix}`;
        return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const current = Math.floor(progress * (end - start) + start);
        obj.innerHTML = `${current}${suffix}`;
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}
})();
