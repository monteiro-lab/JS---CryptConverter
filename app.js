const CURRENCIES = [
    { code: 'USD', country: 'us', name: 'Dólar Americano' },
    { code: 'BRL', country: 'br', name: 'Real Brasileiro' },
    { code: 'EUR', country: 'eu', name: 'Euro' },
    { code: 'GBP', country: 'gb', name: 'Libra Esterlina' },
    { code: 'JPY', country: 'jp', name: 'Iene Japonês' },
    { code: 'CAD', country: 'ca', name: 'Dólar Canadense' },
    { code: 'AUD', country: 'au', name: 'Dólar Australiano' },
    { code: 'CHF', country: 'ch', name: 'Franco Suíço' },
    { code: 'CNY', country: 'cn', name: 'Yuan Chinês' },
    { code: 'INR', country: 'in', name: 'Rúpia Indiana' },
    { code: 'MXN', country: 'mx', name: 'Peso Mexicano' },
    { code: 'ARS', country: 'ar', name: 'Peso Argentino' }
];

const CACHE_TTL_MS = 10 * 60 * 1000;
const API_URL = 'https://open.er-api.com/v6/latest/';
const INSIGHTS_API_URL = 'http://localhost:3000/api/insights';

const state = {
    amount: 1,
    from: 'JPY',
    to: 'AUD',
    rates: {},
    status: 'idle',
    errorMessage: ''
};

const els = {
    amountInput: document.getElementById('amount'),
    swapBtn: document.getElementById('swap-btn'),
    convertedAmountDisplay: document.getElementById('converted-amount'),
    rateInfoDisplay: document.getElementById('exchange-rate-info'),
    loadingIndicator: document.getElementById('loading-indicator'),
    resultDisplay: document.getElementById('result-display'),
    errorMessage: document.getElementById('error-message'),
    insightsList: document.getElementById('ai-insights-list'),
    selectedFrom: document.getElementById('selected-from'),
    optionsFrom: document.getElementById('options-from'),
    selectedTo: document.getElementById('selected-to'),
    optionsTo: document.getElementById('options-to'),
    customSelectFrom: document.getElementById('select-from'),
    customSelectTo: document.getElementById('select-to')
};

function init() {
    populateCustomSelects();
    updateCustomSelectUI('from', state.from);
    updateCustomSelectUI('to', state.to);
    els.amountInput.value = state.amount;
    bindEvents();
    processConversion();
}

function getOptionHTML(currency) {
    return `<img src="https://flagcdn.com/w20/${currency.country}.png" class="flag-img" alt="${currency.code}"> <span>${currency.code} - ${currency.name}</span>`;
}

function populateCustomSelects() {
    const optionsHTML = CURRENCIES.map(c => `<div data-value="${c.code}">${getOptionHTML(c)}</div>`).join('');
    els.optionsFrom.innerHTML = optionsHTML;
    els.optionsTo.innerHTML = optionsHTML;
}

function updateCustomSelectUI(type, currencyCode) {
    const currency = CURRENCIES.find(c => c.code === currencyCode);
    if (type === 'from') els.selectedFrom.innerHTML = getOptionHTML(currency);
    if (type === 'to') els.selectedTo.innerHTML = getOptionHTML(currency);
}

function bindEvents() {
    els.amountInput.addEventListener('input', debounce((e) => {
        state.amount = parseFloat(e.target.value) || 0;
        processConversion();
    }, 300));

    els.selectedFrom.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllSelects(els.customSelectFrom);
        els.optionsFrom.classList.toggle('hidden');
        els.customSelectFrom.classList.toggle('active');
    });

    els.selectedTo.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllSelects(els.customSelectTo);
        els.optionsTo.classList.toggle('hidden');
        els.customSelectTo.classList.toggle('active');
    });

    els.optionsFrom.addEventListener('click', (e) => {
        const item = e.target.closest('div[data-value]');
        if (!item) return;
        state.from = item.getAttribute('data-value');
        updateCustomSelectUI('from', state.from);
        els.optionsFrom.classList.add('hidden');
        els.customSelectFrom.classList.remove('active');
        processConversion();
    });

    els.optionsTo.addEventListener('click', (e) => {
        const item = e.target.closest('div[data-value]');
        if (!item) return;
        state.to = item.getAttribute('data-value');
        updateCustomSelectUI('to', state.to);
        els.optionsTo.classList.add('hidden');
        els.customSelectTo.classList.remove('active');
        processConversion();
    });

    els.swapBtn.addEventListener('click', () => {
        const card = document.querySelector('.card');
        card.style.transform = 'scale(0.98)';
        setTimeout(() => card.style.transform = 'scale(1)', 150);
        [state.from, state.to] = [state.to, state.from];
        updateCustomSelectUI('from', state.from);
        updateCustomSelectUI('to', state.to);
        processConversion();
    });

    document.addEventListener('click', () => closeAllSelects());
}

