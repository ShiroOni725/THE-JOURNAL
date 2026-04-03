// WISHLIST.JS - Wishlist Functionality

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

const modal      = document.getElementById('wish-modal');
const newWishBtn = document.getElementById('new-wish-btn');
let activeCat    = 'all';

newWishBtn.addEventListener('click', () => { modal.classList.remove('hidden'); document.getElementById('wish-form').reset(); });
document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
window.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

document.querySelectorAll('.wish-filter-row .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.wish-filter-row .filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.dataset.cat;
        loadWishlist();
    });
});

document.getElementById('wish-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const wish = {
        id: Date.now(),
        category: document.getElementById('wish-category').value,
        priority: document.getElementById('wish-priority').value,
        title: document.getElementById('wish-title').value.trim(),
        details: document.getElementById('wish-details').value.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    wishlist.push(wish);
    localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
    modal.classList.add('hidden');
    showToast('Wish added! ⭐', 'success');
    loadWishlist();
    updateProgress();
});

function loadWishlist() {
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const container = document.getElementById('wishlist-container');

    if (activeCat !== 'all') wishlist = wishlist.filter(w => w.category === activeCat);

    if (wishlist.length === 0) {
        container.innerHTML = '<p class="empty-state">No wishes here yet! Add one ⭐</p>';
        return;
    }

    const categoryEmojis = { travel:'✈️', shopping:'🛍️', goals:'🎯', food:'🍕', health:'💪', learning:'📚', other:'💫' };
    const categoryNames  = { travel:'Travel', shopping:'Shopping', goals:'Goals', food:'Food', health:'Health', learning:'Learning', other:'Other' };
    const priorityLabels = { high:'🔴 High', medium:'🟡 Medium', low:'🟢 Low' };

    // Sort: incomplete first, then by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    wishlist.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
    });

    container.innerHTML = wishlist.map(w => `
        <div class="wish-card ${w.completed ? 'completed' : ''} priority-${w.priority || 'medium'}" data-category="${w.category}">
            <div class="wish-header">
                <span class="wish-category-badge">${categoryEmojis[w.category]} ${categoryNames[w.category]}</span>
                <span class="wish-priority-badge">${priorityLabels[w.priority || 'medium']}</span>
            </div>
            <h3 class="wish-title">${w.title}</h3>
            ${w.details ? `<p class="wish-details">${w.details}</p>` : ''}
            <div class="wish-footer">
                <button class="complete-btn ${w.completed ? 'completed' : ''}" onclick="toggleWish(${w.id})">
                    ${w.completed ? '✓ Completed' : 'Mark Complete'}
                </button>
                <button class="delete-btn" onclick="deleteWish(${w.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

function toggleWish(id) {
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const wish = wishlist.find(w => w.id === id);
    if (!wish) return;
    const wasCompleted = wish.completed;
    wish.completed = !wasCompleted;
    localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
    if (!wasCompleted) {
        addPoints(20, 'Wish completed!');
        showToast('Wish completed! 🎉 +20 pts', 'success');
    }
    loadWishlist();
    updateProgress();
}

function deleteWish(id) {
    if (!confirm('Delete this wish?')) return;
    let wishlist = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    wishlist = wishlist.filter(w => w.id !== id);
    localStorage.setItem(`wishlist_${userId}`, JSON.stringify(wishlist));
    showToast('Wish removed.', 'info');
    loadWishlist();
    updateProgress();
}

function updateProgress() {
    const wishlist  = JSON.parse(localStorage.getItem(`wishlist_${userId}`)) || [];
    const total     = wishlist.length;
    const completed = wishlist.filter(w => w.completed).length;
    document.getElementById('total-count').textContent     = total;
    document.getElementById('completed-count').textContent = completed;
    const pct = total > 0 ? (completed / total) * 100 : 0;
    document.getElementById('wishlist-progress').style.width = pct + '%';
}

loadWishlist();
updateProgress();
