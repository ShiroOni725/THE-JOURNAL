// MUSIC.JS - Music Player

const currentUser = JSON.parse(localStorage.getItem('currentUser'));
if (!currentUser) window.location.href = 'index.html';
const userId = currentUser.id;

document.getElementById('logout-btn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Sign out?')) { localStorage.removeItem('currentUser'); window.location.href = 'index.html'; }
});

const audioPlayer  = document.getElementById('audio-player');
const playBtn      = document.getElementById('play-btn');
const prevBtn      = document.getElementById('prev-btn');
const nextBtn      = document.getElementById('next-btn');
const shuffleBtn   = document.getElementById('shuffle-btn');
const repeatBtn    = document.getElementById('repeat-btn');
const progressBar  = document.getElementById('progress-bar');
const currentTimeEl= document.getElementById('current-time');
const durationEl   = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const vinylDisc    = document.getElementById('vinyl-disc');
const visualizer   = document.getElementById('visualizer');
const trackTitle   = document.getElementById('track-title');
const trackArtist  = document.getElementById('track-artist');
const modal        = document.getElementById('music-modal');
const uploadArea   = document.getElementById('upload-area');
const fileInput    = document.getElementById('file-input');

let playlist = [];
let currentTrackIndex = -1;
let isPlaying = false;
let isShuffled = false;
let isRepeating = false;

document.getElementById('add-music-btn').addEventListener('click', () => modal.classList.remove('hidden'));
document.getElementById('close-modal').addEventListener('click', () => modal.classList.add('hidden'));
window.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
uploadArea.addEventListener('click', () => fileInput.click());

// Drag & Drop
uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.style.borderColor = 'var(--brand-500)'; });
uploadArea.addEventListener('dragleave', () => { uploadArea.style.borderColor = ''; });
uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('audio/'));
    processFiles(files);
});

fileInput.addEventListener('change', (e) => {
    processFiles(Array.from(e.target.files));
    modal.classList.add('hidden');
    fileInput.value = '';
});

function processFiles(files) {
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            playlist.push({ id: Date.now() + Math.random(), name: file.name.replace(/\.[^/.]+$/, ""), file: ev.target.result, duration: 0 });
            savePlaylist();
            loadPlaylist();
        };
        reader.readAsDataURL(file);
    });
    if (files.length > 0) showToast(`Added ${files.length} track${files.length > 1 ? 's' : ''} 🎵`, 'success');
}

function savePlaylist() {
    const meta = playlist.map(t => ({ id: t.id, name: t.name, duration: t.duration }));
    localStorage.setItem(`playlist_${userId}`, JSON.stringify(meta));
    const countEl = document.getElementById('track-count');
    if (countEl) countEl.textContent = playlist.length ? `(${playlist.length})` : '';
}

function loadPlaylist() {
    const el = document.getElementById('playlist');
    if (playlist.length === 0) { el.innerHTML = '<p class="empty-state">No songs yet. Add your favorites! 🎵</p>'; return; }
    el.innerHTML = playlist.map((t, i) => `
        <div class="playlist-item ${i === currentTrackIndex ? 'active' : ''}" onclick="playTrack(${i})">
            <div class="track-num">${i === currentTrackIndex && isPlaying ? '▶' : (i + 1)}</div>
            <div class="track-info">
                <div class="track-name">${t.name}</div>
                <div class="track-duration">${formatTime(t.duration || 0)}</div>
            </div>
            <div class="playlist-actions">
                <button class="playlist-action-btn" onclick="event.stopPropagation(); deleteTrack(${i})">🗑️</button>
            </div>
        </div>
    `).join('');
    const countEl = document.getElementById('track-count');
    if (countEl) countEl.textContent = `(${playlist.length})`;
}

function playTrack(index) {
    if (index < 0 || index >= playlist.length) return;
    currentTrackIndex = index;
    const t = playlist[index];
    audioPlayer.src = t.file;
    trackTitle.textContent  = t.name;
    trackArtist.textContent = 'Added by you';
    audioPlayer.play();
    isPlaying = true;
    updatePlayButton();
    loadPlaylist();
}

