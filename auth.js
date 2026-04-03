// AUTH.JS - Authentication Logic

function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈';
    } else {
        input.type = 'password';
        button.textContent = '👁';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const loadingScreen = document.getElementById('loading-screen');
    const authPage = document.getElementById('auth-page');

    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            window.location.href = 'home.html';
        } else {
            authPage.classList.remove('hidden');
        }
    }, 2000);
});

document.getElementById('show-signup').addEventListener('click', () => {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('signup-form').classList.remove('hidden');
});

document.getElementById('show-login').addEventListener('click', () => {
    document.getElementById('signup-form').classList.add('hidden');
    document.getElementById('login-form').classList.remove('hidden');
});

document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name     = document.getElementById('signup-name').value.trim();
    const email    = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === email)) {
        showToast('Email already registered! Please sign in instead.', 'error');
        return;
    }

    const newUser = { id: Date.now(), name, email, password, createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    initializeUserData(newUser.id);

    showToast('Account created! Welcome to Lovely Journal 💖', 'success');
    setTimeout(() => { window.location.href = 'home.html'; }, 900);
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user  = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        showToast(`Welcome back, ${user.name}! 💕`, 'success');
        setTimeout(() => { window.location.href = 'home.html'; }, 800);
    } else {
        showToast('Invalid email or password. Please try again.', 'error');
    }
});

function initializeUserData(userId) {
    if (!localStorage.getItem(`journals_${userId}`))       localStorage.setItem(`journals_${userId}`, JSON.stringify([]));
    if (!localStorage.getItem(`wishlist_${userId}`))        localStorage.setItem(`wishlist_${userId}`, JSON.stringify([]));
    if (!localStorage.getItem(`favoriteQuotes_${userId}`))  localStorage.setItem(`favoriteQuotes_${userId}`, JSON.stringify([]));
    if (!localStorage.getItem(`playlist_${userId}`))        localStorage.setItem(`playlist_${userId}`, JSON.stringify([]));
    if (!localStorage.getItem(`stats_${userId}`))           localStorage.setItem(`stats_${userId}`, JSON.stringify({ journalStreak: 0, lastJournalDate: null }));
    if (!localStorage.getItem(`points_${userId}`))          localStorage.setItem(`points_${userId}`, '50'); // welcome bonus
    if (!localStorage.getItem(`buffs_${userId}`))           localStorage.setItem(`buffs_${userId}`, JSON.stringify({}));
    if (!localStorage.getItem(`ownedItems_${userId}`))      localStorage.setItem(`ownedItems_${userId}`, JSON.stringify([]));
    if (!localStorage.getItem(`gameStats_${userId}`))       localStorage.setItem(`gameStats_${userId}`, JSON.stringify({ memoryMatchWins: 0, wordScrambleCorrect: 0, bubblePopHigh: 0, lastDailyBonus: null }));
}
