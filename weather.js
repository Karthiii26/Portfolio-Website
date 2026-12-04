{
    const WEATHER_API_KEY = '';
    const CACHE_KEY = 'portfolio_weather';
    const CACHE_VERSION = 2;
    const CACHE_TTL_MS = 15 * 60 * 1000;

    function mapWmoCodeToDetails(code) {
        if (code === 0) return { condition: 'clear', conditionId: 800, description: 'Clear sky' };
        if (code === 1) return { condition: 'partly-cloudy', conditionId: 801, description: 'Mainly clear' };
        if (code === 2) return { condition: 'partly-cloudy', conditionId: 802, description: 'Partly cloudy' };
        if (code === 3) return { condition: 'clouds', conditionId: 804, description: 'Overcast' };
        if (code === 45 || code === 48) return { condition: 'haze', conditionId: 741, description: 'Misty fog' };
        if (code >= 51 && code <= 57) return { condition: 'drizzle', conditionId: 301, description: 'Light drizzle' };
        if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
            return { condition: 'rain', conditionId: 501, description: code >= 80 ? 'Rain showers' : 'Rainy' };
        }
        if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
            return { condition: 'snow', conditionId: 601, description: 'Snowfall' };
        }
        if (code >= 95 && code <= 99) return { condition: 'thunderstorm', conditionId: 200, description: 'Thunderstorm' };
        return { condition: 'clouds', conditionId: 803, description: 'Cloudy' };
    }

    function determineIsNight(data) {
        const nowSec = Math.floor(Date.now() / 1000);
        if (typeof data.sunrise === 'number' && typeof data.sunset === 'number' && data.sunset > data.sunrise) {
            if (nowSec >= data.sunrise - 43200 && nowSec <= data.sunset + 43200) {
                return nowSec < data.sunrise || nowSec >= data.sunset;
            }
            // Cached sunrise/sunset from a previous day — compare time-of-day offset modulo 86400
            const daySec = 86400;
            const nowMod = ((nowSec % daySec) + daySec) % daySec;
            const riseMod = ((data.sunrise % daySec) + daySec) % daySec;
            const setMod = ((data.sunset % daySec) + daySec) % daySec;
            if (riseMod < setMod) {
                return nowMod < riseMod || nowMod >= setMod;
            }
            return nowMod < riseMod && nowMod >= setMod;
        }
        if (typeof data.isDay === 'boolean') {
            return !data.isDay;
        }
        const hour = new Date().getHours();
        return hour < 6 || hour >= 18;
    }

    function resolveWeatherState(weatherData) {
        const rawCondition = (weatherData.condition || '').toLowerCase();
        const desc = (weatherData.description || '').toLowerCase();
        const id = Number(weatherData.conditionId) || 0;
        const isNight = determineIsNight(weatherData);

        if ((id >= 200 && id < 300) || rawCondition.includes('thunder')) {
            return { key: 'thunderstorm', label: formatLabel(weatherData.description || 'Thunderstorm'), isNight };
        }
        if ((id >= 300 && id < 400) || rawCondition.includes('drizzle')) {
            return { key: 'drizzle', label: formatLabel(weatherData.description || 'Drizzle'), isNight };
        }
        if (id === 511 || (id >= 600 && id < 700) || rawCondition.includes('snow')) {
            return { key: 'snow', label: formatLabel(weatherData.description || 'Snow'), isNight };
        }
        if ((id >= 500 && id < 600) || rawCondition.includes('rain')) {
            return { key: 'rain', label: formatLabel(weatherData.description || 'Rain'), isNight };
        }
        if ((id >= 700 && id < 800) || /haze|mist|fog|smoke|dust|sand|ash|squall|tornado/.test(rawCondition)) {
            return {
                key: isNight ? 'haze-night' : 'haze-day',
                label: formatLabel(weatherData.description || weatherData.condition || 'Haze'),
                isNight
            };
        }
        if (id === 801 || id === 802 || rawCondition.includes('partly') || desc.includes('few clouds') || desc.includes('scattered clouds')) {
            return {
                key: isNight ? 'partly-cloudy-night' : 'partly-cloudy-day',
                label: formatLabel(weatherData.description || 'Partly Cloudy'),
                isNight
            };
        }
        if (id === 803 || id === 804 || rawCondition.includes('cloud')) {
            return {
                key: isNight ? 'cloudy-night' : 'cloudy-day',
                label: formatLabel(weatherData.description || 'Cloudy'),
                isNight
            };
        }
        if (id === 800 || rawCondition.includes('clear') || rawCondition.includes('sun')) {
            return {
                key: isNight ? 'clear-night' : 'clear-day',
                label: isNight ? 'Clear Night' : 'Sunny',
                isNight
            };
        }

        return {
            key: isNight ? 'partly-cloudy-night' : 'partly-cloudy-day',
            label: formatLabel(weatherData.description || weatherData.condition || (isNight ? 'Clear Night' : 'Clear')),
            isNight
        };
    }

    function formatLabel(text) {
        return String(text || '')
            .trim()
            .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    function buildWeatherSvg(stateKey) {
        switch (stateKey) {
            case 'clear-day':
                return `
                <svg class="w-svg w-sun" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <radialGradient id="wSunCore" cx="40%" cy="35%" r="65%">
                            <stop offset="0%" stop-color="#FFF3A1"/>
                            <stop offset="55%" stop-color="#FFD43B"/>
                            <stop offset="100%" stop-color="#F59E0B"/>
                        </radialGradient>
                    </defs>
                    <g class="w-sun-rays" stroke="#FFD43B" stroke-width="1.9" stroke-linecap="round">
                        <line x1="14" y1="2.4" x2="14" y2="5.1"/>
                        <line x1="14" y1="22.9" x2="14" y2="25.6"/>
                        <line x1="2.4" y1="14" x2="5.1" y2="14"/>
                        <line x1="22.9" y1="14" x2="25.6" y2="14"/>
                        <line x1="5.8" y1="5.8" x2="7.7" y2="7.7"/>
                        <line x1="20.3" y1="20.3" x2="22.2" y2="22.2"/>
                        <line x1="22.2" y1="5.8" x2="20.3" y2="7.7"/>
                        <line x1="7.7" y1="20.3" x2="5.8" y2="22.2"/>
                    </g>
                    <circle class="w-sun-core" cx="14" cy="14" r="5.6" fill="url(#wSunCore)"/>
                </svg>`;

            case 'clear-night':
                return `
                <svg class="w-svg w-moon" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#F8FAFC"/>
                            <stop offset="55%" stop-color="#DBEAFE"/>
                            <stop offset="100%" stop-color="#93C5FD"/>
                        </linearGradient>
                    </defs>
                    <g transform="translate(1.2 2.2) scale(0.92)">
                        <path class="w-moon-body" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="url(#wMoonGrad)"/>
                    </g>
                    <path class="w-star w-star-1" d="M21.2 5.2l.65 1.55 1.55.65-1.55.65-.65 1.55-.65-1.55-1.55-.65 1.55-.65.65-1.55z" fill="#E0F2FE"/>
                    <circle class="w-star w-star-2" cx="23.8" cy="12.6" r="1.15" fill="#BAE6FD"/>
                </svg>`;

            case 'partly-cloudy-day':
                return `
                <svg class="w-svg w-partly-day" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <radialGradient id="wMiniSun" cx="40%" cy="35%" r="65%">
                            <stop offset="0%" stop-color="#FFF3A1"/>
                            <stop offset="100%" stop-color="#F59E0B"/>
                        </radialGradient>
                        <linearGradient id="wCloudDay" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#FFFFFF"/>
                            <stop offset="100%" stop-color="#CBD5E1"/>
                        </linearGradient>
                    </defs>
                    <g class="w-sun-peek">
                        <g class="w-sun-rays" stroke="#FFD43B" stroke-width="1.5" stroke-linecap="round">
                            <line x1="10.2" y1="3.4" x2="10.2" y2="5.1"/>
                            <line x1="5.4" y1="5.4" x2="6.6" y2="6.6"/>
                            <line x1="3.4" y1="10.2" x2="5.1" y2="10.2"/>
                            <line x1="15" y1="5.4" x2="13.8" y2="6.6"/>
                        </g>
                        <circle cx="10.2" cy="10.6" r="4.1" fill="url(#wMiniSun)"/>
                    </g>
                    <path class="w-cloud-front" d="M9.8 21.8h10.8a3.8 3.8 0 0 0 .4-7.58A5.2 5.2 0 0 0 11 12.8a4.5 4.5 0 0 0-1.2 9z" fill="url(#wCloudDay)"/>
                </svg>`;

            case 'partly-cloudy-night':
                return `
                <svg class="w-svg w-partly-night" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wMiniMoon" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#F8FAFC"/>
                            <stop offset="100%" stop-color="#93C5FD"/>
                        </linearGradient>
                        <linearGradient id="wCloudNight" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#E2E8F0"/>
                            <stop offset="100%" stop-color="#94A3B8"/>
                        </linearGradient>
                    </defs>
                    <g class="w-moon-peek">
                        <path d="M12.5 11.9A4.4 4.4 0 0 1 8.4 6.5a4.8 4.8 0 1 0 6 6 4.4 4.4 0 0 1-1.9-.6Z" fill="url(#wMiniMoon)"/>
                        <circle class="w-star w-star-2" cx="15.8" cy="5.8" r="0.95" fill="#E0F2FE"/>
                    </g>
                    <path class="w-cloud-front" d="M9.8 21.8h10.8a3.8 3.8 0 0 0 .4-7.58A5.2 5.2 0 0 0 11 12.8a4.5 4.5 0 0 0-1.2 9z" fill="url(#wCloudNight)"/>
                </svg>`;

            case 'cloudy-day':
            case 'cloudy-night': {
                const frontTop = stateKey === 'cloudy-night' ? '#CBD5E1' : '#F8FAFC';
                const frontBottom = stateKey === 'cloudy-night' ? '#64748B' : '#CBD5E1';
                const backFill = stateKey === 'cloudy-night' ? 'rgba(148,163,184,0.45)' : 'rgba(226,232,240,0.55)';
                return `
                <svg class="w-svg w-cloudy" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wCloudMain" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="${frontTop}"/>
                            <stop offset="100%" stop-color="${frontBottom}"/>
                        </linearGradient>
                    </defs>
                    <path class="w-cloud-back" d="M12.5 16.5h9a2.8 2.8 0 0 0 .3-5.58 3.8 3.8 0 0 0-7.2-1.1 3.3 3.3 0 0 0-2.1 6.68z" fill="${backFill}"/>
                    <path class="w-cloud-front" d="M7.6 21.2h11.6a3.9 3.9 0 0 0 .4-7.78A5.3 5.3 0 0 0 9.4 12a4.6 4.6 0 0 0-1.8 9.2z" fill="url(#wCloudMain)"/>
                </svg>`;
            }

            case 'drizzle':
            case 'rain': {
                const isDrizzle = stateKey === 'drizzle';
                return `
                <svg class="w-svg w-rain" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wRainCloud" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#E2E8F0"/>
                            <stop offset="100%" stop-color="#94A3B8"/>
                        </linearGradient>
                    </defs>
                    <path class="w-cloud-front" d="M7.8 17.6h11.4a3.6 3.6 0 0 0 .4-7.18A5 5 0 0 0 9.8 9.1a4.3 4.3 0 0 0-2 8.5z" fill="url(#wRainCloud)"/>
                    <g stroke="#3CE7FF" stroke-width="${isDrizzle ? '1.45' : '1.85'}" stroke-linecap="round">
                        <line class="w-drop w-drop-1" x1="9.8" y1="19.2" x2="8.7" y2="${isDrizzle ? '22.0' : '23.0'}"/>
                        <line class="w-drop w-drop-2" x1="14.2" y1="19.2" x2="13.1" y2="${isDrizzle ? '22.0' : '23.0'}"/>
                        <line class="w-drop w-drop-3" x1="18.6" y1="19.2" x2="17.5" y2="${isDrizzle ? '22.0' : '23.0'}"/>
                    </g>
                </svg>`;
            }

            case 'thunderstorm':
                return `
                <svg class="w-svg w-thunder" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wStormCloud" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#CBD5E1"/>
                            <stop offset="100%" stop-color="#64748B"/>
                        </linearGradient>
                    </defs>
                    <path class="w-cloud-front" d="M7.6 17.2h11.8a3.6 3.6 0 0 0 .4-7.18A5 5 0 0 0 9.8 8.7a4.3 4.3 0 0 0-2.2 8.5z" fill="url(#wStormCloud)"/>
                    <polygon class="w-bolt" points="14.8,14.6 11.4,19.8 14.1,19.8 12.6,24.8 17.5,18.4 14.6,18.4" fill="#FDE047"/>
                </svg>`;

            case 'snow':
                return `
                <svg class="w-svg w-snow" viewBox="0 0 28 28" aria-hidden="true">
                    <defs>
                        <linearGradient id="wSnowCloud" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stop-color="#F8FAFC"/>
                            <stop offset="100%" stop-color="#CBD5E1"/>
                        </linearGradient>
                    </defs>
                    <path class="w-cloud-front" d="M7.8 17.4h11.4a3.6 3.6 0 0 0 .4-7.18A5 5 0 0 0 9.8 8.9a4.3 4.3 0 0 0-2 8.5z" fill="url(#wSnowCloud)"/>
                    <g fill="#E0F2FE">
                        <circle class="w-flake w-flake-1" cx="9.8" cy="20.4" r="1.35"/>
                        <circle class="w-flake w-flake-2" cx="14.2" cy="21.4" r="1.45"/>
                        <circle class="w-flake w-flake-3" cx="18.6" cy="20.2" r="1.3"/>
                    </g>
                </svg>`;

            case 'haze-day':
            case 'haze-night': {
                const orbColor = stateKey === 'haze-night' ? 'rgba(147,197,253,0.45)' : 'rgba(253,212,59,0.5)';
                return `
                <svg class="w-svg w-haze" viewBox="0 0 28 28" aria-hidden="true">
                    <circle class="w-haze-orb" cx="14" cy="10.2" r="4.2" fill="${orbColor}"/>
                    <g stroke="#CBD5E1" stroke-width="1.9" stroke-linecap="round">
                        <line class="w-mist w-mist-1" x1="5" y1="13.5" x2="22" y2="13.5" opacity="0.75"/>
                        <line class="w-mist w-mist-2" x1="7" y1="17.5" x2="23.5" y2="17.5" opacity="0.9"/>
                        <line class="w-mist w-mist-3" x1="4.5" y1="21.5" x2="19.5" y2="21.5" opacity="0.65"/>
                    </g>
                </svg>`;
            }

            default:
                return '';
        }
    }

    function updateNavWidget(weatherData) {
        const widget = document.getElementById('nav-weather');
        if (!widget) return;

        const state = resolveWeatherState(weatherData);
        const iconHtml = buildWeatherSvg(state.key);
        const tooltipText = weatherData.city
            ? `${state.label} • ${weatherData.city}`
            : state.label;

        widget.setAttribute('data-weather', state.key);
        widget.setAttribute('data-time', state.isNight ? 'night' : 'day');
        widget.setAttribute('aria-label', `${weatherData.temp}°C, ${tooltipText}`);
        widget.setAttribute('tabindex', '0');
        widget.style.display = '';

        widget.innerHTML = `
            <div class="weather-icon">${iconHtml}</div>
            <span class="weather-temp">${weatherData.temp}°C</span>
            <span class="weather-tooltip" role="tooltip">${tooltipText}</span>
        `;
    }

    function startWeather() {
        initWeatherAutomation();
        setInterval(() => {
            initWeatherAutomation();
        }, 10 * 60 * 1000);

        if (!document.getElementById('nav-weather')) {
            const observer = new MutationObserver((mutations, obs) => {
                const widget = document.getElementById('nav-weather');
                if (widget) {
                    initWeatherAutomation();
                    obs.disconnect();
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }
    }

    window.initWeatherAutomation = initWeatherAutomation;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startWeather);
    } else {
        startWeather();
    }

    async function initWeatherAutomation() {
        const widget = document.getElementById('nav-weather');
        if (!widget) return;

        let hasValidFreshCache = false;
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                if (typeof parsed.temp === 'number' && parsed.condition) {
                    updateNavWidget(parsed);
                    widget.classList.add('visible');

                    if (
                        parsed.v === CACHE_VERSION &&
                        parsed.timestamp &&
                        (Date.now() - parsed.timestamp < CACHE_TTL_MS)
                    ) {
                        hasValidFreshCache = true;
                    }
                }
            } catch (e) {
                localStorage.removeItem(CACHE_KEY);
            }
        }

        if (hasValidFreshCache) return;

        try {
            let lat = 13.0827; // Default to Chennai
            let lon = 80.2707;
            let city = '';

            try {
                const geoRes = await fetch('https://get.geojs.io/v1/ip/geo.json');
                if (geoRes.ok) {
                    const geoData = await geoRes.json();
                    if (geoData.latitude && geoData.longitude) {
                        lat = geoData.latitude;
                        lon = geoData.longitude;
                        if (geoData.city) city = geoData.city;
                    }
                }
            } catch (geoError) {
                console.warn('Geolocation failed, using default location:', geoError);
            }

            let weatherPayload = null;

            try {
                const weatherRes = WEATHER_API_KEY
                    ? await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${WEATHER_API_KEY}`)
                    : await fetch(`/api/weather?lat=${lat}&lon=${lon}`);

                if (!weatherRes.ok) throw new Error('Primary weather API returned non-OK');

                const data = await weatherRes.json();
                const primary = (data.weather && data.weather[0]) || {};
                const iconCode = primary.icon || '';

                weatherPayload = {
                    v: CACHE_VERSION,
                    temp: Math.round(data.main.temp),
                    condition: primary.main || 'Clear',
                    conditionId: primary.id || 0,
                    description: primary.description || primary.main || '',
                    isDay: iconCode ? iconCode.endsWith('d') : undefined,
                    sunrise: data.sys && typeof data.sys.sunrise === 'number' ? data.sys.sunrise : undefined,
                    sunset: data.sys && typeof data.sys.sunset === 'number' ? data.sys.sunset : undefined,
                    city: data.name || city,
                    timestamp: Date.now()
                };
            } catch (primaryError) {
                console.warn('Primary weather API failed, trying Open-Meteo fallback:', primaryError);
                const fallbackRes = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=sunrise,sunset&timezone=UTC`
                );
                if (!fallbackRes.ok) throw new Error('All weather APIs failed');

                const data = await fallbackRes.json();
                const cw = data.current_weather || {};
                const details = mapWmoCodeToDetails(cw.weathercode);
                let sunriseSec;
                let sunsetSec;
                if (data.daily && Array.isArray(data.daily.sunrise) && data.daily.sunrise[0]) {
                    const parsedRise = Date.parse(data.daily.sunrise[0] + 'Z');
                    if (!Number.isNaN(parsedRise)) sunriseSec = Math.floor(parsedRise / 1000);
                }
                if (data.daily && Array.isArray(data.daily.sunset) && data.daily.sunset[0]) {
                    const parsedSet = Date.parse(data.daily.sunset[0] + 'Z');
                    if (!Number.isNaN(parsedSet)) sunsetSec = Math.floor(parsedSet / 1000);
                }

                weatherPayload = {
                    v: CACHE_VERSION,
                    temp: Math.round(cw.temperature),
                    condition: details.condition,
                    conditionId: details.conditionId,
                    description: details.description,
                    isDay: typeof cw.is_day === 'number' ? cw.is_day === 1 : undefined,
                    sunrise: sunriseSec,
                    sunset: sunsetSec,
                    city,
                    timestamp: Date.now()
                };
            }

            localStorage.setItem(CACHE_KEY, JSON.stringify(weatherPayload));
            updateNavWidget(weatherPayload);
            widget.classList.add('visible');
        } catch (e) {
            console.error('Weather automation failed completely:', e);
            if (!cached) widget.style.display = 'none';
        }
    }
}
