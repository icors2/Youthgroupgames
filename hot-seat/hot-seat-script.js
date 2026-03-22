// ==========================================
// HOT SEAT - SCRIPT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM ELEMENTS ---
    const hs = { // Hot Seat elements
        startScreen: document.getElementById('hot-seat-start-screen'),
        screen: document.getElementById('hot-seat-screen'),
        wordDisplay: document.getElementById('hot-seat-word'),
        timerDisplay: document.getElementById('hot-seat-timer'),
        teamNamesContainer: document.getElementById('hot-seat-team-names-container'),
        customWordsInput: document.getElementById('hs-custom-words'),
        universalScoreboard: document.getElementById('universal-scoreboard'),
        gameOverScreen: document.getElementById('game-over-screen'),
        finalScoresContainer: document.getElementById('final-scores-container'),
        winnerAnnouncement: document.getElementById('winner-announcement'),
        
        audioTimesUp: document.getElementById('audio-times-up'),
        
        btnStartDefault: document.getElementById('hs-btn-default-game'),
        btnStartCustom: document.getElementById('hs-btn-custom-game'),
        btnStart: document.getElementById('hs-btn-start'),
        btnNext: document.getElementById('hs-btn-next'),
        btnReset: document.getElementById('hs-btn-reset'),
        btnEndGame: document.getElementById('hs-btn-end-game'),
        btnBackToHub: document.getElementById('hot-seat-back-to-hub'),
        btnStartScreenHub: document.getElementById('hs-btn-back-to-hub')
    };

    // --- 2. STATE MANAGEMENT ---
    let timerId = null;
    let timeLeft = 60;
    let isPaused = true;
    let activeWords = [];
    let wordPool = [];
    let teamScores = [];
    let teamNames = [];

    // --- 3. TIMER LOGIC ---

    /**
     * Toggles the game timer on and off.
     */
    function toggleTimer() {
        if (timeLeft <= 0) return; // Don't start a finished timer

        // First time starting: load the actual first word
        if (hs.wordDisplay.textContent === "READY?" || hs.wordDisplay.textContent === "Get Ready...") {
            displayNextWord();
        }

        isPaused = !isPaused;
        if (isPaused) {
            clearInterval(timerId);
        } else {
            // Initial tick to feel responsive
            updateTimer(); 
            timerId = setInterval(updateTimer, 1000);
        }
        
        // Remove focus so spacebar doesn't trigger the button again
        if (document.activeElement) document.activeElement.blur();
    }

    /**
     * Updates the timer display each second and handles game over.
     */
    function updateTimer() {
        if (timeLeft > 0) {
            timeLeft--;
        }
        
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        hs.timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

        if (timeLeft <= 0) {
            gameOver();
        }
    }

    // --- 4. SCOREBOARD LOGIC ---

    function createScoreboard(teamCount) {
        hs.universalScoreboard.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const pod = document.createElement('div');
            pod.className = 'j-team-score-pod team-score';
            pod.innerHTML = `
                <h2>${teamNames[i]}</h2>
                <div class="score" id="hs-team${i + 1}-score">0</div>
                <div class="j-score-controls">
                    <button class="score-btn add" data-team-index="${i}" data-op="add">+</button>
                    <button class="score-btn sub" data-team-index="${i}" data-op="subtract">-</button>
                </div>
            `;
            hs.universalScoreboard.appendChild(pod);
        }
    }

    function manualScoreAdjust(teamIndex, operation) {
        const points = 1; // 1 point per word guessed correctly
        teamScores[teamIndex] += (operation === 'add' ? points : -points);
        
        // Prevent negative scores
        if (teamScores[teamIndex] < 0) teamScores[teamIndex] = 0; 
        
        updateScores();
    }

    function updateScores() {
        teamScores.forEach((score, index) => {
            const scoreEl = document.getElementById(`hs-team${index + 1}-score`);
            if (scoreEl) scoreEl.textContent = score;
        });
    }

    // --- 5. GAMEPLAY LOGIC ---

    /**
     * Initializes and starts the game with selected words.
     */
    function startGame(wordsArray) {
        activeWords = wordsArray;
        const teamCount = parseInt(document.querySelector('input[name="hot-seat-teams"]:checked').value);
        
        teamNames = [];
        const nameInputs = hs.teamNamesContainer.querySelectorAll('input');
        nameInputs.forEach(input => {
            teamNames.push(input.value || input.placeholder);
        });

        teamScores = Array(teamCount).fill(0);
        createScoreboard(teamCount);

        hs.startScreen.classList.add('hidden');
        hs.screen.classList.remove('hidden');
        hs.universalScoreboard.classList.remove('hidden');
        
        resetGame();
    }

    /**
     * Resets the game to its initial state.
     */
    function resetGame() {
        clearInterval(timerId);
        timeLeft = 60;
        isPaused = true;
        hs.timerDisplay.textContent = "1:00";
        hs.screen.classList.remove('times-up');
        
        // Shuffle words and prompt host to start
        shuffleWords();
        hs.wordDisplay.textContent = "READY?";
    }

    /**
     * Shuffles the main word list into a temporary pool for the current round.
     */
    function shuffleWords() {
        // Create a copy and shuffle it
        wordPool = [...activeWords].sort(() => Math.random() - 0.5);
    }

    /**
     * Displays the next word from the shuffled pool.
     */
    function displayNextWord() {
        if (wordPool.length === 0) {
            shuffleWords(); // Reshuffle if we run out
        }
        const nextWord = wordPool.pop();
        hs.wordDisplay.textContent = nextWord;
    }

    /**
     * Handles the game over state when the timer runs out.
     */
    function gameOver() {
        clearInterval(timerId);
        isPaused = true;
        hs.screen.classList.add('times-up');
        if (hs.audioTimesUp) {
            hs.audioTimesUp.currentTime = 0;
            hs.audioTimesUp.play();
        }
    }

    function showGameOverScreen() {
        hs.screen.classList.add('hidden');
        hs.universalScoreboard.classList.add('hidden');

        const maxScore = Math.max(...teamScores);
        const winners = [];
        teamScores.forEach((score, index) => {
            if (score === maxScore) winners.push(teamNames[index]);
        });

        hs.finalScoresContainer.innerHTML = '';
        teamScores.forEach((score, index) => {
            const isWinner = winners.includes(teamNames[index]);
            const scoreRow = document.createElement('div');
            scoreRow.className = 'final-score-row' + (isWinner ? ' winner' : '');
            scoreRow.innerHTML = `<span>${teamNames[index]}</span><span>${score}</span>`;
            hs.finalScoresContainer.appendChild(scoreRow);
        });

        hs.winnerAnnouncement.textContent = winners.length > 1 ? "It's a tie!" : `${winners[0]} Wins!`;
        hs.gameOverScreen.classList.remove('hidden');

        document.getElementById('game-over-play-again-btn').onclick = () => {
            hs.gameOverScreen.classList.add('hidden');
            hs.startScreen.classList.remove('hidden');
        };
        document.getElementById('game-over-main-hub-btn').onclick = () => {
            window.location.href = '../index.html';
        };
    }

    // --- 6. EVENT LISTENERS ---

    // Team Name Input Generation
    const teamRadios = document.querySelectorAll('input[name="hot-seat-teams"]');
    function generateTeamNameInputs(teamCount) {
        hs.teamNamesContainer.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const inputGroup = document.createElement('div');
            inputGroup.className = 'team-name-input-group';
            inputGroup.innerHTML = `<label for="hs-team-name-${i}">Team ${i + 1}:</label><input type="text" id="hs-team-name-${i}" class="team-name-input" placeholder="Team ${i + 1}">`;
            hs.teamNamesContainer.appendChild(inputGroup);
        }
    }
    teamRadios.forEach(radio => radio.addEventListener('change', (e) => generateTeamNameInputs(parseInt(e.target.value))));
    generateTeamNameInputs(2); // Initial call

    // Start Game Buttons
    hs.btnStartDefault.addEventListener('click', () => {
        startGame(hotSeatWords);
    });

    hs.btnStartCustom.addEventListener('click', () => {
        const customText = hs.customWordsInput.value.trim();
        const customArray = customText.split(/[\n,]+/).map(w => w.trim()).filter(w => w.length > 0);
        
        if (customArray.length < 5) {
            alert("Please enter at least 5 custom words to play.");
            return;
        }
        startGame(customArray);
    });

    function handleNextWord() {
        if (!isPaused && timeLeft > 0) {
            displayNextWord();
        }
    }

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'Enter':
                e.preventDefault();
                toggleTimer();
                break;
            case ' ': // Spacebar
                e.preventDefault();
                handleNextWord();
                break;
            case 'Escape':
            case 'r':
            case 'R':
                e.preventDefault();
                resetGame();
                break;
        }
    });

    // Mouse controls
    if (hs.btnStart) hs.btnStart.addEventListener('click', toggleTimer);
    
    if (hs.btnNext) hs.btnNext.addEventListener('click', () => {
        handleNextWord();
        if (document.activeElement) document.activeElement.blur();
    });

    if (hs.btnReset) hs.btnReset.addEventListener('click', () => {
        resetGame();
        if (document.activeElement) document.activeElement.blur();
    });

    hs.btnEndGame.addEventListener('click', () => {
        clearInterval(timerId);
        showGameOverScreen();
    });

    // Universal Scoreboard Clicks
    hs.universalScoreboard.addEventListener('click', (e) => {
        if (e.target.matches('.score-btn[data-op]')) {
            const teamIndex = parseInt(e.target.dataset.teamIndex, 10);
            const operation = e.target.dataset.op;
            manualScoreAdjust(teamIndex, operation);
        }
    });

    // Back to Hub button
    hs.btnStartScreenHub.addEventListener('click', () => window.location.href = '../index.html');
    hs.backToHubBtn.addEventListener('click', () => {
        clearInterval(timerId); // Stop timer when leaving
        window.location.href = '../index.html';
    });
});