/**
 * Word Search Pro - Core Logic
 */

const wordLibrary = [
    "PLANET", "GALAXY", "ROCKET", "COMET", "METEOR", "STARS", "SPACE", "ORBIT",
    "JUNGLE", "TIGER", "MONKEY", "PARROT", "SNAKE", "LIZARD", "FOREST", "CANOPY",
    "OCEAN", "SHARK", "WHALE", "CORAL", "TURTLE", "SHELL", "ISLAND", "WAVES",
    "DESERT", "CAMEL", "CACTUS", "DUNES", "OASIS", "SANDY", "MIRAGE", "NOMAD",
    "WINTER", "SNOWY", "FROST", "GLOVE", "ICICLE", "ARCTIC", "IGLOO", "CHILL",
    "CHERRY", "APPLE", "MANGO", "GRAPES", "BERRY", "LEMON", "MELON", "PEACH",
    "SOCCER", "TENNIS", "HOCKEY", "BOXING", "RUGBY", "KARATE", "SKIING", "GOLF",
    "GUITAR", "PIANO", "DRUMS", "VIOLIN", "FLUTE", "CELLO", "BANJO", "HARP",
    "PYTHON", "SCRIPT", "BINARY", "SERVER", "MODEM", "ROUTER", "LAPTOP", "TABLET",
    "VOLCANO", "CRYSTAL", "PYRAMID", "PHARAOH", "DIAMOND", "QUARTZ", "NEBULA", "COSMOS"
];

// Game State
let currentLevel = 1;
let timeLeft = 240;
let timerId = null;
let grid = [];
let gridSize = 9; 
let wordsToFind = [];
let foundWords = [];
let isSelecting = false;
let selectionStart = null;
let selectedCells = [];
let isGamePaused = true;

// DOM Elements
const gridElement = document.getElementById('word-grid');
const wordListElement = document.getElementById('word-list');
const timerElement = document.getElementById('timer-val');
const levelElement = document.getElementById('level-num');
const modalOverlay = document.getElementById('modal-overlay');
const modalContent = document.getElementById('modal-content');
const difficultyText = document.getElementById('difficulty-text');
const wordCountText = document.getElementById('word-count-needed');
const reshuffleBtn = document.getElementById('reshuffle-btn');

// Initialization
window.onload = () => {
    showWelcomeModal();
    reshuffleBtn.addEventListener('click', initLevel);
};

function updateDifficultySettings() {
    let wordCount;
    if (currentLevel <= 3) {
        gridSize = 9;
        wordCount = 5;
        difficultyText.textContent = "Easy";
    } else if (currentLevel <= 6) {
        gridSize = 11;
        wordCount = 7;
        difficultyText.textContent = "Medium";
    } else if (currentLevel <= 9) {
        gridSize = 13;
        wordCount = 9;
        difficultyText.textContent = "Hard";
    } else {
        gridSize = 15;
        wordCount = 12;
        difficultyText.textContent = "Expert";
    }
    wordCountText.textContent = wordCount;
    return wordCount;
}

function showWelcomeModal() {
    isGamePaused = true;
    modalOverlay.style.display = 'flex';
    modalContent.innerHTML = `
        <span class="modal-icon">🔍</span>
        <h2 style="color:white">Rules</h2>
        <div class="rules-list">
            <li><i data-lucide="zap" size="18" color="#facc15"></i> <b>Word Direction:</b> Look horizontally, vertically, and diagonally (forwards and backwards)!</li>
            <li><i data-lucide="clock" size="18" color="#fb7185"></i> <b>Time:</b> You have exactly 240 Seconds to find 5 words.</li>
            <li><i data-lucide="maximize" size="18" color="#818cf8"></i> <b>Difficulty:</b> Grids expand as you level up.</li>
        </div>
        <button class="btn btn-primary" id="start-game-btn" style="width:100%; justify-content:center">
            I'm ready to play<i data-lucide="play" size="18"></i>
        </button>
    `;
    lucide.createIcons();
    document.getElementById('start-game-btn').addEventListener('click', startGame);
}

