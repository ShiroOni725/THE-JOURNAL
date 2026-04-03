// ARCADE.JS — 3 Minigames

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

document.getElementById('pts-display').textContent = getPoints().toLocaleString();

function getScoreMultiplier() {
    const buffs = getActiveBuffs();
    if (buffs.scoreBooster) {
        document.getElementById('buff-bar').classList.remove('hidden');
        document.getElementById('buff-bar-text').textContent = '⚡ Score Booster active! 2× points on all games!';
        return buffs.scoreBooster.value || 2;
    }
    return 1;
}

// Tabs
document.querySelectorAll('.game-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.game-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('game-' + tab.dataset.game).classList.add('active');
    });
});

// ─────────────────────────────────────────────────────────────
// GAME 1: MEMORY MATCH
// ─────────────────────────────────────────────────────────────
const memEmojis = ['🌸','🌺','🌻','🌹','🍀','🦋','🌙','⭐','💎','🌈','🦄','🎀','🍭','🎵','☁️','🌊','🔮','🌷','🐝','🦊'];

let memGrid = [], memFlipped = [], memMatched = 0, memMoves = 0;
let memTimer = null, memElapsed = 0, memTotalPairs = 8, memRunning = false, memDifficulty = 'easy';

const memConfig = { easy: { cols: 3, pairs: 6 }, medium: { cols: 4, pairs: 8 }, hard: { cols: 5, pairs: 10 } };

document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        memDifficulty = btn.dataset.diff;
    });
});

document.getElementById('mem-start-btn').addEventListener('click', startMemory);

function startMemory() {
    const cfg = memConfig[memDifficulty];
    const pairs = cfg.pairs;
    memTotalPairs = pairs;
    memMatched = 0; memMoves = 0; memFlipped = []; memRunning = true;
    document.getElementById('mem-pairs').textContent = '0';
    document.getElementById('mem-total-pairs').textContent = pairs;
    document.getElementById('mem-moves').textContent = '0';
    document.getElementById('mem-time').textContent = '0';
    document.getElementById('mem-score').textContent = '0';
    document.getElementById('mem-result').classList.add('hidden');
    document.getElementById('mem-start-btn').textContent = 'Restart ↺';
    memElapsed = 0;
    clearInterval(memTimer);
    memTimer = setInterval(() => { memElapsed++; document.getElementById('mem-time').textContent = memElapsed; }, 1000);

    const chosen = memEmojis.slice(0, pairs);
    const deck   = [...chosen, ...chosen].sort(() => Math.random() - 0.5);
    memGrid      = deck.map((e, i) => ({ id: i, emoji: e, flipped: false, matched: false }));

    const grid = document.getElementById('memory-grid');
    grid.className = 'memory-grid cols-' + cfg.cols;
    grid.innerHTML = memGrid.map((c, i) => `
        <div class="memory-card" id="mc-${i}" onclick="flipCard(${i})">
            <div class="mc-inner">
                <div class="mc-face mc-back">🃏</div>
                <div class="mc-face mc-front">${c.emoji}</div>
            </div>
        </div>
    `).join('');
}

function flipCard(index) {
    if (!memRunning) return;
    const c = memGrid[index];
    if (c.flipped || c.matched || memFlipped.length >= 2) return;
    c.flipped = true;
    document.getElementById('mc-' + index).classList.add('flipped');
    memFlipped.push(index);

    if (memFlipped.length === 2) {
        memMoves++;
        document.getElementById('mem-moves').textContent = memMoves;
        const [a, b] = memFlipped;
        if (memGrid[a].emoji === memGrid[b].emoji) {
            memGrid[a].matched = memGrid[b].matched = true;
            document.getElementById('mc-' + a).classList.add('matched');
            document.getElementById('mc-' + b).classList.add('matched');
            memMatched++;
            document.getElementById('mem-pairs').textContent = memMatched;
            memFlipped = [];
            if (memMatched === memTotalPairs) endMemory();
        } else {
            setTimeout(() => {
                memGrid[a].flipped = memGrid[b].flipped = false;
                document.getElementById('mc-' + a).classList.remove('flipped');
                document.getElementById('mc-' + b).classList.remove('flipped');
                memFlipped = [];
            }, 1000);
        }
    }
}

