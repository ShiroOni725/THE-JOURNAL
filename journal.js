// JOURNAL.JS - Journal Functionality

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

const modal     = document.getElementById('journal-modal');
const viewModal = document.getElementById('view-modal');
let selectedMood = null;
let editingId    = null;
let activeFilter = 'all';
let searchQuery  = '';

// Open new entry modal
document.getElementById('new-journal-btn').addEventListener('click', () => {
    editingId = null;
    selectedMood = null;
    document.getElementById('journal-form').reset();
    document.getElementById('modal-title-label').textContent = 'New Entry';
    document.getElementById('word-count').textContent = '0 words';
    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
    modal.classList.remove('hidden');
});

document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
document.getElementById('close-view-modal').addEventListener('click', () => viewModal.classList.add('hidden'));
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
    if (e.target === viewModal) viewModal.classList.add('hidden');
});

// Mood selection
document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedMood = btn.dataset.mood;
    });
});

// Word count
document.getElementById('journal-content').addEventListener('input', (e) => {
    const words = e.target.value.trim().split(/\s+/).filter(w => w).length;
    document.getElementById('word-count').textContent = `${words} word${words !== 1 ? 's' : ''}`;
});

// Search
document.getElementById('journal-search').addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    loadJournals();
});

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        loadJournals();
    });
});

// Submit journal
document.getElementById('journal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedMood) { showToast('Please select a mood! 😊', 'warning'); return; }

    const title   = document.getElementById('journal-title').value.trim();
    const content = document.getElementById('journal-content').value.trim();
    let journals  = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];

    if (editingId) {
        const idx = journals.findIndex(j => j.id === editingId);
        if (idx !== -1) { journals[idx] = { ...journals[idx], title, content, mood: selectedMood, updatedAt: new Date().toISOString() }; }
        editingId = null;
        showToast('Entry updated! 📝', 'success');
    } else {
        journals.push({ id: Date.now(), title, content, mood: selectedMood, date: new Date().toISOString() });
        updateStreak();
        addPoints(10, 'Journal entry written');
        showToast('Entry saved! 💖', 'success');
    }

    localStorage.setItem(`journals_${userId}`, JSON.stringify(journals));
    modal.classList.add('hidden');
    loadJournals();
});

function updateStreak() {
    let stats = JSON.parse(localStorage.getItem(`stats_${userId}`)) || { journalStreak: 0, lastJournalDate: null };
    const today = new Date().toDateString();
    const last  = stats.lastJournalDate ? new Date(stats.lastJournalDate).toDateString() : null;
    if (last === today) return;
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);

    const buffs = getActiveBuffs();
    if (last === yesterday.toDateString()) { stats.journalStreak++; }
    else if (last === null) { stats.journalStreak = 1; }
    else if (buffs.streakShield) { showToast('🛡️ Streak Shield saved your streak!', 'info'); }
    else { stats.journalStreak = 1; }

    stats.lastJournalDate = new Date().toISOString();
    localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
}

function loadJournals() {
    let journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const list   = document.getElementById('journal-list');

    if (activeFilter !== 'all') journals = journals.filter(j => j.mood === activeFilter);
    if (searchQuery) journals = journals.filter(j =>
        j.title.toLowerCase().includes(searchQuery) || j.content.toLowerCase().includes(searchQuery)
    );

    if (journals.length === 0) {
        list.innerHTML = '<p class="empty-state">No entries found. Start writing! 💖</p>';
        return;
    }

    journals.sort((a, b) => new Date(b.date) - new Date(a.date));

    const moodEmojis = { happy:'😊', love:'😍', excited:'🤩', sad:'😢', neutral:'😐', grateful:'🙏', anxious:'😰', creative:'🎨' };

    list.innerHTML = journals.map(j => `
        <div class="journal-card" data-mood="${j.mood}" onclick="viewJournal(${j.id})">
            <div class="journal-header">
                <span class="journal-mood">${moodEmojis[j.mood] || '😊'}</span>
                <div class="journal-actions" onclick="event.stopPropagation()">
                    <button class="action-btn" title="Edit" onclick="editJournal(${j.id})">✏️</button>
                    <button class="action-btn" title="Delete" onclick="deleteJournal(${j.id})">🗑️</button>
                </div>
            </div>
            <h3 class="journal-title">${j.title}</h3>
            <p class="journal-date">${new Date(j.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
            <p class="journal-content">${j.content}</p>
        </div>
    `).join('');
}

function viewJournal(id) {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const j = journals.find(j => j.id === id); if (!j) return;
    const moodEmojis = { happy:'😊', love:'😍', excited:'🤩', sad:'😢', neutral:'😐', grateful:'🙏', anxious:'😰', creative:'🎨' };
    document.getElementById('view-journal-content').innerHTML = `
        <div class="view-mood">${moodEmojis[j.mood] || '😊'}</div>
        <h2 class="view-title">${j.title}</h2>
        <p class="view-date">${new Date(j.date).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
        <div class="view-body">${j.content.replace(/\n/g, '<br>')}</div>
    `;
    viewModal.classList.remove('hidden');
}

function editJournal(id) {
    const journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    const j = journals.find(j => j.id === id); if (!j) return;
    editingId = id;
    selectedMood = j.mood;
    document.getElementById('journal-title').value   = j.title;
    document.getElementById('journal-content').value = j.content;
    document.getElementById('modal-title-label').textContent = 'Edit Entry';
    const words = j.content.trim().split(/\s+/).filter(w=>w).length;
    document.getElementById('word-count').textContent = `${words} words`;
    document.querySelectorAll('.mood-btn').forEach(b => {
        b.classList.toggle('selected', b.dataset.mood === j.mood);
    });
    viewModal.classList.add('hidden');
    modal.classList.remove('hidden');
}

function deleteJournal(id) {
    if (!confirm('Delete this entry?')) return;
    let journals = JSON.parse(localStorage.getItem(`journals_${userId}`)) || [];
    journals = journals.filter(j => j.id !== id);
    localStorage.setItem(`journals_${userId}`, JSON.stringify(journals));
    showToast('Entry deleted.', 'info');
    loadJournals();
}

loadJournals();