function startGame() {
    modalOverlay.style.display = 'none';
    isGamePaused = false;
    initLevel();
}

function initLevel() {
    clearInterval(timerId);
    timeLeft = 240; 
    const wordCount = updateDifficultySettings();
    foundWords = [];
    levelElement.textContent = currentLevel;
    
    const shuffled = [...wordLibrary].sort(() => 0.5 - Math.random());
    wordsToFind = shuffled.slice(0, wordCount).map(w => w.toUpperCase());

    generateGrid();
    renderGrid();
    renderWordList();
    updateTimerDisplay();
    startTimer();
    lucide.createIcons();
}

function generateGrid() {
    grid = Array(gridSize).fill().map(() => Array(gridSize).fill(''));

    wordsToFind.forEach(word => {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 500) {
            const direction = Math.floor(Math.random() * 8);
            const row = Math.floor(Math.random() * gridSize);
            const col = Math.floor(Math.random() * gridSize);
            
            if (canPlaceWord(word, row, col, direction)) {
                placeWord(word, row, col, direction);
                placed = true;
            }
            attempts++;
        }
    });

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (grid[r][c] === '') {
                grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
            }
        }
    }
}

function canPlaceWord(word, row, col, direction) {
    const directions = [
        [0, 1],   // East
        [1, 0],   // South
        [1, 1],   // SouthEast
        [0, -1],  // West
        [-1, 0],  // North
        [1, -1],  // SouthWest
        [-1, 1],  // NorthEast
        [-1, -1]  // NorthWest
    ];
    
    let [dr, dc] = directions[direction];

    if (row + dr * (word.length-1) >= gridSize || row + dr * (word.length-1) < 0) return false;
    if (col + dc * (word.length-1) >= gridSize || col + dc * (word.length-1) < 0) return false;

    for (let i = 0; i < word.length; i++) {
        const r = row + i * dr;
        const c = col + i * dc;
        if (grid[r][c] !== '' && grid[r][c] !== word[i]) return false;
    }
    return true;
}

function placeWord(word, row, col, direction) {
    const directions = [[0,1],[1,0],[1,1],[0,-1],[-1,0],[1,-1],[-1,1],[-1,-1]];
    let [dr, dc] = directions[direction];

    for (let i = 0; i < word.length; i++) {
        grid[row + i * dr][col + i * dc] = word[i];
    }
}

function renderGrid() {
    gridElement.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    gridElement.innerHTML = '';
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.textContent = grid[r][c];
            cell.dataset.row = r;
            cell.dataset.col = c;
            
            cell.addEventListener('mousedown', startSelection);
            cell.addEventListener('mouseover', updateSelection);
            
            cell.addEventListener('touchstart', (e) => {
                const touch = e.touches[0];
                const target = document.elementFromPoint(touch.clientX, touch.clientY);
                if (target && target.classList.contains('cell')) startSelection({ target });
            }, {passive: false});

            cell.addEventListener('touchmove', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                const target = document.elementFromPoint(touch.clientX, touch.clientY);
                if (target && target.classList.contains('cell')) updateSelection({ target });
            }, {passive: false});

            gridElement.appendChild(cell);
        }
    }
    document.addEventListener('mouseup', endSelection);
    document.addEventListener('touchend', endSelection);
}

function renderWordList() {
    wordListElement.innerHTML = '';
    wordsToFind.forEach(word => {
        const el = document.createElement('div');
        el.className = `word-item ${foundWords.includes(word) ? 'found' : ''}`;
        el.textContent = word;
        el.id = `word-${word}`;
        wordListElement.appendChild(el);
    });
}