function endMemory() {
    clearInterval(memTimer);
    memRunning = false;
    const base   = { easy: 30, medium: 50, hard: 80 }[memDifficulty];
    const time   = Math.max(0, 120 - memElapsed);
    const moves  = Math.max(0, 30 - (memMoves - memTotalPairs));
    let score    = Math.round((base + time * 0.5 + moves * 1.5) * getScoreMultiplier());
    if (hasItem('luckycharm')) { score = Math.round(score * 1.5); showToast('🎯 Lucky Charm activated! +50% bonus!', 'info'); }
    score = Math.max(score, base);
    document.getElementById('mem-score').textContent = score;

    const stats = getGameStats();
    stats.memoryMatchWins = (stats.memoryMatchWins || 0) + 1;
    stats.memoryMatchBest = Math.max(stats.memoryMatchBest || 0, score);
    saveGameStats(stats);
    loadHighScores();

    addPoints(score, 'Memory Match win!');
    document.getElementById('pts-display').textContent = getPoints().toLocaleString();

    const stars = score >= 80 ? '⭐⭐⭐' : score >= 50 ? '⭐⭐' : '⭐';
    document.getElementById('mem-result').innerHTML = `
        <div class="result-emoji">🃏</div>
        <div class="result-title">You matched them all! ${stars}</div>
        <div class="result-pts">+${score} pts earned!</div>
        <div class="result-stats">Time: ${memElapsed}s · Moves: ${memMoves} · Difficulty: ${memDifficulty}</div>
        <button class="btn-primary" onclick="startMemory()">Play Again ↺</button>
    `;
    document.getElementById('mem-result').classList.remove('hidden');
}

// ─────────────────────────────────────────────────────────────
// GAME 2: WORD SCRAMBLE
// ─────────────────────────────────────────────────────────────
const wordList = [
    { word: 'JOURNAL',   hint: 'You write in this every day',       category: 'Journaling' },
    { word: 'MINDFUL',   hint: 'Aware and present in the moment',   category: 'Wellness' },
    { word: 'GRATITUDE', hint: 'Thankful feeling',                  category: 'Emotions' },
    { word: 'PEACEFUL',  hint: 'Calm and serene',                   category: 'Emotions' },
    { word: 'CREATIVE',  hint: 'Using imagination to make things',  category: 'Creativity' },
    { word: 'BLOSSOM',   hint: 'A flower, or to flourish',          category: 'Nature' },
    { word: 'DREAM',     hint: 'Visions during sleep or goals',     category: 'Life' },
    { word: 'INSPIRE',   hint: 'To fill with motivation',           category: 'Motivation' },
    { word: 'REFLECT',   hint: 'To think about the past',           category: 'Journaling' },
    { word: 'HARMONY',   hint: 'Everything working together',       category: 'Life' },
    { word: 'SERENE',    hint: 'Peaceful and undisturbed',          category: 'Wellness' },
    { word: 'JOURNEY',   hint: 'The path of life',                  category: 'Life' },
    { word: 'WONDER',    hint: 'Amazement and curiosity',           category: 'Emotions' },
    { word: 'GROWTH',    hint: 'Getting better over time',          category: 'Motivation' },
    { word: 'HOPE',      hint: 'Optimism about the future',         category: 'Emotions' },
    { word: 'BALANCE',   hint: 'Equal on both sides',               category: 'Wellness' },
    { word: 'COURAGE',   hint: 'Bravery in the face of fear',       category: 'Motivation' },
    { word: 'SPARKLE',   hint: 'To shine with little flashes',      category: 'Creativity' },
    { word: 'SUNRISE',   hint: 'Start of a new day',                category: 'Nature' },
    { word: 'KINDNESS',  hint: 'Being gentle and caring',           category: 'Emotions' }
];

function scramble(word) {
    let arr = word.split(''), s;
    do { s = arr.sort(() => Math.random() - 0.5).join(''); } while (s === word && word.length > 1);
    return s;
}

let scrTimer = null, scrTime = 60, scrScore = 0, scrStreak = 0, scrRunning = false;
let scrCurrent = null, scrUsedWords = new Set(), scrHintUsed = false;