function deleteTrack(index) {
    if (!confirm('Delete this track?')) return;
    playlist.splice(index, 1);
    if (currentTrackIndex === index) {
        audioPlayer.pause(); audioPlayer.src = '';
        currentTrackIndex = -1; trackTitle.textContent = 'No track playing';
        trackArtist.textContent = 'Select a song from playlist'; isPlaying = false; updatePlayButton();
    } else if (currentTrackIndex > index) { currentTrackIndex--; }
    savePlaylist(); loadPlaylist();
}

playBtn.addEventListener('click', () => {
    if (!playlist.length) { showToast('Add some music first! 🎵', 'warning'); return; }
    if (currentTrackIndex === -1) { playTrack(0); return; }
    if (isPlaying) { audioPlayer.pause(); } else { audioPlayer.play(); }
    isPlaying = !isPlaying;
    updatePlayButton();
});

prevBtn.addEventListener('click', () => {
    if (audioPlayer.currentTime > 3) { audioPlayer.currentTime = 0; return; }
    const prev = currentTrackIndex > 0 ? currentTrackIndex - 1 : playlist.length - 1;
    playTrack(prev);
});

nextBtn.addEventListener('click', () => {
    if (isShuffled && playlist.length > 1) {
        let next; do { next = Math.floor(Math.random() * playlist.length); } while (next === currentTrackIndex);
        playTrack(next);
    } else {
        playTrack(currentTrackIndex < playlist.length - 1 ? currentTrackIndex + 1 : 0);
    }
});

shuffleBtn.addEventListener('click', () => {
    isShuffled = !isShuffled;
    shuffleBtn.style.opacity = isShuffled ? '1' : '0.4';
    shuffleBtn.style.filter  = isShuffled ? 'hue-rotate(200deg)' : '';
});

repeatBtn.addEventListener('click', () => {
    isRepeating = !isRepeating;
    repeatBtn.style.opacity = isRepeating ? '1' : '0.4';
});

function updatePlayButton() {
    playBtn.textContent = isPlaying ? '⏸' : '▶';
    if (isPlaying) { vinylDisc.classList.add('spinning'); visualizer.classList.add('active'); }
    else           { vinylDisc.classList.remove('spinning'); visualizer.classList.remove('active'); }
}

audioPlayer.addEventListener('loadedmetadata', () => {
    durationEl.textContent = formatTime(audioPlayer.duration);
    progressBar.max = audioPlayer.duration;
    if (currentTrackIndex !== -1) { playlist[currentTrackIndex].duration = audioPlayer.duration; savePlaylist(); }
});

audioPlayer.addEventListener('timeupdate', () => {
    currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
    progressBar.value = audioPlayer.currentTime;
});

audioPlayer.addEventListener('ended', () => {
    if (isRepeating) { audioPlayer.play(); return; }
    if (isShuffled && playlist.length > 1) {
        let next; do { next = Math.floor(Math.random() * playlist.length); } while (next === currentTrackIndex);
        playTrack(next);
    } else if (currentTrackIndex < playlist.length - 1) {
        playTrack(currentTrackIndex + 1);
    } else { isPlaying = false; updatePlayButton(); }
});

progressBar.addEventListener('input', () => { audioPlayer.currentTime = progressBar.value; });

volumeSlider.addEventListener('input', () => {
    const v = volumeSlider.value / 100;
    audioPlayer.volume = v;
    document.getElementById('vol-icon').textContent = v === 0 ? '🔇' : v < 0.5 ? '🔉' : '🔊';
});

audioPlayer.volume = 0.7;

// Randomize bar animation heights for a nicer visualizer
document.querySelectorAll('.bar').forEach((bar, i) => {
    bar.style.animationDelay = `${(i * 0.09).toFixed(2)}s`;
});

function formatTime(s) {
    if (isNaN(s)) return '0:00';
    return `${Math.floor(s/60)}:${Math.floor(s%60).toString().padStart(2,'0')}`;
}

loadPlaylist();
