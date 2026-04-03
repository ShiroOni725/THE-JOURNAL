// POINTS.JS — Shared points + buffs + toast utility

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

function getPoints() {
    const user = getCurrentUser();
    if (!user) return 0;
    return parseInt(localStorage.getItem(`points_${user.id}`)) || 0;
}

function addPoints(amount, reason) {
    const user = getCurrentUser();
    if (!user) return 0;
    const buffs = getActiveBuffs();
    const multiplier = buffs.xpMultiplier ? buffs.xpMultiplier.value : 1;
    const final = Math.round(amount * multiplier);
    const newTotal = getPoints() + final;
    localStorage.setItem(`points_${user.id}`, newTotal);
    updateSidebarPoints();
    showPointsToast(final, reason);
    return newTotal;
}

function spendPoints(amount) {
    const user = getCurrentUser();
    if (!user) return false;
    const current = getPoints();
    if (current < amount) return false;
    localStorage.setItem(`points_${user.id}`, current - amount);
    updateSidebarPoints();
    return true;
}

function getActiveBuffs() {
    const user = getCurrentUser();
    if (!user) return {};
    const buffs = JSON.parse(localStorage.getItem(`buffs_${user.id}`)) || {};
    const now = Date.now();
    let changed = false;
    for (const key in buffs) {
        if (buffs[key].expiresAt && buffs[key].expiresAt < now) {
            delete buffs[key]; changed = true;
        }
    }
    if (changed) {
        localStorage.setItem(`buffs_${user.id}`, JSON.stringify(buffs));
    }
    return buffs;
}

function activateBuff(buffKey, durationMs, value) {
    const user = getCurrentUser();
    if (!user) return;
    const buffs = JSON.parse(localStorage.getItem(`buffs_${user.id}`)) || {};
    buffs[buffKey] = { value, expiresAt: Date.now() + durationMs };
    localStorage.setItem(`buffs_${user.id}`, JSON.stringify(buffs));
}

function getOwnedItems() {
    const user = getCurrentUser();
    if (!user) return [];
    return JSON.parse(localStorage.getItem(`ownedItems_${user.id}`)) || [];
}

function addOwnedItem(itemId) {
    const user = getCurrentUser();
    if (!user) return;
    const items = getOwnedItems();
    if (!items.includes(itemId)) {
        items.push(itemId);
        localStorage.setItem(`ownedItems_${user.id}`, JSON.stringify(items));
    }
}

function hasItem(itemId) {
    return getOwnedItems().includes(itemId);
}

function getGameStats() {
    const user = getCurrentUser();
    if (!user) return {};
    return JSON.parse(localStorage.getItem(`gameStats_${user.id}`)) || {
        memoryMatchWins: 0, wordScrambleCorrect: 0, bubblePopHigh: 0, lastDailyBonus: null
    };
}

function saveGameStats(stats) {
    const user = getCurrentUser();
    if (!user) return;
    localStorage.setItem(`gameStats_${user.id}`, JSON.stringify(stats));
}

function updateSidebarPoints() {
    const el = document.getElementById('sidebar-points');
    if (el) el.textContent = getPoints().toLocaleString();
}

function showPointsToast(amount, reason) {
    showToast(`✨ +${amount} pts — ${reason}`, 'points');
}

function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    requestAnimationFrame(() => { requestAnimationFrame(() => { toast.classList.add('show'); }); });
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3200);
}

function applyActiveTheme() {
    const user = getCurrentUser();
    if (!user) return;
    const items = getOwnedItems();
    const activeTheme = localStorage.getItem(`activeTheme_${user.id}`) || 'default';
    document.body.dataset.theme = activeTheme;
}

document.addEventListener('DOMContentLoaded', () => {
    updateSidebarPoints();
    applyActiveTheme();
});
