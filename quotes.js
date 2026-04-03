// QUOTES.JS - Quote Generator

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

const quotesDatabase = {
    motivation: [
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
        { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
        { text: "Act as if what you do makes a difference. It does.", author: "William James" },
        { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" }
    ],
    love: [
        { text: "Love is not about possession. Love is about appreciation.", author: "Osho" },
        { text: "The best thing to hold onto in life is each other.", author: "Audrey Hepburn" },
        { text: "Love yourself first and everything else falls into line.", author: "Lucille Ball" },
        { text: "Where there is love there is life.", author: "Mahatma Gandhi" },
        { text: "To love and be loved is to feel the sun from both sides.", author: "David Viscott" },
        { text: "You yourself, as much as anybody in the universe, deserve your love and affection.", author: "Buddha" }
    ],
    life: [
        { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
        { text: "In the end, we only regret the chances we didn't take.", author: "Lewis Carroll" },
        { text: "Every moment is a fresh beginning.", author: "T.S. Eliot" },
        { text: "Life isn't about finding yourself. Life is about creating yourself.", author: "George Bernard Shaw" },
        { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
        { text: "Life is short, smile while you still have teeth.", author: "Mallory Hopkins" }
    ],
    success: [
        { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
        { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
        { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
        { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" }
    ],
    peace: [
        { text: "Peace comes from within. Do not seek it without.", author: "Buddha" },
        { text: "Nothing can bring you peace but yourself.", author: "Ralph Waldo Emerson" },
        { text: "Do not let the behavior of others destroy your inner peace.", author: "Dalai Lama" },
        { text: "Peace is not the absence of chaos, but the presence of calm within it.", author: "Unknown" },
        { text: "Serenity is not freedom from the storm, but peace within the storm.", author: "Unknown" }
    ],
    creativity: [
        { text: "Creativity is intelligence having fun.", author: "Albert Einstein" },
        { text: "You can't use up creativity. The more you use, the more you have.", author: "Maya Angelou" },
        { text: "Every artist was first an amateur.", author: "Ralph Waldo Emerson" },
        { text: "Creativity takes courage.", author: "Henri Matisse" },
        { text: "The creative adult is the child who survived.", author: "Ursula K. Le Guin" }
    ]
};

let currentQuote = null;

function generateQuote() {
    const category = document.getElementById('quote-category').value;
    let pool = [];
    if (category === 'all') {
        for (const cat in quotesDatabase) pool = pool.concat(quotesDatabase[cat]);
    } else {
        pool = quotesDatabase[category] || [];
    }
    currentQuote = pool[Math.floor(Math.random() * pool.length)];
    const textEl   = document.getElementById('quote-text');
    const authorEl = document.getElementById('quote-author');
    textEl.style.animation   = 'none'; textEl.offsetHeight;   textEl.style.animation   = '';
    authorEl.style.animation = 'none'; authorEl.offsetHeight; authorEl.style.animation = '';
    textEl.textContent   = `"${currentQuote.text}"`;
    authorEl.textContent = `— ${currentQuote.author}`;
}

function saveQuote() {
    if (!currentQuote) { showToast('Generate a quote first!', 'warning'); return; }
    let favorites = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
    if (favorites.find(q => q.text === currentQuote.text)) {
        showToast('Already saved!', 'info'); return;
    }
    favorites.push({ id: Date.now(), ...currentQuote, savedAt: new Date().toISOString() });
    localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify(favorites));
    addPoints(5, 'Quote saved');
    showToast('Quote saved to favorites! 💖', 'success');
    loadFavorites();
}

function copyQuote() {
    if (!currentQuote) { showToast('Generate a quote first!', 'warning'); return; }
    navigator.clipboard.writeText(`"${currentQuote.text}" — ${currentQuote.author}`)
        .then(() => showToast('Copied to clipboard! 📋', 'success'));
}

function loadFavorites() {
    const favorites  = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
    const container  = document.getElementById('favorite-quotes');
    const countEl    = document.getElementById('quotes-count');
    countEl.textContent = favorites.length > 0 ? `${favorites.length} saved` : '';

    if (favorites.length === 0) {
        container.innerHTML = '<p class="empty-state">No favorites yet. Save some quotes! 💖</p>';
        return;
    }

    container.innerHTML = favorites.map(q => `
        <div class="favorite-quote-card">
            <p class="favorite-quote-text">"${q.text}"</p>
            <p class="favorite-quote-author">— ${q.author}</p>
            <div class="favorite-actions">
                <button class="fav-action-btn" title="Copy" onclick="copyFav('${q.text.replace(/'/g,"\\'")}','${q.author.replace(/'/g,"\\'")}')">📋</button>
                <button class="fav-action-btn" title="Delete" onclick="deleteFavorite(${q.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

function copyFav(text, author) {
    navigator.clipboard.writeText(`"${text}" — ${author}`)
        .then(() => showToast('Copied! 📋', 'success'));
}

function deleteFavorite(id) {
    if (!confirm('Remove from favorites?')) return;
    let favorites = JSON.parse(localStorage.getItem(`favoriteQuotes_${userId}`)) || [];
    favorites = favorites.filter(q => q.id !== id);
    localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify(favorites));
    showToast('Removed from favorites.', 'info');
    loadFavorites();
}

document.getElementById('generate-btn').addEventListener('click', generateQuote);
document.getElementById('save-btn').addEventListener('click', saveQuote);
document.getElementById('copy-btn').addEventListener('click', copyQuote);

// Auto-generate on load
generateQuote();
loadFavorites();
