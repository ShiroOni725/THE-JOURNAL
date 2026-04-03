// SHOP.JS - Points Shop

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

function refreshBalance() {
    const pts = getPoints();
    document.getElementById('shop-points').textContent = pts.toLocaleString();
}

// Shop catalog
const shopItems = [
    {
        id: 'theme_night',
        name: 'Night Owl',
        icon: '🌙',
        desc: 'Transform the entire app into a stunning dark purple theme. Perfect for late-night journaling.',
        price: 150,
        category: 'Theme',
        banner: 'linear-gradient(135deg, #0f0a14, #1e1428)',
        bannerColor: '#e879f9',
        type: 'theme',
        themeKey: 'night',
        permanent: true
    },
    {
        id: 'theme_cherry',
        name: 'Cherry Blossom',
        icon: '🌸',
        desc: 'A delicate deep rose theme that brings a softer, more refined look.',
        price: 100,
        category: 'Theme',
        banner: 'linear-gradient(135deg, #be185d, #db2777)',
        type: 'theme',
        themeKey: 'cherry',
        permanent: true
    },
    {
        id: 'theme_golden',
        name: 'Golden Hour',
        icon: '⭐',
        desc: 'Luxurious warm gold tones for a premium, glowing experience.',
        price: 200,
        category: 'Theme',
        banner: 'linear-gradient(135deg, #d97706, #f59e0b)',
        type: 'theme',
        themeKey: 'golden',
        permanent: true
    },
    {
        id: 'scoreBooster',
        name: 'Score Booster',
        icon: '⚡',
        desc: 'Double your points from all arcade games for the next 2 hours.',
        price: 80,
        category: 'Buff',
        banner: 'linear-gradient(135deg, #1e40af, #3b82f6)',
        duration: 2 * 60 * 60 * 1000,
        durationLabel: '2 hours',
        value: 2,
        type: 'buff',
        buffKey: 'scoreBooster',
        permanent: false
    },
    {
        id: 'xpMultiplier',
        name: 'XP Rush',
        icon: '✨',
        desc: 'Earn 1.5× points from everything — journaling, wishes, quotes — for 24 hours.',
        price: 120,
        category: 'Buff',
        banner: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
        duration: 24 * 60 * 60 * 1000,
        durationLabel: '24 hours',
        value: 1.5,
        type: 'buff',
        buffKey: 'xpMultiplier',
        permanent: false
    },
    {
        id: 'streakShield',
        name: 'Streak Shield',
        icon: '🛡️',
        desc: 'Protects your journaling streak from breaking for 1 full day. Never miss a day.',
        price: 75,
        category: 'Buff',
        banner: 'linear-gradient(135deg, #064e3b, #059669)',
        duration: 24 * 60 * 60 * 1000,
        durationLabel: '24 hours',
        value: 1,
        type: 'buff',
        buffKey: 'streakShield',
        permanent: false
    },
    {
        id: 'prestige',
        name: 'Prestige Badge',
        icon: '💎',
        desc: 'Show off a sparkling "💎 Prestige" badge next to your name on the home dashboard.',
        price: 250,
        category: 'Badge',
        banner: 'linear-gradient(135deg, #1e293b, #334155)',
        type: 'item',
        permanent: true
    },
    {
        id: 'luckycharm',
        name: 'Lucky Charm',
        icon: '🎯',
        desc: 'Adds a 50% bonus to your next Memory Match win. Use it wisely!',
        price: 60,
        category: 'Buff',
        banner: 'linear-gradient(135deg, #b45309, #d97706)',
        type: 'buff',
        buffKey: 'luckyCharm',
        duration: 7 * 24 * 60 * 60 * 1000,
        durationLabel: 'until used',
        value: 1.5,
        permanent: false
    }
];