document.getElementById('scr-start-btn').addEventListener('click', () => {
    if (scrRunning) return;
    scrRunning = true; scrScore = 0; scrStreak = 0; scrTime = 60; scrUsedWords.clear();
    document.getElementById('scr-score').textContent = '0';
    document.getElementById('scr-streak').textContent = '0';
    document.getElementById('scr-time').textContent = '60';
    document.getElementById('scr-result').classList.add('hidden');
    document.getElementById('scr-start-btn').disabled = true;
    document.getElementById('scr-input').disabled = false;
    document.getElementById('scr-hint-btn').disabled = false;
    document.getElementById('scr-skip-btn').disabled = false;
    document.getElementById('scr-input').value = '';
    clearInterval(scrTimer);
    scrTimer = setInterval(() => {
        scrTime--;
        document.getElementById('scr-time').textContent = scrTime;
        if (scrTime <= 0) endScramble();
    }, 1000);
    nextWord();
});

document.getElementById('scr-hint-btn').addEventListener('click', () => {
    if (!scrCurrent || scrHintUsed) return;
    scrHintUsed = true;
    document.getElementById('scr-hint-btn').disabled = true;
    const area = document.getElementById('scramble-area');
    const hint = document.createElement('div');
    hint.className = 'scr-hint-text';
    hint.textContent = `💡 Hint: ${scrCurrent.hint}`;
    area.appendChild(hint);
});

document.getElementById('scr-skip-btn').addEventListener('click', () => { if (scrCurrent) { scrStreak = 0; document.getElementById('scr-streak').textContent = '0'; nextWord(); } });

document.getElementById('scr-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkAnswer();
});

document.getElementById('scr-input').addEventListener('input', () => {
    const val = document.getElementById('scr-input').value.toUpperCase();
    if (val === scrCurrent?.word) checkAnswer();
});

function nextWord() {
    const available = wordList.filter(w => !scrUsedWords.has(w.word));
    if (available.length === 0) { endScramble(); return; }
    scrCurrent = available[Math.floor(Math.random() * available.length)];
    scrUsedWords.add(scrCurrent.word);
    scrHintUsed = false;
    document.getElementById('scr-hint-btn').disabled = false;

    const scrambled = scramble(scrCurrent.word);
    const area = document.getElementById('scramble-area');
    area.innerHTML = `
        <div class="scr-category">${scrCurrent.category}</div>
        <div class="scramble-word-display">
            ${scrambled.split('').map((l, i) => `<div class="scr-letter" style="--i:${i}">${l}</div>`).join('')}
        </div>
        <div class="scr-category">${scrCurrent.word.length} letters</div>
    `;
    document.getElementById('scr-input').value = '';
    document.getElementById('scr-input').focus();
    document.getElementById('scr-input').className = 'scramble-input';
}

function checkAnswer() {
    const val = document.getElementById('scr-input').value.trim().toUpperCase();
    if (!val || !scrCurrent) return;
    const input = document.getElementById('scr-input');
    if (val === scrCurrent.word) {
        input.className = 'scramble-input correct';
        scrStreak++;
        const pts = 15 + Math.min(scrStreak - 1, 5) * 3;
        scrScore += pts;
        document.getElementById('scr-score').textContent = scrScore;
        document.getElementById('scr-streak').textContent = scrStreak;
        showToast(`+${pts} pts! ${scrStreak > 1 ? '🔥 Streak ' + scrStreak + '!' : ''}`, 'success');
        setTimeout(nextWord, 600);
    } else {
        input.className = 'scramble-input wrong';
        scrStreak = 0;
        document.getElementById('scr-streak').textContent = '0';
        setTimeout(() => { input.className = 'scramble-input'; input.value = ''; }, 600);
    }
}

