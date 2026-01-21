// Corporate Speak Bingo - Game Logic

// ============================================
// Corporate Buzzwords & Phrases
// ============================================

const CORPORATE_PHRASES = [
    // Classic buzzwords
    "Synergy",
    "Circle back",
    "Low-hanging fruit",
    "Move the needle",
    "Deep dive",
    "Leverage",
    "Bandwidth",
    "Touch base",
    "Pivot",
    "Disrupt",
    "Paradigm shift",
    "Think outside the box",
    "Win-win",
    "Best practice",
    "Core competency",
    "Value-add",
    "Actionable",
    "Scalable",
    "Holistic approach",
    "Ecosystem",

    // Meeting speak
    "Let's take this offline",
    "Put a pin in it",
    "Run it up the flagpole",
    "Get our ducks in a row",
    "Boil the ocean",
    "Open the kimono",
    "Move the goalposts",
    "Drink the Kool-Aid",
    "Peel back the onion",
    "Unpack that",

    // Business jargon
    "ROI",
    "KPIs",
    "Deliverables",
    "Stakeholders",
    "Buy-in",
    "Alignment",
    "Cadence",
    "Drill down",
    "Granular",
    "Visibility",

    // Action items
    "Action items",
    "Next steps",
    "Follow up",
    "Loop in",
    "Ping me",
    "Reach out",
    "Circle the wagons",
    "Hit the ground running",
    "Ramp up",
    "Double down",

    // Strategy talk
    "30,000 foot view",
    "Blue sky thinking",
    "North star",
    "Game changer",
    "Silver bullet",
    "Secret sauce",
    "Special sauce",
    "Value proposition",
    "Competitive advantage",
    "Market disruption",

    // Team building
    "Team player",
    "Wear many hats",
    "All hands on deck",
    "Cross-functional",
    "Collaborative",
    "Empower",
    "Thought leader",
    "Change agent",
    "Brand ambassador",
    "Culture fit",

    // Results focused
    "Results-driven",
    "Data-driven",
    "Customer-centric",
    "Solution-oriented",
    "Proactive",
    "Innovative",
    "Cutting-edge",
    "Best-in-class",
    "World-class",
    "Industry-leading",

    // Time related
    "EOD",
    "ASAP",
    "Moving forward",
    "Going forward",
    "At the end of the day",
    "In the pipeline",
    "On the radar",
    "Fast track",
    "Quick wins",
    "Long-term play",

    // More classics
    "Streamline",
    "Optimize",
    "Maximize",
    "Incentivize",
    "Operationalize",
    "Productize",
    "Monetize",
    "Ideate",
    "Iterate",
    "Scope creep",

    // Filler phrases
    "At this point in time",
    "Let me be clear",
    "To be honest",
    "Frankly speaking",
    "With all due respect",
    "Just to clarify",
    "Per my last email",
    "As per our discussion",
    "Correct me if I'm wrong",
    "That being said",

    // More jargon
    "Pain points",
    "Wheelhouse",
    "Ballpark figure",
    "On my plate",
    "Bandwidth issues",
    "Resource constraints",
    "Bottleneck",
    "Blockers",
    "Pushback",
    "Headwinds",

    // Positive spin
    "Opportunity",
    "Challenge",
    "Growth mindset",
    "Learning experience",
    "Course correct",
    "Lessons learned",
    "Best efforts",
    "Good faith",
    "Due diligence",
    "Value creation"
];

// ============================================
// Game State
// ============================================

let gridSize = 6;
let gameBoard = [];
let markedSquares = [];
let timerInterval = null;
let startTime = null;
let gameActive = false;

// ============================================
// DOM Elements
// ============================================

