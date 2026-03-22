// ==========================================
// YOUTH GROUP FEUD - SCRIPT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. STATE MANAGEMENT ---
    let currentRoundIndex = 0;
    let feudScores = [];
    let feudTeamNames = [];
    let pointsInPlay = 0;
    let strikeCount = 0;
    let isFeudRunning = false;
    let customFeudContent = [];
    let currentCustomAnswers = [];
    let editingQuestionIndex = null;
    let activeGameData = null;

    // --- 2. DOM ELEMENTS ---
    const fe = { // Feud Elements
        // Screens
        startScreen: document.getElementById('feud-start-screen'),
        gameScreen: document.getElementById('game-screen'),
        creatorScreen: document.getElementById('custom-creator-screen'),
        
        // Scoreboards
        feudScoreboard: document.getElementById('feud-scoreboard'),
        
        // Game Board
        questionText: document.getElementById('question-text'),
        gameBoard: document.getElementById('game-board'),
        roundBank: document.getElementById('round-bank'),
        
        // Strikes
        strikeOverlay: document.getElementById('strike-overlay'),
        strikeContainer: document.getElementById('strike-container'),
        persistentStrikes: document.getElementById('persistent-strikes'),
        
        // Navigation
        btnBackToHub: document.getElementById('btn-back-to-hub'),
        teamNamesContainer: document.getElementById('feud-team-names-container'),
        btnIngameBack: document.getElementById('feud-ingame-back-btn'),
        
        // Game Start Buttons
        btnDefaultGame: document.getElementById('btn-default-game'),
        btnCustomGame: document.getElementById('btn-custom-game'),
        btnStartCustom: document.getElementById('btn-start-custom'),
        
        // Host Controls
        hostControls: document.getElementById('host-controls'),
        
        // Creator Elements
        customQuestionInput: document.getElementById('custom-question'),
        customAnswerText: document.getElementById('custom-answer-text'),
        customAnswerPoints: document.getElementById('custom-answer-points'),
        btnAddAnswer: document.getElementById('btn-add-answer'),
        customAnswersList: document.getElementById('custom-answers-list'),
        btnSaveQuestion: document.getElementById('btn-save-question'),
        customQCount: document.getElementById('custom-q-count'),
        btnBackToFeud: document.getElementById('btn-back-to-feud'),
        btnSaveToFile: document.getElementById('btn-save-to-file'),
        loadFromFileInput: document.getElementById('load-from-file-input'),
        savedQuestionsList: document.getElementById('saved-questions-list'),
        
        // Print elements
        printableAnswerSheet: document.getElementById('printable-answer-sheet'),
        btnPrintDefault: document.getElementById('btn-print-default'),
        btnPrintCustom: document.getElementById('btn-print-custom'),
        gameOverScreen: document.getElementById('game-over-screen'),
        finalScoresContainer: document.getElementById('final-scores-container'),
        winnerAnnouncement: document.getElementById('winner-announcement'),
        gameOverPlayAgainBtn: document.getElementById('game-over-play-again-btn'),
        gameOverMainHubBtn: document.getElementById('game-over-main-hub-btn'),
        
        // Audio
        audioDing: document.getElementById('audio-ding'),
        audioBuzzer: document.getElementById('audio-buzzer')
    };

    // --- 3. HELPER FUNCTIONS ---
    function startGame(content) {
        // Read team names from input fields
        feudTeamNames = [];
        const nameInputs = fe.teamNamesContainer.querySelectorAll('input');
        nameInputs.forEach(input => {
            feudTeamNames.push(input.value || input.placeholder);
        });

        const teamCount = parseInt(document.querySelector('input[name="feud-teams"]:checked').value);
        activeGameData = content;
        
        fe.startScreen.classList.add('hidden');
        fe.creatorScreen.classList.add('hidden');
        fe.gameScreen.classList.remove('hidden');
        fe.hostControls.classList.remove('hidden');
        
        // Manage scoreboard visibility
        fe.feudScoreboard.classList.remove('hidden');
        
        isFeudRunning = true;
        currentRoundIndex = 0;
        initializeFeudScoreboard(teamCount, feudTeamNames);
        loadRound();
    }

    function initializeFeudScoreboard(teamCount, teamNames) {
        fe.feudScoreboard.innerHTML = '';
        feudScores = [];
        for (let i = 0; i < teamCount; i++) {
            feudScores.push(0);
            const teamPod = document.createElement('div');
            teamPod.className = 'team-score';
            teamPod.innerHTML = `
                <h2>${teamNames[i]}</h2>
                <div class="score" id="feud-team${i}-score">0</div>
            `;
            teamPod.addEventListener('click', () => awardPoints(i));
            fe.feudScoreboard.appendChild(teamPod);
        }
    }

    // --- 4. CORE GAME LOGIC ---
    function loadRound() {
        if (!activeGameData || currentRoundIndex >= activeGameData.length) {
            isFeudRunning = false;
            showFeudGameOver();
            return;
        }
        const roundData = activeGameData[currentRoundIndex];
        fe.questionText.innerText = roundData.question;
        fe.gameBoard.innerHTML = "";
        pointsInPlay = 0;
        strikeCount = 0;
        updateDisplays();
        renderPersistentStrikes();
        roundData.answers.forEach((answer, index) => {
            const card = document.createElement('div');
            card.classList.add('answer-card');
            card.id = `answer-${index}`;
            card.innerText = index + 1;
            card.dataset.text = answer.text;
            card.dataset.points = answer.points;
            card.dataset.revealed = "false";
            card.addEventListener('click', () => revealAnswer(index));
            fe.gameBoard.appendChild(card);
        });
    }

    function updateDisplays() {
        fe.roundBank.innerText = pointsInPlay;
        feudScores.forEach((score, i) => {
            const scoreEl = document.getElementById(`feud-team${i}-score`);
            if (scoreEl) {
                scoreEl.innerText = score;
            }
        });
    }

    function revealAnswer(index) {
        const card = document.getElementById(`answer-${index}`);
        if (card && card.dataset.revealed === "false") {
            card.dataset.revealed = "true";
            card.classList.add('revealed');
            const points = parseInt(card.dataset.points);
            card.innerHTML = `<span class="answer-text">${card.dataset.text}</span><span class="answer-points">${points}</span>`;
            pointsInPlay += points;
            updateDisplays();
            if (fe.audioDing) {
                fe.audioDing.currentTime = 0;
                fe.audioDing.play();
            }
        }
    }

    function awardPoints(teamIndex) {
        feudScores[teamIndex] += pointsInPlay;
        pointsInPlay = 0;
        updateDisplays();
    }

    // --- 5. STRIKE LOGIC ---
    function showStrike() {
        if (fe.audioBuzzer) {
            fe.audioBuzzer.currentTime = 0;
            fe.audioBuzzer.play();
        }
        strikeCount++;
        if (strikeCount > 3) strikeCount = 3;
        let strikeHTML = "";
        for (let i = 0; i < strikeCount; i++) {
            strikeHTML += `<span class="giant-strike">X</span>`;
        }
        fe.strikeContainer.innerHTML = strikeHTML;
        fe.strikeOverlay.classList.remove('hidden');
        renderPersistentStrikes();
        setTimeout(() => {
            fe.strikeOverlay.classList.add('hidden');
        }, 1500);
    }

    function renderPersistentStrikes() {
        let strikeHTML = "";
        for (let i = 0; i < strikeCount; i++) {
            strikeHTML += "X ";
        }
        fe.persistentStrikes.innerText = strikeHTML.trim();
    }

    function clearStrikes() {
        strikeCount = 0;
        renderPersistentStrikes();
    }

    // --- 6. EVENT LISTENERS ---

    // Navigation
    fe.btnBackToHub.addEventListener('click', () => {
        window.location.href = '../index.html';
    });

    fe.btnCustomGame.addEventListener('click', () => {
        fe.startScreen.classList.add('hidden');
        fe.creatorScreen.classList.remove('hidden');
        renderSavedQuestions();
    });

    fe.btnBackToFeud.addEventListener('click', () => {
        fe.creatorScreen.classList.add('hidden');
        fe.startScreen.classList.remove('hidden');
    });

    fe.btnIngameBack.addEventListener('click', () => {
        if (confirm('Are you sure you want to exit the current game and return to the main hub? Your scores will be lost.')) {
            window.location.href = '../index.html';
        }
    });

    function generateFeudTeamNameInputs(teamCount) {
        fe.teamNamesContainer.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const inputGroup = document.createElement('div');
            inputGroup.className = 'team-name-input-group';
            inputGroup.innerHTML = `
                <label for="feud-team-name-${i}">Team ${i + 1}:</label>
                <input type="text" id="feud-team-name-${i}" class="team-name-input" placeholder="Team ${i + 1}">
            `;
            fe.teamNamesContainer.appendChild(inputGroup);
        }
    }

    // Set up team name input listeners
    const feudTeamRadios = document.querySelectorAll('input[name="feud-teams"]');
    feudTeamRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            generateFeudTeamNameInputs(parseInt(e.target.value));
        });
    });
    // Initial call
    generateFeudTeamNameInputs(2);

    // Game Start
    fe.btnDefaultGame.addEventListener('click', () => startGame(gameContent));
    fe.btnStartCustom.addEventListener('click', () => {
        if (customFeudContent.length > 0) {
            startGame(customFeudContent);
        }
    });

    // In-Game Controls (Mouse)
    fe.persistentStrikes.addEventListener('click', showStrike);
    fe.questionText.addEventListener('click', () => {
        if (!isFeudRunning) return;
        currentRoundIndex++;
        loadRound();
    });

    // In-Game Controls (Keyboard)
    document.addEventListener('keydown', (event) => {
        if (!isFeudRunning) return;
        const key = event.key;
        if (key >= '1' && key <= '8') revealAnswer(parseInt(key) - 1);
        if (key.toLowerCase() === 'x') showStrike();
        if (key.toLowerCase() === 'c') clearStrikes();
        if (key === ' ') {
            // Prevent spacebar from triggering buttons if they are focused
            if (document.activeElement.tagName !== 'INPUT') {
                event.preventDefault();
                currentRoundIndex++;
                loadRound();
            }
        }
    });

    function showFeudGameOver() {
        // Hide game screen
        fe.gameScreen.classList.add('hidden');
        fe.hostControls.classList.add('hidden');

        // Find winner(s)
        const maxScore = Math.max(...feudScores);
        const winners = [];
        feudScores.forEach((score, index) => {
            if (score === maxScore) {
                winners.push(feudTeamNames[index]);
            }
        });

        // Populate scores
        fe.finalScoresContainer.innerHTML = '';
        feudScores.forEach((score, index) => {
            const isWinner = winners.includes(feudTeamNames[index]);
            const scoreRow = document.createElement('div');
            scoreRow.className = 'final-score-row' + (isWinner ? ' winner' : '');
            scoreRow.innerHTML = `<span>${feudTeamNames[index]}</span><span>${score}</span>`;
            fe.finalScoresContainer.appendChild(scoreRow);
        });

        // Announce winner
        fe.winnerAnnouncement.textContent = winners.length > 1 ? "It's a tie!" : `${winners[0]} Wins!`;

        // Show game over screen
        fe.gameOverScreen.classList.remove('hidden');

        // Button listeners
        fe.gameOverPlayAgainBtn.onclick = () => {
            fe.gameOverScreen.classList.add('hidden');
            fe.startScreen.classList.remove('hidden');
        };
        fe.gameOverMainHubBtn.onclick = () => {
            window.location.href = '../index.html';
        };
    }

    // Print Listeners
    fe.btnPrintDefault.addEventListener('click', () => generateAndPrintSheet(gameContent, 'Baptist Catechism Edition'));
    fe.btnPrintCustom.addEventListener('click', () => generateAndPrintSheet(customFeudContent, 'Custom Game'));

    // --- 7. CUSTOM GAME CREATOR ---
    
    fe.btnAddAnswer.addEventListener('click', () => {
        const text = fe.customAnswerText.value.trim();
        const points = parseInt(fe.customAnswerPoints.value);
        if (text && points > 0) {
            if (currentCustomAnswers.length >= 8) {
                alert("Maximum 8 answers allowed per question.");
                return;
            }
            currentCustomAnswers.push({ text, points });
            const li = document.createElement('li');
            li.innerHTML = `<span>${text}</span> <strong>${points} pts</strong>`;
            fe.customAnswersList.appendChild(li);
            fe.customAnswerText.value = '';
            fe.customAnswerPoints.value = '';
            fe.customAnswerText.focus();
        } else {
            alert("Please enter answer text and a valid point value.");
        }
    });

    fe.btnSaveQuestion.addEventListener('click', () => {
        const qText = fe.customQuestionInput.value.trim();
        if (!qText || currentCustomAnswers.length === 0) {
            alert("Please enter a question and at least one answer before saving/updating.");
            return;
        }
        const newQuestionData = { question: qText, answers: [...currentCustomAnswers] };
        if (editingQuestionIndex !== null) {
            customFeudContent[editingQuestionIndex] = newQuestionData;
        } else {
            customFeudContent.push(newQuestionData);
        }
        resetCreatorForm();
        fe.customQCount.innerText = customFeudContent.length;
        fe.btnStartCustom.disabled = false;
        renderSavedQuestions();
    });

    function renderSavedQuestions() {
        fe.savedQuestionsList.innerHTML = '';
        if (customFeudContent.length === 0) {
            const li = document.createElement('li');
            li.innerText = 'No questions saved yet.';
            li.style.justifyContent = 'center';
            li.style.fontStyle = 'italic';
            fe.savedQuestionsList.appendChild(li);
            return;
        }
        customFeudContent.forEach((question, index) => {
            const li = document.createElement('li');
            const textSpan = document.createElement('span');
            textSpan.className = 'question-item-text';
            textSpan.innerText = question.question;
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'question-item-actions';
            const editButton = document.createElement('button');
            editButton.innerText = 'Edit';
            editButton.className = 'btn small';
            editButton.onclick = () => loadQuestionForEdit(index);
            const deleteButton = document.createElement('button');
            deleteButton.innerText = 'Delete';
            deleteButton.className = 'btn small';
            deleteButton.style.background = '#d0021b';
            deleteButton.onclick = () => deleteQuestion(index);
            actionsDiv.appendChild(editButton);
            actionsDiv.appendChild(deleteButton);
            li.appendChild(textSpan);
            li.appendChild(actionsDiv);
            fe.savedQuestionsList.appendChild(li);
        });
    }

    function resetCreatorForm() {
        fe.customQuestionInput.value = '';
        currentCustomAnswers = [];
        fe.customAnswersList.innerHTML = '';
        editingQuestionIndex = null;
        fe.btnSaveQuestion.innerText = 'Save Question to Game';
    }

    function loadQuestionForEdit(index) {
        const questionData = customFeudContent[index];
        if (!questionData) return;
        editingQuestionIndex = index;
        fe.customQuestionInput.value = questionData.question;
        currentCustomAnswers = [...questionData.answers];
        fe.customAnswersList.innerHTML = '';
        currentCustomAnswers.forEach(answer => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${answer.text}</span> <strong>${answer.points} pts</strong>`;
            fe.customAnswersList.appendChild(li);
        });
        fe.btnSaveQuestion.innerText = 'Update Question';
        fe.creatorScreen.scrollTop = 0;
    }

    function deleteQuestion(index) {
        if (confirm(`Are you sure you want to delete the question: "${customFeudContent[index].question}"?`)) {
            customFeudContent.splice(index, 1);
            if (editingQuestionIndex === index) {
                resetCreatorForm();
            }
            fe.customQCount.innerText = customFeudContent.length;
            fe.btnStartCustom.disabled = customFeudContent.length === 0;
            renderSavedQuestions();
        }
    }

    // File Save/Load
    function saveCustomGameToFile() {
        if (customFeudContent.length === 0) {
            alert("No custom questions to save!");
            return;
        }
        const dataStr = JSON.stringify(customFeudContent, null, 2);
        const dataBlob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'youth-group-feud-game.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function handleFileLoad(event) {
        const file = event.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const content = e.target.result;
                const loadedData = JSON.parse(content);
                if (!Array.isArray(loadedData) || (loadedData.length > 0 && (!loadedData[0].question || !loadedData[0].answers))) {
                    throw new Error("Invalid game file format.");
                }
                customFeudContent = loadedData;
                fe.customQCount.innerText = customFeudContent.length;
                fe.btnStartCustom.disabled = customFeudContent.length === 0;
                resetCreatorForm();
                renderSavedQuestions();
                alert(`Successfully loaded ${customFeudContent.length} questions!`);
            } catch (error) {
                alert(`Failed to load file. Please make sure it is a valid game JSON file.\nError: ${error.message}`);
            }
            event.target.value = null;
        };
        reader.readAsText(file);
    }

    fe.btnSaveToFile.addEventListener('click', saveCustomGameToFile);
    fe.loadFromFileInput.addEventListener('change', handleFileLoad);

    /**
     * Generates an HTML list of questions and answers and triggers the print dialog.
     * @param {Array} gameData The array of question objects.
     * @param {string} title The title for the print sheet.
     */
    function generateAndPrintSheet(gameData, title) {
        if (!gameData || gameData.length === 0) {
            alert("There are no questions to print!");
            return;
        }

        const printContainer = document.getElementById('printable-answer-sheet');

        let html = `<h1 class="print-title">Youth Group Feud Answers: ${title}</h1>`;

        gameData.forEach((round, index) => {
            html += `
                <div class="print-question-block">
                    <h3>Q${index + 1}: ${round.question}</h3>
                    <ul>
            `;
            round.answers.forEach(answer => {
                html += `<li>${answer.text} (${answer.points} pts)</li>`;
            });
            html += `</ul></div>`;
        });

        printContainer.innerHTML = html;
        window.print();
    }
});