function renderShop() {
    const grid  = document.getElementById('shop-grid');
    const owned = getOwnedItems();
    const buffs = getActiveBuffs();
    const activeTheme = localStorage.getItem(`activeTheme_${userId}`) || 'default';

    grid.innerHTML = shopItems.map((item, i) => {
        const isOwned   = owned.includes(item.id);
        const buffActive = item.buffKey && buffs[item.buffKey];
        const isActive  = item.type === 'theme' && activeTheme === item.themeKey;

        let btnText = `✨ ${item.price} pts`;
        let btnClass = 'shop-btn';
        let btnDisabled = false;

        if (isOwned && item.permanent) {
            if (item.type === 'theme') {
                btnText = isActive ? '✓ Active' : '🎨 Apply';
                btnClass = isActive ? 'shop-btn active-btn' : 'shop-btn owned-btn';
            } else {
                btnText = '✓ Owned'; btnClass = 'shop-btn owned-btn'; btnDisabled = true;
            }
        } else if (buffActive) {
            btnText = '⚡ Active'; btnClass = 'shop-btn active-btn'; btnDisabled = true;
        }

        const canAfford = getPoints() >= item.price;
        if (!isOwned && !buffActive && !canAfford) { btnDisabled = true; }

        return `
            <div class="shop-card ${isOwned && item.permanent ? 'owned' : ''}" style="animation-delay:${i*0.06}s">
                <div class="shop-card-banner" style="background:${item.banner}">
                    <span>${item.icon}</span>
                    <span class="sc-category-label">${item.category}</span>
                </div>
                <div class="shop-card-body">
                    <div class="sc-name">${item.name}</div>
                    <div class="sc-desc">${item.desc}</div>
                    ${item.durationLabel ? `<div class="sc-duration">⏱ Duration: ${item.durationLabel}</div>` : ''}
                    <div class="sc-footer">
                        <div class="sc-price"><span class="sc-price-icon">✨</span>${item.price}</div>
                        <button class="shop-btn ${btnClass.replace('shop-btn','').trim()}"
                            onclick="purchaseItem('${item.id}')"
                            ${btnDisabled ? 'disabled' : ''}>
                            ${btnText}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function purchaseItem(itemId) {
    const item = shopItems.find(i => i.id === itemId);
    if (!item) return;
    const owned = getOwnedItems();

    // If already owned theme, just toggle/apply it
    if (owned.includes(itemId) && item.type === 'theme') {
        const activeTheme = localStorage.getItem(`activeTheme_${userId}`) || 'default';
        if (activeTheme === item.themeKey) {
            localStorage.setItem(`activeTheme_${userId}`, 'default');
            document.body.dataset.theme = 'default';
            showToast('Theme removed.', 'info');
        } else {
            localStorage.setItem(`activeTheme_${userId}`, item.themeKey);
            document.body.dataset.theme = item.themeKey;
            showToast(`${item.icon} ${item.name} theme applied!`, 'success');
        }
        renderShop();
        return;
    }

    if (!confirm(`Purchase "${item.name}" for ${item.price} pts?`)) return;
    if (!spendPoints(item.price)) {
        showToast('Not enough points! Play some games to earn more.', 'error');
        return;
    }

    if (item.type === 'theme' || item.type === 'item') {
        addOwnedItem(itemId);
        if (item.type === 'theme') {
            localStorage.setItem(`activeTheme_${userId}`, item.themeKey);
            document.body.dataset.theme = item.themeKey;
            showToast(`${item.icon} ${item.name} theme applied!`, 'success');
        } else {
            showToast(`${item.icon} ${item.name} unlocked!`, 'success');
        }
    } else if (item.type === 'buff') {
        activateBuff(item.buffKey, item.duration, item.value);
        showToast(`${item.icon} ${item.name} activated! ${item.durationLabel}`, 'success');
    }

    refreshBalance();
    renderShop();
    renderOwned();
}

function renderOwned() {
    const owned     = getOwnedItems();
    const container = document.getElementById('owned-items');

    if (owned.length === 0) {
        container.innerHTML = '<p class="empty-state">No items yet. Start shopping! 🛒</p>';
        return;
    }

    container.innerHTML = owned.map(id => {
        const item = shopItems.find(i => i.id === id);
        if (!item) return '';
        return `<div class="owned-pill"><span class="pill-icon">${item.icon}</span><span>${item.name}</span></div>`;
    }).join('');
}

refreshBalance();
renderShop();
renderOwned();

// Refresh balance when sidebar points update
document.addEventListener('DOMContentLoaded', refreshBalance);