const bingoCard = document.getElementById('bingo-card');
const timerDisplay = document.getElementById('timer-display');
const bestScoreDisplay = document.getElementById('best-score-display');
const bingoOverlay = document.getElementById('bingo-overlay');
const finalTimeDisplay = document.getElementById('final-time');
const leaderboardList = document.getElementById('leaderboard-list');
const newGameBtn = document.getElementById('new-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const sizeBtns = document.querySelectorAll('.size-btn');

// ============================================
// Utility Functions
// ============================================

function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// ============================================
// Local Storage Functions
// ============================================

function getScores() {
    const stored = localStorage.getItem('corporateBingoScores');
    return stored ? JSON.parse(stored) : [];
}

function saveScore(time, size) {
    const scores = getScores();
    scores.push({ time, size, date: Date.now() });
    // Sort by time and keep top 10
    scores.sort((a, b) => a.time - b.time);
    const topScores = scores.slice(0, 10);
    localStorage.setItem('corporateBingoScores', JSON.stringify(topScores));
    return topScores;
}

function getBestScoreForSize(size) {
    const scores = getScores();
    const sizeScores = scores.filter(s => s.size === size);
    return sizeScores.length > 0 ? sizeScores[0].time : null;
}

// ============================================
// Game Functions
// ============================================

function generateBoard() {
    const numSquares = gridSize * gridSize;
    const shuffled = shuffleArray(CORPORATE_PHRASES);
    gameBoard = shuffled.slice(0, numSquares);
    markedSquares = new Array(numSquares).fill(false);
}

function renderBoard() {
    bingoCard.className = `bingo-card grid-${gridSize}`;
    bingoCard.innerHTML = '';

    gameBoard.forEach((phrase, index) => {
        const square = document.createElement('div');
        square.className = 'bingo-square';
        square.textContent = phrase;
        square.dataset.index = index;

        if (markedSquares[index]) {
            square.classList.add('marked');
        }

        square.addEventListener('click', () => handleSquareClick(index));
        bingoCard.appendChild(square);
    });
}

function handleSquareClick(index) {
    if (!gameActive) {
        startGame();
    }

    markedSquares[index] = !markedSquares[index];
    renderBoard();

    // Check for bingo
    const winningLine = checkForBingo();
    if (winningLine) {
        endGame(winningLine);
    }
}

function checkForBingo() {
    // Check rows
    for (let row = 0; row < gridSize; row++) {
        const rowIndices = [];
        let isWinningRow = true;
        for (let col = 0; col < gridSize; col++) {
            const index = row * gridSize + col;
            rowIndices.push(index);
            if (!markedSquares[index]) {
                isWinningRow = false;
                break;
            }
        }
        if (isWinningRow) return rowIndices;
    }

    // Check columns
    for (let col = 0; col < gridSize; col++) {
        const colIndices = [];
        let isWinningCol = true;
        for (let row = 0; row < gridSize; row++) {
            const index = row * gridSize + col;
            colIndices.push(index);
            if (!markedSquares[index]) {
                isWinningCol = false;
                break;
            }
        }
        if (isWinningCol) return colIndices;
    }

    // Check diagonal (top-left to bottom-right)
    const diag1Indices = [];
    let isDiag1Winner = true;
    for (let i = 0; i < gridSize; i++) {
        const index = i * gridSize + i;
        diag1Indices.push(index);
        if (!markedSquares[index]) {
            isDiag1Winner = false;
            break;
        }
    }
    if (isDiag1Winner) return diag1Indices;

    // Check diagonal (top-right to bottom-left)
    const diag2Indices = [];
    let isDiag2Winner = true;
    for (let i = 0; i < gridSize; i++) {
        const index = i * gridSize + (gridSize - 1 - i);
        diag2Indices.push(index);
        if (!markedSquares[index]) {
            isDiag2Winner = false;
            break;
        }
    }
    if (isDiag2Winner) return diag2Indices;

    return null;
}

function startGame() {
    if (gameActive) return;

    gameActive = true;
    startTime = Date.now();

    timerInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        timerDisplay.textContent = formatTime(elapsed);
    }, 100);
}

function endGame(winningLine) {
    gameActive = false;
    clearInterval(timerInterval);

    const finalTime = Date.now() - startTime;

    // Highlight winning squares
    winningLine.forEach(index => {
        const square = bingoCard.children[index];
        square.classList.add('winning');
    });

    // Save score and update leaderboard
    saveScore(finalTime, gridSize);
    updateBestScore();
    renderLeaderboard();

    // Show overlay after a short delay
    setTimeout(() => {
        finalTimeDisplay.textContent = formatTime(finalTime);
        bingoOverlay.classList.remove('hidden');
    }, 800);
}

function startNewGame() {
    gameActive = false;
    clearInterval(timerInterval);
    timerDisplay.textContent = '00:00';
    bingoOverlay.classList.add('hidden');

    generateBoard();
    renderBoard();
    updateBestScore();
}

function updateBestScore() {
    const best = getBestScoreForSize(gridSize);
    bestScoreDisplay.textContent = best ? formatTime(best) : '--:--';
}

function renderLeaderboard() {
    const scores = getScores();

    if (scores.length === 0) {
        leaderboardList.innerHTML = '<div class="no-scores">No scores yet. Play a game!</div>';
        return;
    }

    leaderboardList.innerHTML = scores.slice(0, 5).map((score, index) => {
        let rankClass = '';
        if (index === 0) rankClass = 'gold';
        else if (index === 1) rankClass = 'silver';
        else if (index === 2) rankClass = 'bronze';

        return `
            <div class="leaderboard-item">
                <span class="rank ${rankClass}">#${index + 1}</span>
                <span class="size">${score.size}x${score.size}</span>
                <span class="time">${formatTime(score.time)}</span>
            </div>
        `;
    }).join('');
}

// ============================================
// Event Listeners
// ============================================

sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        gridSize = parseInt(btn.dataset.size);
        startNewGame();
    });
});

newGameBtn.addEventListener('click', startNewGame);
playAgainBtn.addEventListener('click', startNewGame);

// ============================================
// Initialize
// ============================================

function init() {
    generateBoard();
    renderBoard();
    updateBestScore();
    renderLeaderboard();
}

init();
