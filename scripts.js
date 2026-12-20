(() => {
    'use strict';

    const SITE_ORIGIN = 'https://depsheeshh.github.io/weather-checker-app/';
    const STORAGE_KEYS = {
        UNIT: 'langit_unit',
        SAVED: 'langit_saved_cities',
        LAST: 'langit_last_city'
    };

    const POPULAR_CITIES = [
        { name: 'Jakarta', admin1: 'DKI Jakarta', country: 'Indonesia', country_code: 'ID', latitude: -6.2088, longitude: 106.8456 },
        { name: 'Bandung', admin1: 'Jawa Barat', country: 'Indonesia', country_code: 'ID', latitude: -6.9175, longitude: 107.6191 },
        { name: 'Surabaya', admin1: 'Jawa Timur', country: 'Indonesia', country_code: 'ID', latitude: -7.2575, longitude: 112.7521 },
        { name: 'Yogyakarta', admin1: 'DI Yogyakarta', country: 'Indonesia', country_code: 'ID', latitude: -7.7956, longitude: 110.3695 },
        { name: 'Denpasar', admin1: 'Bali', country: 'Indonesia', country_code: 'ID', latitude: -8.6705, longitude: 115.2126 },
        { name: 'Medan', admin1: 'Sumatera Utara', country: 'Indonesia', country_code: 'ID', latitude: 3.5952, longitude: 98.6722 },
        { name: 'Makassar', admin1: 'Sulawesi Selatan', country: 'Indonesia', country_code: 'ID', latitude: -5.1477, longitude: 119.4327 }
    ];

    const WMO_CODES = {
        0:  { label: 'Cerah', type: 'clear' },
        1:  { label: 'Cerah Berawan', type: 'partly' },
        2:  { label: 'Berawan Sebagian', type: 'partly' },
        3:  { label: 'Berawan Tebal', type: 'overcast' },
        45: { label: 'Berkabut', type: 'fog' },
        48: { label: 'Kabut Tebal', type: 'fog' },
        51: { label: 'Gerimis Ringan', type: 'drizzle' },
        53: { label: 'Gerimis Sedang', type: 'drizzle' },
        55: { label: 'Gerimis Lebat', type: 'drizzle' },
        56: { label: 'Gerimis Beku', type: 'drizzle' },
        57: { label: 'Gerimis Beku Lebat', type: 'drizzle' },
        61: { label: 'Hujan Ringan', type: 'rain' },
        63: { label: 'Hujan Sedang', type: 'rain' },
        65: { label: 'Hujan Lebat', type: 'heavy-rain' },
        66: { label: 'Hujan Beku', type: 'rain' },
        67: { label: 'Hujan Beku Lebat', type: 'heavy-rain' },
        71: { label: 'Salju Ringan', type: 'snow' },
        73: { label: 'Salju Sedang', type: 'snow' },
        75: { label: 'Salju Lebat', type: 'snow' },
        77: { label: 'Butiran Salju', type: 'snow' },
        80: { label: 'Hujan Lokal Ringan', type: 'rain' },
        81: { label: 'Hujan Lokal Sedang', type: 'rain' },
        82: { label: 'Hujan Deras', type: 'heavy-rain' },
        85: { label: 'Hujan Salju Ringan', type: 'snow' },
        86: { label: 'Hujan Salju Lebat', type: 'snow' },
        95: { label: 'Badai Petir', type: 'storm' },
        96: { label: 'Badai Petir & Hujan Es', type: 'storm' },
        99: { label: 'Badai Petir Berat', type: 'storm' }
    };

    const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const state = {
        unit: loadStorage(STORAGE_KEYS.UNIT, 'C') === 'F' ? 'F' : 'C',
        savedCities: loadStorage(STORAGE_KEYS.SAVED, []),
        currentCity: null,
        weatherData: null,
        aqiData: null,
        chartMode: 'temp',
        suggestions: [],
        activeSuggestionIndex: -1,
        requestToken: 0,
        lastRetryAction: null
    };

    // DOM References
    const dom = {
        searchForm: document.getElementById('search-form'),
        cityInput: document.getElementById('city-input'),
        suggestions: document.getElementById('search-suggestions'),
        geoBtn: document.getElementById('geo-btn'),
        unitBtns: document.querySelectorAll('.unit-btn'),
        cityChips: document.getElementById('city-chips'),
        statusBanner: document.getElementById('status-banner'),
        statusMessage: document.getElementById('status-message'),
        statusRetry: document.getElementById('status-retry'),

        heroCard: document.getElementById('hero-card'),
        heroEyebrow: document.getElementById('hero-eyebrow'),
        cityHeading: document.getElementById('city-heading'),
        heroSubmeta: document.getElementById('hero-submeta'),
        heroIcon: document.getElementById('hero-icon'),
        heroTemp: document.getElementById('hero-temp'),
        heroCondition: document.getElementById('hero-condition'),
        heroFeels: document.getElementById('hero-feels'),
        heroMinmax: document.getElementById('hero-minmax'),
        heroRain: document.getElementById('hero-rain'),
        heroAqiShort: document.getElementById('hero-aqi-short'),
        heroAdvisory: document.getElementById('hero-advisory'),
        heroUpdated: document.getElementById('hero-updated'),
        saveCityBtn: document.getElementById('save-city-btn'),
        saveCityLabel: document.getElementById('save-city-label'),
        shareBtn: document.getElementById('share-btn'),
        shareLabel: document.getElementById('share-label'),
        refreshBtn: document.getElementById('refresh-btn'),

        segBtns: document.querySelectorAll('.seg-btn'),
        hourlySubtitle: document.getElementById('hourly-subtitle'),
        hourlyChartWrap: document.getElementById('hourly-chart-wrap'),
        hourlyStrip: document.getElementById('hourly-strip'),

        aqiBadge: document.getElementById('aqi-badge'),
        aqiValue: document.getElementById('aqi-value'),
        aqiThumb: document.getElementById('aqi-thumb'),
        aqiDetail: document.getElementById('aqi-detail'),

        uvBadge: document.getElementById('uv-badge'),
        uvValue: document.getElementById('uv-value'),
        uvMaxLabel: document.getElementById('uv-max-label'),
        uvThumb: document.getElementById('uv-thumb'),
        uvDetail: document.getElementById('uv-detail'),

        windSpeed: document.getElementById('wind-speed'),
        windDirLabel: document.getElementById('wind-dir-label'),
        windGustLabel: document.getElementById('wind-gust-label'),
        compassNeedle: document.getElementById('compass-needle'),

        humidityBadge: document.getElementById('humidity-badge'),
        humidityValue: document.getElementById('humidity-value'),
        humidityBar: document.getElementById('humidity-bar'),
        dewpointDetail: document.getElementById('dewpoint-detail'),

        daylightDuration: document.getElementById('daylight-duration'),
        solarArcWrap: document.getElementById('solar-arc-wrap'),
        sunriseTime: document.getElementById('sunrise-time'),
        sunsetTime: document.getElementById('sunset-time'),

        pressureBadge: document.getElementById('pressure-badge'),
        pressureValue: document.getElementById('pressure-value'),
        visibilityValue: document.getElementById('visibility-value'),
        cloudValue: document.getElementById('cloud-value'),

        dailyList: document.getElementById('daily-list'),
        activityList: document.getElementById('activity-list'),
        toast: document.getElementById('toast')
    };

    // ===========================
    // UTILITIES
    // ===========================
    function loadStorage(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function saveStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Storage unavailable (private mode / quota)
        }
    }

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatTemp(celsius, showUnit = false) {
        if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return '--°';
        const val = state.unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
        return `${Math.round(val)}°${showUnit ? state.unit : ''}`;
    }

    function getWmoInfo(code) {
        return WMO_CODES[code] || { label: 'Berawan', type: 'partly' };
    }

    function getCardinalDirection(deg) {
        const dirs = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
        const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
        return dirs[idx];
    }

    function parseLocalDateParts(isoString) {
        // isoString format from Open-Meteo with timezone=auto: "2026-12-20T18:00"
        const [datePart, timePart = '00:00'] = isoString.split('T');
        const [year, month, day] = datePart.split('-').map(Number);
        const [hour, minute] = timePart.split(':').map(Number);
        return { year, month, day, hour, minute, datePart, timePart: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}` };
    }

    function getDayNameFromISO(datePart, index) {
        if (index === 0) return 'Hari ini';
        if (index === 1) return 'Besok';
        const [y, m, d] = datePart.split('-').map(Number);
        const utcDate = new Date(Date.UTC(y, m - 1, d));
        return DAY_NAMES_ID[utcDate.getUTCDay()];
    }

    function formatShortDate(datePart) {
        const [, m, d] = datePart.split('-').map(Number);
        return `${d} ${MONTH_SHORT_ID[m - 1]}`;
    }

    function clamp(val, min, max) {
        return Math.min(max, Math.max(min, val));
    }

    let toastTimer = null;
    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            dom.toast.hidden = true;
        }, 2600);
    }

    function showStatus(message, retryFn = null) {
        dom.statusMessage.textContent = message;
        dom.statusBanner.hidden = false;
        state.lastRetryAction = retryFn;
        dom.statusRetry.hidden = !retryFn;
    }

    function hideStatus() {
        dom.statusBanner.hidden = true;
        state.lastRetryAction = null;
    }

    // ===========================
    // WEATHER SVG ICONS
    // ===========================
    function renderWeatherSvg(code, isDay = 1, size = 32) {
        const { type } = getWmoInfo(code);
        const sun = `<circle cx="32" cy="32" r="12" fill="#FBBF24"/>
            <g stroke="#FBBF24" stroke-width="3.2" stroke-linecap="round">
                <path d="M32 9v5M32 50v5M9 32h5M50 32h5M15.7 15.7l3.5 3.5M44.8 44.8l3.5 3.5M48.3 15.7l-3.5 3.5M19.2 44.8l-3.5 3.5"/>
            </g>`;
        const moon = `<path d="M40.5 39.2A14.5 14.5 0 0 1 24.8 18a14.8 14.8 0 1 0 19.2 19.2 14.4 14.4 0 0 1-3.5 2Z" fill="#E2E8F0"/>`;
        const cloudWhite = `<path d="M19 46h26.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 21.2 29a8.8 8.8 0 0 0-2.2 17Z" fill="#FFFFFF"/>`;
        const cloudSoft = `<path d="M19 46h26.5a9.5 9.5 0 0 0 1.4-18.9A13.5 13.5 0 0 0 21.2 29a8.8 8.8 0 0 0-2.2 17Z" fill="#E2E8F0"/>`;
        const cloudBack = `<path d="M23 38h24a8 8 0 0 0 1.1-15.9A11 11 0 0 0 27 23.8 7.5 7.5 0 0 0 23 38Z" fill="#94A3B8"/>`;

        let inner = '';
        switch (type) {
            case 'clear':
                inner = isDay ? sun : moon;
                break;
            case 'partly':
                inner = isDay
                    ? `<circle cx="42" cy="22" r="9.5" fill="#FBBF24"/>${cloudWhite}`
                    : `<path d="M46 27a8.5 8.5 0 0 1-9.5-11.5 9 9 0 1 0 11.5 11.5Z" fill="#CBD5E1"/>${cloudWhite}`;
                break;
            case 'overcast':
                inner = `${cloudBack}${cloudSoft}`;
                break;
            case 'fog':
                inner = `${cloudSoft}
                    <g stroke="#CBD5E1" stroke-width="3" stroke-linecap="round">
                        <path d="M15 51h34M20 57h24"/>
                    </g>`;
                break;
            case 'drizzle':
                inner = `${cloudSoft}
                    <g stroke="#60A5FA" stroke-width="3" stroke-linecap="round">
                        <path d="M24 51l-2 5M34 51l-2 5M44 51l-2 5"/>
                    </g>`;
                break;
            case 'rain':
                inner = `${cloudBack}${cloudSoft}
                    <g stroke="#3B82F6" stroke-width="3.2" stroke-linecap="round">
                        <path d="M23 50l-3 8M33 50l-3 8M43 50l-3 8"/>
                    </g>`;
                break;
            case 'heavy-rain':
                inner = `${cloudBack}${cloudSoft}
                    <g stroke="#2563EB" stroke-width="3.4" stroke-linecap="round">
                        <path d="M20 49l-3.5 9.5M29 49l-3.5 9.5M38 49l-3.5 9.5M47 49l-3.5 9.5"/>
                    </g>`;
                break;
            case 'snow':
                inner = `${cloudSoft}
                    <g fill="#93C5FD">
                        <circle cx="23" cy="53" r="2.6"/><circle cx="33" cy="56" r="2.6"/><circle cx="43" cy="53" r="2.6"/>
                    </g>`;
                break;
            case 'storm':
                inner = `${cloudBack}${cloudSoft}
                    <path d="M34 44l-6 10h6l-3 9 11-12h-6l3-7Z" fill="#FBBF24"/>`;
                break;
            default:
                inner = isDay ? sun : moon;
        }

        return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" fill="none" aria-hidden="true">${inner}</svg>`;
    }

    function getHeroTheme(code, isDay) {
        const { type } = getWmoInfo(code);
        if (!isDay) {
            if (type === 'storm') return { cls: 'theme-storm', themeColor: '#182235' };
            if (type === 'rain' || type === 'heavy-rain' || type === 'drizzle') return { cls: 'theme-rain', themeColor: '#1D3047' };
            return { cls: 'theme-night', themeColor: '#0E1729' };
        }
        switch (type) {
            case 'clear': return { cls: 'theme-clear-day', themeColor: '#16498A' };
            case 'partly': return { cls: 'theme-partly-day', themeColor: '#25507D' };
            case 'overcast': return { cls: 'theme-overcast', themeColor: '#3A4959' };
            case 'fog': return { cls: 'theme-fog', themeColor: '#4B5968' };
            case 'drizzle':
            case 'rain':
            case 'heavy-rain': return { cls: 'theme-rain', themeColor: '#1D3047' };
            case 'storm': return { cls: 'theme-storm', themeColor: '#182235' };
            default: return { cls: 'theme-clear-day', themeColor: '#16498A' };
        }
    }

    // ===========================
    // API CALLS
    // ===========================
    async function geocodeSearch(query, count = 6) {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=${count}&language=id&format=json`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('Gagal mencari lokasi.');
        const data = await res.json();
        return data.results || [];
    }

    async function fetchWeatherAndAqi(lat, lon) {
        const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
        weatherUrl.searchParams.set('latitude', lat);
        weatherUrl.searchParams.set('longitude', lon);
        weatherUrl.searchParams.set('timezone', 'auto');
        weatherUrl.searchParams.set('forecast_days', '7');
        weatherUrl.searchParams.set('current', [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'is_day',
            'precipitation',
            'weather_code',
            'cloud_cover',
            'surface_pressure',
            'wind_speed_10m',
            'wind_direction_10m',
            'wind_gusts_10m'
        ].join(','));
        weatherUrl.searchParams.set('hourly', [
            'temperature_2m',
            'relative_humidity_2m',
            'dew_point_2m',
            'precipitation_probability',
            'precipitation',
            'weather_code',
            'visibility',
            'wind_speed_10m',
            'uv_index',
            'is_day'
        ].join(','));
        weatherUrl.searchParams.set('daily', [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'sunrise',
            'sunset',
            'uv_index_max',
            'precipitation_sum',
            'precipitation_probability_max',
            'wind_speed_10m_max'
        ].join(','));

        const aqiUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
        aqiUrl.searchParams.set('latitude', lat);
        aqiUrl.searchParams.set('longitude', lon);
        aqiUrl.searchParams.set('timezone', 'auto');
        aqiUrl.searchParams.set('current', 'us_aqi,pm2_5,pm10');

        const [weatherRes, aqiRes] = await Promise.allSettled([
            fetch(weatherUrl.toString()),
            fetch(aqiUrl.toString())
        ]);

        if (weatherRes.status !== 'fulfilled' || !weatherRes.value.ok) {
            throw new Error('Gagal memuat data cuaca dari server meteorologi.');
        }

        const weatherData = await weatherRes.value.json();
        let aqiData = null;
        if (aqiRes.status === 'fulfilled' && aqiRes.value.ok) {
            try {
                aqiData = await aqiRes.value.json();
            } catch {
                aqiData = null;
            }
        }

        return { weatherData, aqiData };
    }

    async function reverseGeocode(lat, lon) {
        try {
            const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`;
            const res = await fetch(url);
            if (!res.ok) throw new Error('Reverse geocode failed');
            const data = await res.json();
            const cityName = data.city || data.locality || data.principalSubdivision || 'Lokasi Anda';
            return {
                name: cityName,
                admin1: data.principalSubdivision || '',
                country: data.countryName || '',
                country_code: data.countryCode || '',
                latitude: lat,
                longitude: lon
            };
        } catch {
            return {
                name: 'Lokasi Anda',
                admin1: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
                country: '',
                country_code: '',
                latitude: lat,
                longitude: lon
            };
        }
    }

    // ===========================
    // CITY LOADING & SEO SYNC
    // ===========================
    async function loadCityByObject(city, { pushUrl = true } = {}) {
        const token = ++state.requestToken;
        hideStatus();
        dom.heroCard.classList.add('is-loading');

        try {
            const { weatherData, aqiData } = await fetchWeatherAndAqi(city.latitude, city.longitude);
            if (token !== state.requestToken) return;

            state.currentCity = city;
            state.weatherData = weatherData;
            state.aqiData = aqiData;

            saveStorage(STORAGE_KEYS.LAST, city);

            if (pushUrl) {
                syncUrl(city.name);
            }

            renderAll();
            updateDynamicSeo();
        } catch (err) {
            if (token !== state.requestToken) return;
            showStatus(err.message || 'Terjadi gangguan jaringan saat mengambil prakiraan cuaca.', () => {
                loadCityByObject(city, { pushUrl: false });
            });
        } finally {
            if (token === state.requestToken) {
                dom.heroCard.classList.remove('is-loading');
            }
        }
    }

    async function loadCityByName(name, { pushUrl = true } = {}) {
        const cleaned = name.trim();
        if (!cleaned) {
            showStatus('Masukkan nama kota terlebih dahulu, misalnya Jakarta, Bandung, atau Surabaya.');
            dom.cityInput.focus();
            return;
        }

        // Fast-path for popular presets to save a geocoding roundtrip
        const preset = POPULAR_CITIES.find((c) => c.name.toLowerCase() === cleaned.toLowerCase());
        if (preset) {
            await loadCityByObject(preset, { pushUrl });
            return;
        }

        hideStatus();
        dom.heroCard.classList.add('is-loading');
        try {
            const results = await geocodeSearch(cleaned, 1);
            if (!results.length) {
                dom.heroCard.classList.remove('is-loading');
                showStatus(`Kota "${cleaned}" tidak ditemukan. Coba periksa ejaan atau gunakan nama kota terdekat.`);
                return;
            }
            const first = results[0];
            await loadCityByObject({
                name: first.name,
                admin1: first.admin1 || '',
                country: first.country || '',
                country_code: first.country_code || '',
                latitude: first.latitude,
                longitude: first.longitude
            }, { pushUrl });
        } catch {
            dom.heroCard.classList.remove('is-loading');
            showStatus('Gagal terhubung ke layanan pencarian lokasi. Periksa koneksi internet Anda.', () => {
                loadCityByName(cleaned, { pushUrl });
            });
        }
    }

    function syncUrl(cityName) {
        try {
            const url = new URL(window.location.href);
            if (cityName && cityName !== 'Lokasi Anda') {
                url.searchParams.set('kota', cityName);
            } else {
                url.searchParams.delete('kota');
            }
            window.history.pushState({ kota: cityName }, '', url.toString());
        } catch {
            // file:// fallback safe ignore
        }
    }

    function updateDynamicSeo() {
        const city = state.currentCity;
        const w = state.weatherData;
        if (!city || !w) return;

        const tempStr = formatTemp(w.current.temperature_2m, true);
        const cond = getWmoInfo(w.current.weather_code).label;
        const maxStr = formatTemp(w.daily.temperature_2m_max[0], true);
        const minStr = formatTemp(w.daily.temperature_2m_min[0], true);
        const title = `Cuaca ${city.name} Hari Ini: ${tempStr} ${cond} — Prakiraan 7 Hari | Langit`;
        const desc = `Prakiraan cuaca ${city.name} saat ini ${tempStr} (${cond}), suhu ${minStr}–${maxStr}. Pantau grafik per jam, prakiraan 7 hari, kualitas udara AQI, dan indeks UV di Langit.`;

        document.title = title;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', desc);

        const ogTitle = document.getElementById('og-title');
        const ogDesc = document.getElementById('og-description');
        const ogUrl = document.getElementById('og-url');
        const canonical = document.getElementById('canonical-link');
        const targetCanonical = city.name && city.name !== 'Lokasi Anda'
            ? `${SITE_ORIGIN}?kota=${encodeURIComponent(city.name)}`
            : SITE_ORIGIN;

        if (ogTitle) ogTitle.setAttribute('content', title);
        if (ogDesc) ogDesc.setAttribute('content', desc);
        if (ogUrl) ogUrl.setAttribute('content', targetCanonical);
        if (canonical) canonical.setAttribute('href', targetCanonical);
    }

    // ===========================
    // RENDER PIPELINE
    // ===========================
    function renderAll() {
        if (!state.weatherData || !state.currentCity) return;
        renderCityChips();
        renderHero();
        renderHourly();
        renderMetrics();
        renderDaily();
        renderActivities();
    }

    function getCurrentHourIndex(weatherData) {
        const currentTime = weatherData.current.time; // e.g. "2026-12-20T18:15"
        const currentPrefix = currentTime.slice(0, 13); // "2026-12-20T18"
        const idx = weatherData.hourly.time.findIndex((t) => t.startsWith(currentPrefix));
        return idx >= 0 ? idx : 0;
    }

    function buildAdvisory(cur, daily, currentUv, aqiVal) {
        const rainProb = daily.precipitation_probability_max[0] ?? 0;
        const code = cur.weather_code;
        if (code >= 95) return 'Waspada potensi badai petir. Hindari area terbuka dan pohon tinggi saat hujan turun.';
        if (code >= 61 && code <= 82) return 'Sedang turun hujan. Siapkan payung atau jas hujan dan berhati-hati di jalan licin.';
        if (rainProb >= 60) return `Peluang hujan hari ini cukup tinggi (${rainProb}%). Sebaiknya bawa payung untuk aktivitas di luar.`;
        if (aqiVal !== null && aqiVal > 100) return `Kualitas udara kurang sehat (AQI ${aqiVal}). Pertimbangkan memakai masker saat beraktivitas di luar.`;
        if (currentUv >= 7) return `Indeks UV sedang tinggi (${currentUv.toFixed(1)}). Gunakan tabir surya dan kurangi paparan sinar matahari langsung.`;
        if (cur.apparent_temperature >= 34) return 'Udara terasa cukup panas dan lembap. Jaga hidrasi dengan minum air lebih sering.';
        if (!cur.is_day) return 'Cuaca malam ini relatif tenang dan nyaman untuk beristirahat maupun berkendara.';
        return 'Kondisi cuaca hari ini relatif kondusif untuk aktivitas harian dan perjalanan luar ruangan.';
    }

    function renderHero() {
        const city = state.currentCity;
        const w = state.weatherData;
        const cur = w.current;
        const daily = w.daily;
        const hourIdx = getCurrentHourIndex(w);

        const theme = getHeroTheme(cur.weather_code, cur.is_day);
        dom.heroCard.className = `hero-card ${theme.cls}`;
        const metaTheme = document.getElementById('meta-theme-color');
        if (metaTheme) metaTheme.setAttribute('content', theme.themeColor);

        const regionParts = [city.admin1, city.country].filter((p) => p && p !== city.name);
        const timeParts = parseLocalDateParts(cur.time);
        const tzAbbr = w.timezone_abbreviation || '';

        dom.heroEyebrow.textContent = cur.is_day ? 'Prakiraan Cuaca Siang Ini' : 'Prakiraan Cuaca Malam Ini';
        dom.cityHeading.textContent = city.name;
        dom.heroSubmeta.textContent = `${regionParts.join(', ')}${regionParts.length ? ' · ' : ''}Waktu setempat ${timeParts.timePart} ${tzAbbr}`.trim();

        dom.heroIcon.innerHTML = renderWeatherSvg(cur.weather_code, cur.is_day, 82);
        dom.heroTemp.textContent = formatTemp(cur.temperature_2m);
        dom.heroCondition.textContent = getWmoInfo(cur.weather_code).label;

        dom.heroFeels.textContent = formatTemp(cur.apparent_temperature, true);
        dom.heroMinmax.textContent = `${formatTemp(daily.temperature_2m_max[0])} / ${formatTemp(daily.temperature_2m_min[0])}`;
        const currentRainProb = w.hourly.precipitation_probability?.[hourIdx] ?? daily.precipitation_probability_max[0] ?? 0;
        dom.heroRain.textContent = `${currentRainProb}%`;

        const aqiVal = state.aqiData?.current?.us_aqi ?? null;
        if (aqiVal !== null) {
            const aqiMeta = classifyAqi(aqiVal);
            dom.heroAqiShort.textContent = `${Math.round(aqiVal)} · ${aqiMeta.label}`;
        } else {
            dom.heroAqiShort.textContent = 'Tidak tersedia';
        }

        const currentUv = w.hourly.uv_index?.[hourIdx] ?? 0;
        dom.heroAdvisory.textContent = buildAdvisory(cur, daily, currentUv, aqiVal);
        dom.heroUpdated.textContent = `Diperbarui ${timeParts.timePart} ${tzAbbr}`.trim();

        // Update save button state
        const isSaved = isCitySaved(city);
        dom.saveCityBtn.setAttribute('aria-pressed', String(isSaved));
        dom.saveCityLabel.textContent = isSaved ? 'Tersimpan' : 'Simpan';
    }

    function renderHourly() {
        const w = state.weatherData;
        const startIdx = getCurrentHourIndex(w);
        const slice = [];
        for (let i = startIdx; i < Math.min(startIdx + 24, w.hourly.time.length); i++) {
            const tp = parseLocalDateParts(w.hourly.time[i]);
            slice.push({
                label: i === startIdx ? 'Kini' : tp.timePart,
                tempC: w.hourly.temperature_2m[i],
                rain: w.hourly.precipitation_probability[i] ?? 0,
                wind: w.hourly.wind_speed_10m[i] ?? 0,
                code: w.hourly.weather_code[i],
                isDay: w.hourly.is_day[i],
                isNow: i === startIdx
            });
        }

        const subtitleMap = {
            temp: `Tren suhu 24 jam ke depan (${state.unit === 'C' ? '°C' : '°F'})`,
            rain: 'Probabilitas curah hujan per jam (%)',
            wind: 'Kecepatan angin permukaan per jam (km/j)'
        };
        dom.hourlySubtitle.textContent = subtitleMap[state.chartMode];

        renderHourlyChart(slice);

        dom.hourlyStrip.innerHTML = slice.map((item) => `
            <div class="hour-card${item.isNow ? ' is-now' : ''}">
                <span class="hour-time">${escapeHtml(item.label)}</span>
                <span class="hour-icon">${renderWeatherSvg(item.code, item.isDay, 28)}</span>
                <span class="hour-temp">${formatTemp(item.tempC)}</span>
                <span class="hour-rain${item.rain === 0 ? ' is-zero' : ''}">${item.rain}%</span>
            </div>
        `).join('');
    }

    function renderHourlyChart(hours) {
        if (!hours.length) return;
        const W = 680;
        const H = 152;
        const padL = 24;
        const padR = 24;
        const padT = 26;
        const padB = 26;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        if (state.chartMode === 'temp') {
            const vals = hours.map((h) => state.unit === 'F' ? (h.tempC * 9) / 5 + 32 : h.tempC);
            const minV = Math.min(...vals);
            const maxV = Math.max(...vals);
            const span = Math.max(maxV - minV, 3);

            const pts = vals.map((v, i) => {
                const x = padL + (i / Math.max(vals.length - 1, 1)) * plotW;
                const y = padT + plotH - ((v - minV) / span) * plotH;
                return { x, y, v, label: hours[i].label };
            });

            // Smooth cubic path
            let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
            for (let i = 0; i < pts.length - 1; i++) {
                const p0 = pts[i];
                const p1 = pts[i + 1];
                const midX = ((p0.x + p1.x) / 2).toFixed(1);
                linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
            }
            const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

            const markers = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1).map((p) => `
                <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#FFFFFF" stroke="#1B4F8A" stroke-width="2"/>
                <text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" class="chart-val-label">${Math.round(p.v)}°</text>
                <text x="${p.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" class="chart-label">${escapeHtml(p.label)}</text>
            `).join('');

            dom.hourlyChartWrap.innerHTML = `
                <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Grafik tren suhu 24 jam">
                    <defs>
                        <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#2468B3" stop-opacity="0.24"/>
                            <stop offset="100%" stop-color="#2468B3" stop-opacity="0.01"/>
                        </linearGradient>
                    </defs>
                    <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" class="chart-grid-line"/>
                    <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" class="chart-grid-line"/>
                    <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" class="chart-grid-line"/>
                    <path d="${areaPath}" fill="url(#tempFill)"/>
                    <path d="${linePath}" fill="none" stroke="#1B4F8A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    ${markers}
                </svg>
            `;
            return;
        }

        // Bar charts for rain (%) or wind (km/j)
        const isRain = state.chartMode === 'rain';
        const vals = hours.map((h) => isRain ? h.rain : h.wind);
        const maxV = isRain ? 100 : Math.max(20, Math.ceil(Math.max(...vals) / 10) * 10);
        const barStep = plotW / hours.length;
        const barW = Math.max(8, barStep * 0.54);
        const barColor = isRain ? '#2563EB' : '#0F766E';

        const bars = hours.map((h, i) => {
            const v = vals[i];
            const barH = Math.max(2, (v / maxV) * plotH);
            const x = padL + i * barStep + (barStep - barW) / 2;
            const y = padT + plotH - barH;
            const showLabel = i % 3 === 0 || i === hours.length - 1;
            const valText = isRain ? `${Math.round(v)}%` : `${Math.round(v)}`;
            return `
                <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="4" fill="${barColor}" fill-opacity="${v === 0 ? '0.16' : '0.82'}"/>
                ${showLabel ? `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(13, y - 6).toFixed(1)}" text-anchor="middle" class="chart-val-label">${valText}</text>` : ''}
                ${showLabel ? `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="chart-label">${escapeHtml(h.label)}</text>` : ''}
            `;
        }).join('');

        dom.hourlyChartWrap.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="${isRain ? 'Grafik peluang hujan 24 jam' : 'Grafik kecepatan angin 24 jam'}">
                <line x1="${padL}" y1="${padT}" x2="${W - padR}" y2="${padT}" class="chart-grid-line"/>
                <line x1="${padL}" y1="${padT + plotH / 2}" x2="${W - padR}" y2="${padT + plotH / 2}" class="chart-grid-line"/>
                <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" class="chart-grid-line"/>
                ${bars}
            </svg>
        `;
    }

    function classifyAqi(aqi) {
        if (aqi <= 50) return { label: 'Baik', cls: 'badge-good' };
        if (aqi <= 100) return { label: 'Sedang', cls: 'badge-warn' };
        if (aqi <= 150) return { label: 'Sensitif', cls: 'badge-warn' };
        return { label: 'Tidak Sehat', cls: 'badge-bad' };
    }

    function classifyUv(uv) {
        if (uv < 3) return { label: 'Rendah', cls: 'badge-good', tip: 'Aman tanpa perlindungan khusus di luar ruangan.' };
        if (uv < 6) return { label: 'Sedang', cls: 'badge-warn', tip: 'Gunakan tabir surya SPF 30+ jika berada di luar siang hari.' };
        if (uv < 8) return { label: 'Tinggi', cls: 'badge-warn', tip: 'Pakai topi, kacamata hitam, dan cari tempat teduh.' };
        if (uv < 11) return { label: 'Sangat Tinggi', cls: 'badge-bad', tip: 'Kurangi aktivitas langsung di bawah matahari pukul 10.00–15.00.' };
        return { label: 'Ekstrem', cls: 'badge-bad', tip: 'Hindari paparan sinar matahari langsung sebisa mungkin.' };
    }

    function renderMetrics() {
        const w = state.weatherData;
        const cur = w.current;
        const daily = w.daily;
        const hourIdx = getCurrentHourIndex(w);

        // 1. Air Quality
        const aqiCur = state.aqiData?.current;
        if (aqiCur && aqiCur.us_aqi !== null && aqiCur.us_aqi !== undefined) {
            const aqiVal = Math.round(aqiCur.us_aqi);
            const meta = classifyAqi(aqiVal);
            dom.aqiValue.textContent = aqiVal;
            dom.aqiBadge.textContent = meta.label;
            dom.aqiBadge.className = `badge ${meta.cls}`;
            dom.aqiThumb.style.left = `${clamp((aqiVal / 250) * 100, 3, 97)}%`;
            const pm25 = aqiCur.pm2_5 !== undefined ? aqiCur.pm2_5.toFixed(1) : '--';
            const pm10 = aqiCur.pm10 !== undefined ? aqiCur.pm10.toFixed(1) : '--';
            dom.aqiDetail.textContent = `PM2.5: ${pm25} µg/m³ · PM10: ${pm10} µg/m³`;
        } else {
            dom.aqiValue.textContent = '--';
            dom.aqiBadge.textContent = 'N/A';
            dom.aqiBadge.className = 'badge';
            dom.aqiDetail.textContent = 'Data kualitas udara belum tersedia untuk koordinat ini.';
        }

        // 2. UV Index
        const uvNow = w.hourly.uv_index?.[hourIdx] ?? 0;
        const uvMax = daily.uv_index_max?.[0] ?? uvNow;
        const uvMeta = classifyUv(uvNow);
        dom.uvValue.textContent = uvNow.toFixed(1);
        dom.uvMaxLabel.textContent = `Maks hari ini ${uvMax.toFixed(1)}`;
        dom.uvBadge.textContent = uvMeta.label;
        dom.uvBadge.className = `badge ${uvMeta.cls}`;
        dom.uvThumb.style.left = `${clamp((uvNow / 11) * 100, 3, 97)}%`;
        dom.uvDetail.textContent = uvMeta.tip;

        // 3. Wind & Compass
        const windSpd = Math.round(cur.wind_speed_10m ?? 0);
        const windGust = Math.round(cur.wind_gusts_10m ?? windSpd);
        const windDeg = Math.round(cur.wind_direction_10m ?? 0);
        dom.windSpeed.textContent = windSpd;
        dom.windDirLabel.textContent = `Dari ${getCardinalDirection(windDeg)} (${windDeg}°)`;
        dom.windGustLabel.textContent = `Hembusan maks ${windGust} km/j`;
        dom.compassNeedle.setAttribute('transform', `rotate(${windDeg} 44 44)`);

        // 4. Humidity & Dew Point
        const hum = Math.round(cur.relative_humidity_2m ?? 0);
        const dewC = w.hourly.dew_point_2m?.[hourIdx];
        dom.humidityValue.textContent = `${hum}%`;
        dom.humidityBar.style.width = `${clamp(hum, 0, 100)}%`;
        let humLabel = 'Nyaman';
        let humCls = 'badge-good';
        if (hum >= 80) { humLabel = 'Sangat Lembap'; humCls = 'badge-info'; }
        else if (hum >= 65) { humLabel = 'Lembap'; humCls = 'badge-info'; }
        else if (hum < 35) { humLabel = 'Kering'; humCls = 'badge-warn'; }
        dom.humidityBadge.textContent = humLabel;
        dom.humidityBadge.className = `badge ${humCls}`;
        dom.dewpointDetail.textContent = `Titik embun ${formatTemp(dewC, true)}`;

        // 5. Sunrise & Sunset Solar Arc
        const srParts = parseLocalDateParts(daily.sunrise[0]);
        const ssParts = parseLocalDateParts(daily.sunset[0]);
        const curParts = parseLocalDateParts(cur.time);
        dom.sunriseTime.textContent = srParts.timePart;
        dom.sunsetTime.textContent = ssParts.timePart;

        const srMin = srParts.hour * 60 + srParts.minute;
        const ssMin = ssParts.hour * 60 + ssParts.minute;
        const curMin = curParts.hour * 60 + curParts.minute;
        const totalMin = Math.max(ssMin - srMin, 1);
        const durH = Math.floor(totalMin / 60);
        const durM = totalMin % 60;
        dom.daylightDuration.textContent = `${durH}j ${durM}m`;

        const progress = clamp((curMin - srMin) / totalMin, 0, 1);
        const isSunUp = curMin >= srMin && curMin <= ssMin;
        renderSolarArc(progress, isSunUp);

        // 6. Pressure & Visibility
        const pressure = Math.round(cur.surface_pressure ?? 1013);
        const visMeters = w.hourly.visibility?.[hourIdx] ?? 10000;
        const visKm = (visMeters / 1000).toFixed(visMeters >= 10000 ? 0 : 1);
        const cloud = Math.round(cur.cloud_cover ?? 0);

        dom.pressureValue.textContent = pressure;
        let pressLabel = 'Normal';
        let pressCls = 'badge-good';
        if (pressure < 1005) { pressLabel = 'Rendah'; pressCls = 'badge-warn'; }
        else if (pressure > 1020) { pressLabel = 'Tinggi'; pressCls = 'badge-info'; }
        dom.pressureBadge.textContent = pressLabel;
        dom.pressureBadge.className = `badge ${pressCls}`;
        dom.visibilityValue.textContent = `${visKm} km`;
        dom.cloudValue.textContent = `${cloud}%`;
    }

    function renderSolarArc(progress, isSunUp) {
        // Quadratic Bezier from (14,48) via control (90,-10) to (166,48)
        const t = progress;
        const x = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 90 + t * t * 166;
        const y = (1 - t) * (1 - t) * 48 + 2 * (1 - t) * t * -10 + t * t * 48;

        dom.solarArcWrap.innerHTML = `
            <svg viewBox="0 0 180 56" width="180" height="54" fill="none">
                <line x1="8" y1="48" x2="172" y2="48" stroke="#CBD5E1" stroke-width="1.2"/>
                <path d="M 14 48 Q 90 -10 166 48" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="4 4"/>
                <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${isSunUp ? '#F59E0B' : '#64748B'}" stroke="#FFFFFF" stroke-width="2"/>
            </svg>
        `;
    }

    function renderDaily() {
        const d = state.weatherData.daily;
        const weekMin = Math.min(...d.temperature_2m_min);
        const weekMax = Math.max(...d.temperature_2m_max);
        const span = Math.max(weekMax - weekMin, 1);

        dom.dailyList.innerHTML = d.time.map((dateStr, i) => {
            const minT = d.temperature_2m_min[i];
            const maxT = d.temperature_2m_max[i];
            const leftPct = ((minT - weekMin) / span) * 100;
            const widthPct = Math.max(((maxT - minT) / span) * 100, 10);
            const rainProb = d.precipitation_probability_max[i] ?? 0;
            const rainSum = (d.precipitation_sum[i] ?? 0).toFixed(1);
            const windMax = Math.round(d.wind_speed_10m_max[i] ?? 0);
            const uvMax = (d.uv_index_max[i] ?? 0).toFixed(1);
            const sr = parseLocalDateParts(d.sunrise[i]).timePart;
            const ss = parseLocalDateParts(d.sunset[i]).timePart;
            const condLabel = getWmoInfo(d.weather_code[i]).label;

            return `
                <li class="daily-item">
                    <button type="button" class="daily-trigger" aria-expanded="false" data-day-index="${i}">
                        <span class="daily-day-col">
                            <span class="daily-day">${escapeHtml(getDayNameFromISO(dateStr, i))}</span>
                            <span class="daily-date">${escapeHtml(formatShortDate(dateStr))}</span>
                        </span>
                        <span class="daily-icon" title="${escapeHtml(condLabel)}">${renderWeatherSvg(d.weather_code[i], 1, 28)}</span>
                        <span class="daily-rain${rainProb === 0 ? ' is-zero' : ''}">${rainProb}%</span>
                        <span class="daily-temp-range">
                            <span class="daily-min">${formatTemp(minT)}</span>
                            <span class="range-track" aria-hidden="true">
                                <span class="range-fill" style="left:${leftPct.toFixed(1)}%; width:${widthPct.toFixed(1)}%;"></span>
                            </span>
                            <span class="daily-max">${formatTemp(maxT)}</span>
                        </span>
                    </button>
                    <div class="daily-details" id="day-detail-${i}" hidden>
                        <div class="daily-detail-box">
                            <span>Kondisi</span>
                            <strong>${escapeHtml(condLabel)}</strong>
                        </div>
                        <div class="daily-detail-box">
                            <span>Curah Hujan</span>
                            <strong>${rainSum} mm (${rainProb}%)</strong>
                        </div>
                        <div class="daily-detail-box">
                            <span>Angin Maks / UV Maks</span>
                            <strong>${windMax} km/j · UV ${uvMax}</strong>
                        </div>
                        <div class="daily-detail-box">
                            <span>Matahari</span>
                            <strong>${sr} – ${ss}</strong>
                        </div>
                    </div>
                </li>
            `;
        }).join('');
    }

    function renderActivities() {
        const w = state.weatherData;
        const cur = w.current;
        const daily = w.daily;
        const hourIdx = getCurrentHourIndex(w);
        const rainProb = daily.precipitation_probability_max[0] ?? 0;
        const uvMax = daily.uv_index_max[0] ?? 0;
        const aqi = state.aqiData?.current?.us_aqi ?? 45;
        const wind = cur.wind_speed_10m ?? 0;
        const hum = cur.relative_humidity_2m ?? 60;
        const visKm = (w.hourly.visibility?.[hourIdx] ?? 10000) / 1000;

        // 1. Outdoor Exercise
        let sport = { status: 'Ideal', cls: 'badge-good', note: 'Suhu dan kualitas udara mendukung lari atau bersepeda.' };
        if (cur.weather_code >= 61 || rainProb >= 70) {
            sport = { status: 'Kurang Ideal', cls: 'badge-warn', note: 'Berpotensi hujan, lebih aman berolahraga di dalam ruangan.' };
        } else if (aqi > 100) {
            sport = { status: 'Waspada', cls: 'badge-bad', note: `AQI ${Math.round(aqi)} kurang sehat untuk latihan intensitas tinggi.` };
        } else if (cur.apparent_temperature >= 34) {
            sport = { status: 'Cukup Baik', cls: 'badge-warn', note: 'Cukup panas; pilih waktu pagi atau sore hari.' };
        }

        // 2. Laundry Drying
        let dry = { status: 'Ideal', cls: 'badge-good', note: 'Cahaya matahari dan angin membantu pakaian cepat kering.' };
        if (rainProb >= 60 || cur.weather_code >= 51) {
            dry = { status: 'Kurang Ideal', cls: 'badge-bad', note: 'Peluang hujan tinggi, jemur di tempat beratap.' };
        } else if (hum >= 80 || cur.cloud_cover >= 80) {
            dry = { status: 'Cukup Baik', cls: 'badge-warn', note: 'Kelembapan tinggi membuat pengeringan lebih lambat.' };
        }

        // 3. Driving / Commuting
        let drive = { status: 'Lancar', cls: 'badge-good', note: `Jarak pandang baik (${visKm.toFixed(0)} km) dan angin tenang.` };
        if (cur.weather_code >= 95 || visKm < 3) {
            drive = { status: 'Waspada', cls: 'badge-bad', note: 'Visibilitas terbatas atau hujan petir, kurangi kecepatan.' };
        } else if (cur.weather_code >= 51 || wind >= 35) {
            drive = { status: 'Hati-hati', cls: 'badge-warn', note: 'Jalan berpotensi licin atau hembusan angin cukup kencang.' };
        }

        // 4. UV / Sun Protection
        let sun = { status: 'Aman', cls: 'badge-good', note: 'Paparan UV hari ini tergolong rendah.' };
        if (uvMax >= 8) {
            sun = { status: 'Wajib SPF', cls: 'badge-bad', note: `Puncak UV ${uvMax.toFixed(1)}. Gunakan tabir surya & topi saat siang.` };
        } else if (uvMax >= 4) {
            sun = { status: 'Disarankan', cls: 'badge-warn', note: `Puncak UV ${uvMax.toFixed(1)}. Pakai SPF 30+ bila beraktivitas di luar.` };
        }

        const items = [
            { title: 'Olahraga Luar Ruang', ...sport },
            { title: 'Menjemur Pakaian', ...dry },
            { title: 'Berkendara', ...drive },
            { title: 'Perlindungan Sinar UV', ...sun }
        ];

        dom.activityList.innerHTML = items.map((it) => `
            <li class="activity-item">
                <div>
                    <p class="activity-title">${escapeHtml(it.title)}</p>
                    <p class="activity-note">${escapeHtml(it.note)}</p>
                </div>
                <span class="badge ${it.cls}">${escapeHtml(it.status)}</span>
            </li>
        `).join('');
    }

    // ===========================
    // SAVED CITIES & CHIPS BAR
    // ===========================
    function isCitySaved(city) {
        if (!city) return false;
        return state.savedCities.some(
            (c) => c.name.toLowerCase() === city.name.toLowerCase() && (c.country_code || '') === (city.country_code || '')
        );
    }

    function toggleSaveCurrentCity() {
        const city = state.currentCity;
        if (!city) return;
        if (isCitySaved(city)) {
            state.savedCities = state.savedCities.filter(
                (c) => !(c.name.toLowerCase() === city.name.toLowerCase() && (c.country_code || '') === (city.country_code || ''))
            );
            showToast(`${city.name} dihapus dari daftar tersimpan.`);
        } else {
            state.savedCities = [city, ...state.savedCities].slice(0, 8);
            showToast(`${city.name} disimpan ke daftar cepat.`);
        }
        saveStorage(STORAGE_KEYS.SAVED, state.savedCities);
        renderCityChips();
        renderHero();
    }

    function renderCityChips() {
        const currentName = state.currentCity?.name?.toLowerCase() || '';
        const savedNames = new Set(state.savedCities.map((c) => c.name.toLowerCase()));

        const savedHtml = state.savedCities.map((city) => {
            const isCur = city.name.toLowerCase() === currentName;
            return `<a class="city-chip is-saved${isCur ? ' is-current' : ''}" href="?kota=${encodeURIComponent(city.name)}" data-saved-city="${escapeHtml(city.name)}">${escapeHtml(city.name)}</a>`;
        }).join('');

        const popularHtml = POPULAR_CITIES
            .filter((c) => !savedNames.has(c.name.toLowerCase()))
            .map((city) => {
                const isCur = city.name.toLowerCase() === currentName;
                return `<a class="city-chip${isCur ? ' is-current' : ''}" href="?kota=${encodeURIComponent(city.name)}" data-city="${escapeHtml(city.name)}">${escapeHtml(city.name)}</a>`;
            }).join('');

        dom.cityChips.innerHTML = savedHtml
            ? `${savedHtml}<span class="city-bar-divider" aria-hidden="true"></span>${popularHtml}`
            : popularHtml;
    }

    // ===========================
    // AUTOCOMPLETE SEARCH
    // ===========================
    let searchDebounce = null;

    function closeSuggestions() {
        dom.suggestions.hidden = true;
        dom.cityInput.setAttribute('aria-expanded', 'false');
        dom.cityInput.setAttribute('aria-activedescendant', '');
        state.activeSuggestionIndex = -1;
    }

    function renderSuggestions(results) {
        state.suggestions = results;
        state.activeSuggestionIndex = -1;
        if (!results.length) {
            closeSuggestions();
            return;
        }

        dom.suggestions.innerHTML = results.map((loc, idx) => {
            const region = [loc.admin1, loc.country].filter(Boolean).join(', ');
            return `
                <li class="suggestion-item" id="sug-${idx}" role="option" aria-selected="false" data-sug-index="${idx}">
                    <span class="suggestion-main">
                        <span class="suggestion-name">${escapeHtml(loc.name)}</span>
                        <span class="suggestion-region">${escapeHtml(region)}</span>
                    </span>
                    <span class="suggestion-code">${escapeHtml(loc.country_code || 'LOC')}</span>
                </li>
            `;
        }).join('');

        dom.suggestions.hidden = false;
        dom.cityInput.setAttribute('aria-expanded', 'true');
    }

    function selectSuggestion(index) {
        const loc = state.suggestions[index];
        if (!loc) return;
        dom.cityInput.value = loc.name;
        closeSuggestions();
        loadCityByObject({
            name: loc.name,
            admin1: loc.admin1 || '',
            country: loc.country || '',
            country_code: loc.country_code || '',
            latitude: loc.latitude,
            longitude: loc.longitude
        });
    }

    // ===========================
    // EVENT LISTENERS
    // ===========================
    function bindEvents() {
        dom.searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (state.activeSuggestionIndex >= 0 && state.suggestions[state.activeSuggestionIndex]) {
                selectSuggestion(state.activeSuggestionIndex);
                return;
            }
            closeSuggestions();
            loadCityByName(dom.cityInput.value);
        });

        dom.cityInput.addEventListener('input', () => {
            const q = dom.cityInput.value.trim();
            clearTimeout(searchDebounce);
            if (q.length < 2) {
                closeSuggestions();
                return;
            }
            searchDebounce = setTimeout(async () => {
                try {
                    const results = await geocodeSearch(q, 6);
                    if (dom.cityInput.value.trim() === q) {
                        renderSuggestions(results);
                    }
                } catch {
                    closeSuggestions();
                }
            }, 240);
        });

        dom.cityInput.addEventListener('keydown', (e) => {
            if (dom.suggestions.hidden || !state.suggestions.length) return;
            const items = dom.suggestions.querySelectorAll('.suggestion-item');
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                state.activeSuggestionIndex = (state.activeSuggestionIndex + 1) % items.length;
                updateActiveSuggestion(items);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                state.activeSuggestionIndex = (state.activeSuggestionIndex - 1 + items.length) % items.length;
                updateActiveSuggestion(items);
            } else if (e.key === 'Escape') {
                closeSuggestions();
            }
        });

        dom.suggestions.addEventListener('click', (e) => {
            const item = e.target.closest('.suggestion-item');
            if (!item) return;
            selectSuggestion(Number(item.dataset.sugIndex));
        });

        document.addEventListener('click', (e) => {
            if (!dom.searchForm.contains(e.target)) {
                closeSuggestions();
            }
        });

        // Geolocation
        dom.geoBtn.addEventListener('click', () => {
            if (!('geolocation' in navigator)) {
                showStatus('Browser Anda tidak mendukung deteksi lokasi otomatis.');
                return;
            }
            dom.geoBtn.disabled = true;
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    try {
                        const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
                        await loadCityByObject(loc);
                        showToast(`Menampilkan cuaca di ${loc.name}`);
                    } finally {
                        dom.geoBtn.disabled = false;
                    }
                },
                (err) => {
                    dom.geoBtn.disabled = false;
                    if (err.code === err.PERMISSION_DENIED) {
                        showStatus('Izin lokasi ditolak. Aktifkan izin lokasi di browser atau cari kota secara manual.');
                    } else {
                        showStatus('Tidak dapat mendeteksi posisi Anda saat ini. Silakan cari nama kota di kolom pencarian.');
                    }
                },
                { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
            );
        });

        // Unit toggle (°C / °F)
        dom.unitBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextUnit = btn.dataset.unit;
                if (nextUnit === state.unit) return;
                state.unit = nextUnit;
                saveStorage(STORAGE_KEYS.UNIT, state.unit);
                syncUnitButtons();
                renderAll();
                updateDynamicSeo();
            });
        });

        // Hourly chart tabs
        dom.segBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.chartMode;
                if (mode === state.chartMode) return;
                state.chartMode = mode;
                dom.segBtns.forEach((b) => {
                    const active = b.dataset.chartMode === mode;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-selected', String(active));
                });
                if (state.weatherData) renderHourly();
            });
        });

        // 7-day accordion expansion
        dom.dailyList.addEventListener('click', (e) => {
            const trigger = e.target.closest('.daily-trigger');
            if (!trigger) return;
            const idx = trigger.dataset.dayIndex;
            const detail = document.getElementById(`day-detail-${idx}`);
            if (!detail) return;
            const expanded = trigger.getAttribute('aria-expanded') === 'true';
            trigger.setAttribute('aria-expanded', String(!expanded));
            detail.hidden = expanded;
        });

        // City links (both quick chips & SEO regional city directory)
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[data-city], a[data-saved-city]');
            if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            const savedName = link.dataset.savedCity;
            if (savedName) {
                const savedObj = state.savedCities.find((c) => c.name === savedName);
                if (savedObj) {
                    loadCityByObject(savedObj);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                }
            }
            const cityName = link.dataset.city || savedName;
            if (cityName) {
                loadCityByName(cityName);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });

        // Hero action buttons
        dom.saveCityBtn.addEventListener('click', toggleSaveCurrentCity);

        dom.shareBtn.addEventListener('click', async () => {
            const url = window.location.href;
            const cityName = state.currentCity?.name || 'Indonesia';
            try {
                if (navigator.share) {
                    await navigator.share({
                        title: document.title,
                        text: `Cek prakiraan cuaca ${cityName} di Langit`,
                        url
                    });
                    return;
                }
                if (navigator.clipboard) {
                    await navigator.clipboard.writeText(url);
                    showToast('Tautan cuaca berhasil disalin.');
                    return;
                }
            } catch {
                // User cancelled share or clipboard blocked
            }
            showToast('Salin tautan dari bilah alamat browser.');
        });

        dom.refreshBtn.addEventListener('click', () => {
            if (state.currentCity) {
                loadCityByObject(state.currentCity, { pushUrl: false });
                showToast('Memperbarui data cuaca…');
            }
        });

        dom.statusRetry.addEventListener('click', () => {
            if (typeof state.lastRetryAction === 'function') {
                state.lastRetryAction();
            }
        });

        // Browser Back / Forward support
        window.addEventListener('popstate', () => {
            const params = new URLSearchParams(window.location.search);
            const kota = params.get('kota');
            if (kota) {
                loadCityByName(kota, { pushUrl: false });
            } else {
                loadCityByObject(POPULAR_CITIES[0], { pushUrl: false });
            }
        });
    }

    function updateActiveSuggestion(items) {
        items.forEach((el, i) => {
            const active = i === state.activeSuggestionIndex;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-selected', String(active));
            if (active) {
                dom.cityInput.setAttribute('aria-activedescendant', el.id);
                el.scrollIntoView({ block: 'nearest' });
            }
        });
    }

    function syncUnitButtons() {
        dom.unitBtns.forEach((btn) => {
            const active = btn.dataset.unit === state.unit;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    // ===========================
    // BOOTSTRAP
    // ===========================
    function init() {
        syncUnitButtons();
        renderCityChips();
        bindEvents();

        const params = new URLSearchParams(window.location.search);
        const queryKota = params.get('kota');
        if (queryKota && queryKota.trim()) {
            loadCityByName(queryKota.trim(), { pushUrl: false });
            return;
        }

        const lastCity = loadStorage(STORAGE_KEYS.LAST, null);
        if (lastCity && typeof lastCity.latitude === 'number' && typeof lastCity.longitude === 'number') {
            loadCityByObject(lastCity, { pushUrl: false });
            return;
        }

        loadCityByObject(POPULAR_CITIES[0], { pushUrl: false });
    }

    init();
})();