function startSelection(e) {
    if (isGamePaused) return;
    isSelecting = true;
    selectionStart = { r: parseInt(e.target.dataset.row), c: parseInt(e.target.dataset.col) };
    clearSelection();
    e.target.classList.add('selected');
    selectedCells = [e.target];
}

function updateSelection(e) {
    if (!isSelecting || isGamePaused) return;
    const current = { r: parseInt(e.target.dataset.row), c: parseInt(e.target.dataset.col) };
    const dr = current.r - selectionStart.r;
    const dc = current.c - selectionStart.c;

    if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return;

    clearSelection();
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    const sr = dr === 0 ? 0 : dr / Math.abs(dr);
    const sc = dc === 0 ? 0 : dc / Math.abs(dc);

    selectedCells = [];
    for (let i = 0; i <= steps; i++) {
        const r = selectionStart.r + i * sr;
        const c = selectionStart.c + i * sc;
        const cell = document.querySelector(`.cell[data-row="${r}"][data-col="${c}"]`);
        if (cell) {
            cell.classList.add('selected');
            selectedCells.push(cell);
        }
    }
}

function endSelection() {
    if (!isSelecting || isGamePaused) return;
    isSelecting = false;
    let selectedWord = selectedCells.map(c => c.textContent).join('');
    let reversedWord = selectedWord.split('').reverse().join('');

    if (wordsToFind.includes(selectedWord) && !foundWords.includes(selectedWord)) {
        markFound(selectedWord);
    } else if (wordsToFind.includes(reversedWord) && !foundWords.includes(reversedWord)) {
        markFound(reversedWord);
    }
    clearSelection();
}

function clearSelection() {
    document.querySelectorAll('.cell.selected').forEach(c => c.classList.remove('selected'));
}

function markFound(word) {
    foundWords.push(word);
    selectedCells.forEach(cell => cell.classList.add('found'));
    document.getElementById(`word-${word}`)?.classList.add('found');
    if (foundWords.length === wordsToFind.length) showWinModal();
}

function startTimer() {
    timerId = setInterval(() => {
        if (isGamePaused) return;
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            showGameOverModal();
        }
    }, 1000);
}

function updateTimerDisplay() {
    timerElement.textContent = `${timeLeft}s`;
    const container = document.getElementById('timer-container');
    if (timeLeft <= 30) container.classList.add('timer-warning');
    else container.classList.remove('timer-warning');
}

function showWinModal() {
    isGamePaused = true;
    clearInterval(timerId);
    modalOverlay.style.display = 'flex';
    modalContent.innerHTML = `
        <span class="modal-icon">🎉</span>
        <h2 style="color:white">Victory !</h2>
        <p style="color:#94a3b8; margin-bottom:20px">You cleared Level ${currentLevel} like a pro.</p>
        <button class="btn btn-primary" id="next-level-btn" style="width:100%; justify-content:center">
            Advance to Level ${currentLevel + 1} <i data-lucide="arrow-right" size="18"></i>
        </button>
    `;
    lucide.createIcons();
    document.getElementById('next-level-btn').addEventListener('click', nextLevel);
}

function showGameOverModal() {
    isGamePaused = true;
    modalOverlay.style.display = 'flex';
    modalContent.innerHTML = `
        <span class="modal-icon">⏱️</span>
        <h2 style="color:white">Time's Up !</h2>
        <p style="color:#94a3b8; margin-bottom:20px">Don't give up you are doing good ! Try that level again.</p>
        <button class="btn btn-primary" id="retry-level-btn" style="width:100%; justify-content:center">
            Try Level ${currentLevel} Again <i data-lucide="rotate-ccw" size="18"></i>
        </button>
    `;
    lucide.createIcons();
    document.getElementById('retry-level-btn').addEventListener('click', retryLevel);
}

function nextLevel() {
    currentLevel++;
    modalOverlay.style.display = 'none';
    isGamePaused = false;
    initLevel();
}

function retryLevel() {
    modalOverlay.style.display = 'none';
    isGamePaused = false;
    initLevel();
}