function endScramble() {
    clearInterval(scrTimer);
    scrRunning = false;
    document.getElementById('scr-input').disabled = true;
    document.getElementById('scr-hint-btn').disabled = true;
    document.getElementById('scr-skip-btn').disabled = true;
    document.getElementById('scr-start-btn').disabled = false;
    document.getElementById('scr-start-btn').textContent = 'Play Again ↺';

    const finalPts = Math.round(scrScore * getScoreMultiplier());
    const stats = getGameStats();
    stats.wordScrambleWins = (stats.wordScrambleWins || 0) + (finalPts > 0 ? 1 : 0);
    stats.wordScrambleBest = Math.max(stats.wordScrambleBest || 0, finalPts);
    saveGameStats(stats);
    loadHighScores();

    if (finalPts > 0) addPoints(finalPts, 'Word Scramble session');
    document.getElementById('pts-display').textContent = getPoints().toLocaleString();

    document.getElementById('scr-result').innerHTML = `
        <div class="result-emoji">🔤</div>
        <div class="result-title">Time's Up!</div>
        <div class="result-pts">+${finalPts} pts earned!</div>
        <div class="result-stats">Score: ${scrScore} · Words solved: ${scrUsedWords.size}</div>
        <button class="btn-primary" onclick="restartScramble()">Play Again ↺</button>
    `;
    document.getElementById('scr-result').classList.remove('hidden');
}

function restartScramble() {
    scrRunning = false;
    document.getElementById('scr-start-btn').disabled = false;
    document.getElementById('scr-start-btn').textContent = 'Start Game ▶';
    document.getElementById('scr-result').classList.add('hidden');
    document.getElementById('scramble-area').innerHTML = `<div class="scramble-placeholder"><div class="ph-icon">🔤</div><p>Press Start to begin!</p></div>`;
    document.getElementById('scr-input').value = '';
    document.getElementById('scr-score').textContent = '0';
    document.getElementById('scr-streak').textContent = '0';
    document.getElementById('scr-time').textContent = '60';
}

// ─────────────────────────────────────────────────────────────
// GAME 3: BUBBLE POP
// ─────────────────────────────────────────────────────────────
const bubbleColors = ['#f43f5e','#a78bfa','#38bdf8','#34d399','#f59e0b','#f97316','#ec4899','#8b5cf6'];
const bubbleEmojis = ['🫧','💗','⭐','✨','💎','🌸','☁️'];

let bubTimer = null, bubTime = 60, bubScore = 0, bubCount = 0, bubCombo = 0;
let bubSpawner = null, bubRunning = false, bubLastPop = 0;

document.getElementById('bub-start-btn').addEventListener('click', startBubble);

function startBubble() {
    if (bubRunning) {
        stopBubble();
        setTimeout(startBubble, 200);
        return;
    }
    bubRunning = true; bubScore = 0; bubCount = 0; bubCombo = 0; bubTime = 60; bubLastPop = 0;
    document.getElementById('bub-score').textContent = '0';
    document.getElementById('bub-count').textContent = '0';
    document.getElementById('bub-combo').textContent = 'x1';
    document.getElementById('bub-time').textContent = '60';
    document.getElementById('bub-result').classList.add('hidden');
    document.getElementById('bub-start-btn').textContent = 'Restart ↺';

    const arena = document.getElementById('bubble-arena');
    arena.innerHTML = '';

    clearInterval(bubTimer);
    clearInterval(bubSpawner);

    bubTimer = setInterval(() => {
        bubTime--;
        document.getElementById('bub-time').textContent = bubTime;
        if (bubTime <= 0) endBubble();
    }, 1000);

    let spawnRate = 1200;
    bubSpawner = setInterval(() => spawnBubble(), spawnRate);

    for (let i = 0; i < 4; i++) setTimeout(() => spawnBubble(), i * 250);

    // Speed up over time
    setTimeout(() => { clearInterval(bubSpawner); bubSpawner = setInterval(() => spawnBubble(), 900); }, 20000);
    setTimeout(() => { clearInterval(bubSpawner); bubSpawner = setInterval(() => spawnBubble(), 700); }, 40000);
}