function closeAllSelects(exceptNode) {
    if (exceptNode !== els.customSelectFrom) {
        els.optionsFrom.classList.add('hidden');
        els.customSelectFrom.classList.remove('active');
    }
    if (exceptNode !== els.customSelectTo) {
        els.optionsTo.classList.add('hidden');
        els.customSelectTo.classList.remove('active');
    }
}

async function processConversion() {
    if (state.amount <= 0) {
        updateState('error', 'Informe um valor maior que zero.');
        return;
    }

    updateState('loading');
    try {
        await fetchRates(state.from);
        updateState('success');
        await generateInsightsDemo();
    } catch (error) {
        console.error('erro ao buscar taxas:', error);
        updateState('error', 'Erro ao buscar taxas de câmbio.');
    }
}

async function fetchRates(baseCurrency) {
    const cacheKey = `rates_${baseCurrency}`;
    const cachedData = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    const now = Date.now();

    if (cachedData && now - cachedData.timestamp < CACHE_TTL_MS) {
        state.rates = cachedData.rates;
        return;
    }

    const response = await fetch(`${API_URL}${baseCurrency}`);
    if (!response.ok) throw new Error('falha na API de câmbio');

    const data = await response.json();
    state.rates = data.rates;
    localStorage.setItem(cacheKey, JSON.stringify({ timestamp: now, rates: data.rates }));
}

function updateState(status, errorMsg = '') {
    state.status = status;
    state.errorMessage = errorMsg;
    updateDOM();
}

function updateDOM() {
    const rate = state.rates[state.to];
    const convertedValue = rate ? state.amount * rate : null;

    els.loadingIndicator.classList.toggle('hidden', state.status !== 'loading');
    els.resultDisplay.classList.toggle('hidden', state.status !== 'success');
    els.errorMessage.classList.toggle('hidden', state.status !== 'error');

    if (state.status === 'error') {
        els.errorMessage.textContent = state.errorMessage;
        els.convertedAmountDisplay.textContent = '--';
        els.rateInfoDisplay.textContent = '--';
        return;
    }

    if (state.status === 'loading') {
        els.convertedAmountDisplay.textContent = '--';
        els.rateInfoDisplay.textContent = '--';
        return;
    }

    if (rate) {
        els.convertedAmountDisplay.textContent = convertedValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        els.rateInfoDisplay.textContent = `1 ${state.from} = ${rate.toFixed(4)} ${state.to}`;
    } else {
        els.convertedAmountDisplay.textContent = '--';
        els.rateInfoDisplay.textContent = 'Taxa não disponível.';
    }
}

async function generateInsightsDemo() {
    const rate = state.rates[state.to];
    if (!rate) {
        els.insightsList.innerHTML = '<li>Taxa não disponível para gerar insights.</li>';
        return;
    }

    els.insightsList.innerHTML = '<li>Carregando contexto do mercado...</li>';
    try {
        const response = await fetch(INSIGHTS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: state.from, to: state.to, rate: rate.toFixed(4) })
        });
        const data = await response.json();
        if (!response.ok || !data.insights) throw new Error(data.error || 'resposta inválida da API de insights');
        els.insightsList.innerHTML = data.insights.map(i => `<li>${i}</li>`).join('');
    } catch (error) {
        console.error('erro de insights:', error);
        els.insightsList.innerHTML = [
            'Falha ao gerar insights de IA.',
            'Verifique se o proxy está rodando em http://localhost:3000.',
            'Veja se OPENAI_API_KEY está configurada corretamente.'
        ].map(i => `<li>${i}</li>`).join('');
    }
}

function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

function initNetworkAnimation() {
    const canvas = document.getElementById('network-canvas');
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 1.2;
            this.vy = (Math.random() - 0.5) * 1.2;
            this.radius = Math.random() * 2 + 1;
        }
        update() {
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0, 242, 254, 0.8)';
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const numParticles = Math.min(Math.floor(window.innerWidth / 20), 80);
        for (let i = 0; i < numParticles; i++) particles.push(new Particle());
    }
    initParticles();

    function animate() {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    const opacity = 1 - distance / 150;
                    ctx.strokeStyle = `rgba(176, 38, 255, ${opacity})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
}

initNetworkAnimation();
init();
