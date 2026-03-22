// ==========================================
// ZOOMED IN - SCRIPT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. STATE MANAGEMENT ---
    let uploadedImages = [];
    let teamScores = [];
    let teamNames = [];
    let currentImageIndex = -1;
    let currentZoom = 10; // Start at 10x zoom
    let isZoomedInRunning = false;

    // --- 2. DOM ELEMENTS ---
    const zi = { // Zoomed In elements
        startScreen: document.getElementById('zoomed-in-start-screen'),
        gameScreen: document.getElementById('zoomed-in-game-screen'),
        imageUploadInput: document.getElementById('image-upload-input'),
        imageFileList: document.getElementById('image-file-list'),
        teamNamesContainer: document.getElementById('zoomed-in-team-names-container'),
        btnStart: document.getElementById('btn-start-zoomed-in'),
        btnBackToHub: document.getElementById('zoomed-in-back-to-hub'),
        btnNext: document.getElementById('zoomed-in-next-btn'),
        btnIngameBack: document.getElementById('zoomed-in-ingame-back-btn'),
        zoomImage: document.getElementById('zoom-image'),
        zoomImageContainer: document.getElementById('zoom-image-container'),
        universalScoreboard: document.getElementById('universal-scoreboard'),
        hostControls: document.getElementById('zoomed-in-host-controls'),
        gameOverScreen: document.getElementById('game-over-screen'),
        finalScoresContainer: document.getElementById('final-scores-container'),
        winnerAnnouncement: document.getElementById('winner-announcement'),
        gameOverPlayAgainBtn: document.getElementById('game-over-play-again-btn'),
        gameOverMainHubBtn: document.getElementById('game-over-main-hub-btn')
    };

    // --- 3. CORE GAME LOGIC ---

    function startGame() {
        const teamCount = parseInt(document.querySelector('input[name="zoomed-in-teams"]:checked').value);
        
        // Read team names
        teamNames = [];
        const nameInputs = zi.teamNamesContainer.querySelectorAll('input');
        nameInputs.forEach(input => {
            teamNames.push(input.value || input.placeholder);
        });

        // Initialize scores and scoreboard
        teamScores = Array(teamCount).fill(0);
        createZoomedInScoreboard(teamCount, teamNames);

        zi.gameScreen.appendChild(zi.universalScoreboard); // Move scoreboard into game screen
        // Show game screen
        zi.startScreen.classList.add('hidden');
        zi.gameScreen.classList.remove('hidden');
        zi.hostControls.classList.remove('hidden');
        zi.universalScoreboard.classList.remove('hidden');
        
        isZoomedInRunning = true;
        currentImageIndex = -1;
        loadNextImage();
    }

    function loadNextImage() {
        currentImageIndex++;
        if (currentImageIndex >= uploadedImages.length) {
            isZoomedInRunning = false;
            showZoomedInGameOver();
            return;
        }

        const file = uploadedImages[currentImageIndex];
        const imageURL = URL.createObjectURL(file);
        zi.zoomImage.src = imageURL;
        
        // Reset zoom
        currentZoom = 10;
        zi.zoomImage.style.transform = `scale(${currentZoom})`;
    }

    function zoomOut() {
        if (currentZoom > 1) {
            currentZoom -= 1;
            zi.zoomImage.style.transform = `scale(${currentZoom})`;
        }
    }

    function createZoomedInScoreboard(teamCount, names) {
        zi.universalScoreboard.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const pod = document.createElement('div');
            pod.className = 'j-team-score-pod team-score';
            pod.innerHTML = `
                <h2>${names[i]}</h2>
                <div class="score" id="j-team${i + 1}-score">0</div>
                <div class="j-score-controls">
                    <button class="score-btn add" data-team-index="${i}" data-op="add">+</button>
                    <button class="score-btn sub" data-team-index="${i}" data-op="subtract">-</button>
                </div>
            `;
            zi.universalScoreboard.appendChild(pod);
        }
    }

    function manualScoreAdjust(teamIndex, operation) {
        const points = 100; // Points to add or subtract per click
        teamScores[teamIndex] += (operation === 'add' ? points : -points);
        updateScores();
    }

    function updateScores() {
        teamScores.forEach((score, index) => {
            const scoreEl = document.getElementById(`j-team${index + 1}-score`);
            if (scoreEl) scoreEl.textContent = score;
        });
    }

    function showZoomedInGameOver() {
        // Hide game screen
        zi.gameScreen.classList.add('hidden');
        zi.hostControls.classList.add('hidden');

        // Find winner(s)
        const maxScore = Math.max(...teamScores);
        const winners = [];
        teamScores.forEach((score, index) => {
            if (score === maxScore) {
                winners.push(teamNames[index]);
            }
        });

        // Populate scores
        zi.finalScoresContainer.innerHTML = '';
        teamScores.forEach((score, index) => {
            const isWinner = winners.includes(teamNames[index]);
            const scoreRow = document.createElement('div');
            scoreRow.className = 'final-score-row' + (isWinner ? ' winner' : '');
            scoreRow.innerHTML = `<span>${teamNames[index]}</span><span>${score}</span>`;
            zi.finalScoresContainer.appendChild(scoreRow);
        });

        // Announce winner
        zi.winnerAnnouncement.textContent = winners.length > 1 ? "It's a tie!" : `${winners[0]} Wins!`;

        // Show game over screen
        zi.gameOverScreen.classList.remove('hidden');

        // Button listeners
        zi.gameOverPlayAgainBtn.onclick = () => {
            zi.gameOverScreen.classList.add('hidden');
            resetToStartScreen();
            zi.startScreen.classList.remove('hidden');
        };
        zi.gameOverMainHubBtn.onclick = () => {
            window.location.href = '../index.html';
        };
    }

    function resetToStartScreen() {
        // This function just resets state, navigation is handled by the callers
        document.body.appendChild(zi.universalScoreboard);
        zi.universalScoreboard.classList.add('hidden');

        uploadedImages = [];
        zi.imageFileList.innerHTML = '';
        zi.imageUploadInput.value = null;
        zi.btnStart.disabled = true;

        zi.zoomImageContainer.innerHTML = '<img id="zoom-image" src="" alt="Zoomed In Image">';
        zi.zoomImage = document.getElementById('zoom-image');
    }

    // --- 4. EVENT LISTENERS ---

    zi.imageUploadInput.addEventListener('change', (e) => {
        uploadedImages = Array.from(e.target.files);
        zi.imageFileList.innerHTML = '';
        if (uploadedImages.length > 0) {
            uploadedImages.forEach(file => {
                const li = document.createElement('li');
                li.textContent = file.name;
                zi.imageFileList.appendChild(li);
            });
            zi.btnStart.disabled = false;
        } else {
            zi.btnStart.disabled = true;
        }
    });

    zi.btnStart.addEventListener('click', startGame);

    zi.btnNext.addEventListener('click', loadNextImage);

    zi.btnBackToHub.addEventListener('click', () => {
        window.location.href = '../index.html';
    });

    zi.btnIngameBack.addEventListener('click', () => {
        if (confirm('Are you sure you want to exit the current game and return to the main hub?')) {
            window.location.href = '../index.html';
        }
    });

    document.addEventListener('keydown', (e) => {
        if (!isZoomedInRunning) return;
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            zoomOut();
        }
        if (e.key === 'ArrowLeft' || e.key === ' ') {
            e.preventDefault();
            loadNextImage();
        }
    });

    zi.zoomImageContainer.addEventListener('click', zoomOut);

    zi.universalScoreboard.addEventListener('click', (e) => {
        if (isZoomedInRunning && e.target.matches('.score-btn[data-op]')) {
            const teamIndex = parseInt(e.target.dataset.teamIndex, 10);
            const operation = e.target.dataset.op;
            manualScoreAdjust(teamIndex, operation);
        }
    });

    // Team Name Input Generation
    const teamRadios = document.querySelectorAll('input[name="zoomed-in-teams"]');
    function generateTeamNameInputs(teamCount) {
        zi.teamNamesContainer.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const inputGroup = document.createElement('div');
            inputGroup.className = 'team-name-input-group';
            inputGroup.innerHTML = `<label for="zi-team-name-${i}">Team ${i + 1}:</label><input type="text" id="zi-team-name-${i}" class="team-name-input" placeholder="Team ${i + 1}">`;
            zi.teamNamesContainer.appendChild(inputGroup);
        }
    }
    teamRadios.forEach(radio => radio.addEventListener('change', (e) => generateTeamNameInputs(parseInt(e.target.value))));
    generateTeamNameInputs(4); // Initial call
});