function spawnBubble() {
    if (!bubRunning) return;
    const arena  = document.getElementById('bubble-arena');
    const size   = Math.floor(Math.random() * 35) + 45;
    const left   = Math.random() * (arena.clientWidth - size - 10) + 5;
    const dur    = (Math.random() * 3 + 3).toFixed(1);
    const color  = bubbleColors[Math.floor(Math.random() * bubbleColors.length)];
    const emoji  = bubbleEmojis[Math.floor(Math.random() * bubbleEmojis.length)];
    const pts    = Math.round((80 / size) * 3);

    const bub = document.createElement('div');
    bub.className = 'bubble';
    bub.style.cssText = `width:${size}px;height:${size}px;left:${left}px;bottom:0;background:${color};opacity:0.85;animation-duration:${dur}s;`;
    bub.textContent = emoji;
    bub.title = `${pts} pts`;

    bub.addEventListener('click', (e) => {
        if (!bubRunning) return;
        const now = Date.now();
        if (now - bubLastPop < 200) { bubCombo = Math.min(bubCombo + 1, 8); }
        else { bubCombo = Math.max(1, bubCombo - 1); }
        bubLastPop = now;
        document.getElementById('bub-combo').textContent = 'x' + bubCombo;

        const finalPts = pts * bubCombo;
        bubScore += finalPts;
        bubCount++;
        document.getElementById('bub-score').textContent = bubScore;
        document.getElementById('bub-count').textContent = bubCount;

        // Pop effect
        const rect   = bub.getBoundingClientRect();
        const arRect = arena.getBoundingClientRect();
        const popFx  = document.createElement('div');
        popFx.className = 'bubble-pop-anim';
        popFx.style.cssText = `width:${size}px;height:${size}px;left:${rect.left - arRect.left}px;top:${rect.top - arRect.top}px;`;
        arena.appendChild(popFx);
        setTimeout(() => popFx.remove(), 300);

        // Score float
        const scoreEl = document.createElement('div');
        scoreEl.className = 'pop-score';
        scoreEl.style.cssText = `left:${rect.left - arRect.left}px;top:${rect.top - arRect.top - 10}px;`;
        scoreEl.textContent = `+${finalPts}`;
        if (bubCombo > 2) scoreEl.style.color = '#f59e0b';
        arena.appendChild(scoreEl);
        setTimeout(() => scoreEl.remove(), 800);

        bub.remove();
    });

    arena.appendChild(bub);
    bub.addEventListener('animationend', () => { if (bub.parentElement) bub.remove(); });
}

function stopBubble() {
    clearInterval(bubTimer); clearInterval(bubSpawner);
    bubRunning = false;
}

function endBubble() {
    stopBubble();
    document.getElementById('bubble-arena').innerHTML = '';
    const finalPts = Math.round(bubScore * 0.1 * getScoreMultiplier());
    const stats = getGameStats();
    stats.bubblePopHigh = Math.max(stats.bubblePopHigh || 0, bubScore);
    saveGameStats(stats);
    loadHighScores();

    if (finalPts > 0) addPoints(finalPts, 'Bubble Pop session');
    document.getElementById('pts-display').textContent = getPoints().toLocaleString();

    const stars = bubScore >= 500 ? '⭐⭐⭐' : bubScore >= 200 ? '⭐⭐' : '⭐';
    document.getElementById('bub-result').innerHTML = `
        <div class="result-emoji">🫧</div>
        <div class="result-title">Bubbles popped! ${stars}</div>
        <div class="result-pts">+${finalPts} pts earned!</div>
        <div class="result-stats">Popped: ${bubCount} · Best Combo: x${bubCombo} · Score: ${bubScore}</div>
        <button class="btn-primary" onclick="startBubble()">Play Again ↺</button>
    `;
    document.getElementById('bub-result').classList.remove('hidden');
    document.getElementById('bub-start-btn').textContent = 'Restart ↺';
}

// ── High Scores ──
function loadHighScores() {
    const s = getGameStats();
    const memEl = document.getElementById('hs-memory');
    const scrEl = document.getElementById('hs-scramble');
    const bubEl = document.getElementById('hs-bubble');
    if (memEl) memEl.textContent = s.memoryMatchBest ? s.memoryMatchBest + ' pts' : '—';
    if (scrEl) scrEl.textContent = s.wordScrambleBest ? s.wordScrambleBest + ' pts' : '—';
    if (bubEl) bubEl.textContent = s.bubblePopHigh ? s.bubblePopHigh + ' pts' : '—';
}

loadHighScores();
