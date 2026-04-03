// HOME.JS - Dashboard Logic

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';

const userId = currentUser.id;

document.getElementById('user-name').textContent = currentUser.name;

const currentDate = new Date();
const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
document.getElementById('current-date').textContent = currentDate.toLocaleDateString('en-US', options);

// Prestige badge
if (hasItem('prestige')) {
    document.getElementById('prestige-badge-slot').innerHTML = '<span class="prestige-badge">💎 Prestige</span>';
}

// Logout
document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Are you sure you want to sign out?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
});

// Quote of the Day
const quotes = [
    { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
    { text: "Love is not about possession. Love is about appreciation.", author: "Osho" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue.", author: "Winston Churchill" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "In the end, we only regret the chances we didn't take.", author: "Lewis Carroll" },
    { text: "Love yourself first and everything else falls into line.", author: "Lucille Ball" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
    { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
    { text: "The greatest glory in living lies not in never falling, but in rising.", author: "Nelson Mandela" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "It does not matter how slowly you go, as long as you do not stop.", author: "Confucius" }
];

function getQuoteOfTheDay() {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem('quoteDate');
    if (savedDate !== today) {
        const q = quotes[Math.floor(Math.random() * quotes.length)];
        localStorage.setItem('quoteOfTheDay', JSON.stringify(q));
        localStorage.setItem('quoteDate', today);
        return q;
    }
    return JSON.parse(localStorage.getItem('quoteOfTheDay'));
}

const todayQuote = getQuoteOfTheDay();
document.getElementById('home-quote').textContent = `"${todayQuote.text}"`;
document.getElementById('home-quote-author').textContent = `— ${todayQuote.author}`;

// Daily Login Bonus
function checkDailyBonus() {
    const stats = JSON.parse(localStorage.getItem(`gameStats_${userId}`)) || {};
    const today = new Date().toDateString();
    if (stats.lastDailyBonus !== today) {
        stats.lastDailyBonus = today;
        localStorage.setItem(`gameStats_${userId}`, JSON.stringify(stats));
        addPoints(15, 'Daily login bonus');
        document.getElementById('daily-bonus-banner').classList.remove('hidden');
    }
}

// Stats
function loadStats() {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    document.getElementById('total-journals').textContent = journals.length;

    const stats = JSON.parse(localStorage.getItem(`stats_${userId}`)) || { journalStreak: 0 };
    document.getElementById('journal-streak').textContent = stats.journalStreak || 0;

    const wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    document.getElementById('total-wishes').textContent = wishlist.length;
    document.getElementById('completed-wishes').textContent = wishlist.filter(w => w.completed).length;

    document.getElementById('total-points').textContent = getPoints().toLocaleString();

    const gameStats = JSON.parse(localStorage.getItem(`gameStats_${userId}`)) || {};
    const gamesWon = (gameStats.memoryMatchWins || 0) + (gameStats.wordScrambleWins || 0);
    document.getElementById('games-won').textContent = gamesWon;
}

// Recent Journals
function loadRecentJournals() {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const container = document.getElementById('recent-journals');

    if (journals.length === 0) {
        container.innerHTML = '<p class="empty-state">No journal entries yet. Start writing! ✍️</p>';
        return;
    }

    const moodEmojis = { happy: '😊', love: '😍', excited: '🤩', sad: '😢', neutral: '😐', grateful: '🙏', anxious: '😰', creative: '🎨' };
    const recent = journals.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    container.innerHTML = recent.map(j => `
        <div class="recent-journal-item">
            <div class="journal-item-header">
                <h4 class="journal-item-title">${j.title}</h4>
                <span class="journal-item-mood">${moodEmojis[j.mood] || '😊'}</span>
            </div>
            <p class="journal-item-date">${new Date(j.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            <p class="journal-item-preview">${j.content}</p>
        </div>
    `).join('');
}

// Active Buffs
function loadActiveBufss() {
    const buffs = getActiveBuffs();
    const keys = Object.keys(buffs);
    if (keys.length === 0) return;

    const buffNames = {
        xpMultiplier: '✨ XP Rush — 1.5× all points',
        scoreBooster: '⚡ Score Booster — 2× arcade points',
        streakShield: '🛡️ Streak Shield active',
        luckyCharm: '🎯 Lucky Charm ready'
    };

    document.getElementById('buffs-section').classList.remove('hidden');
    document.getElementById('buffs-list').innerHTML = keys.map(k => {
        const buff = buffs[k];
        const remaining = Math.max(0, Math.round((buff.expiresAt - Date.now()) / 60000));
        const label = buffNames[k] || k;
        return `<div class="buff-indicator">${label} <span style="opacity:0.6;font-size:11px">${remaining}m left</span></div>`;
    }).join('');
}

// Init
checkDailyBonus();
loadStats();
loadRecentJournals();
loadActiveBufss();
