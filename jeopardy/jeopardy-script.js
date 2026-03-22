// ==========================================
// BIBLE JEOPARDY - SCRIPT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. STATE MANAGEMENT ---
    let jeopardyScores = [];
    let jeopardyTeamNames = [];
    let activeClueValue = 0;
    let customJeopardyContent = { categories: [] };
    let isJeopardyRunning = false;
    let dailyDoubleClue = null;

    // --- Pre-DOM-Ready Setup ---
    const universalScoreboard = document.getElementById('universal-scoreboard');

    function createJeopardyScoreboard(teamCount, teamNames) {
        universalScoreboard.innerHTML = ''; // Clear it first
        for (let i = 0; i < teamCount; i++) {
            const teamNum = i + 1;
            const pod = document.createElement('div');
            pod.className = 'j-team-score-pod team-score'; // Reuse team-score for base styles
            pod.innerHTML = `
                <h2>${teamNames[i]}</h2>
                <div class="score" id="j-team${teamNum}-score">0</div>
                <div class="j-score-controls">
                    <button class="score-btn add" data-team-index="${i}" data-op="add">+</button>
                    <button class="score-btn sub" data-team-index="${i}" data-op="subtract">-</button>
                </div>
            `;
            universalScoreboard.appendChild(pod);
        }

        // Add listener for manual score adjustments on the main board
        universalScoreboard.addEventListener('click', (e) => {
            if (e.target.matches('.score-btn[data-op]')) {
                const teamIndex = parseInt(e.target.dataset.teamIndex, 10);
                const operation = e.target.dataset.op;
                if (isJeopardyRunning) manualScoreAdjust(teamIndex, operation);
            }
        });
    }

    // --- 2. DOM ELEMENTS ---
    const je = { // Jeopardy Elements
        startScreen: document.getElementById('jeopardy-start-screen'),
        gameScreen: document.getElementById('jeopardy-game-screen'),
        creatorScreen: document.getElementById('jeopardy-creator-screen'),
        questionScreen: document.getElementById('jeopardy-question-screen'),
        board: document.getElementById('jeopardy-board'),
        questionText: document.getElementById('jeopardy-question-text'),
        answerText: document.getElementById('jeopardy-answer-text'),
        jeopardyScoringControls: document.getElementById('jeopardy-scoring-controls'),
        teamNamesContainer: document.getElementById('jeopardy-team-names-container'),

        // Daily Double Screen
        dailyDoubleScreen: document.getElementById('jeopardy-daily-double-screen'),
        dailyDoubleTeamSelector: document.getElementById('daily-double-team-selector'),
        dailyDoubleWagerContainer: document.getElementById('daily-double-wager-container'),
        dailyDoubleTeamNum: document.getElementById('daily-double-team-num'),
        dailyDoubleMaxWager: document.getElementById('daily-double-max-wager'),
        dailyDoubleWagerInput: document.getElementById('daily-double-wager-input'),
        btnSetWager: document.getElementById('btn-set-wager'),
        audioDD: document.getElementById('audio-dd'),
        
        // Buttons
        btnDefault: document.getElementById('btn-jeopardy-default'),
        btnCustom: document.getElementById('btn-jeopardy-custom'),
        btnBack: document.getElementById('btn-jeopardy-back'),
        btnIngameBack: document.getElementById('jeopardy-ingame-back-btn'),
        btnRevealAnswer: document.getElementById('btn-reveal-answer'),
        btnCloseQuestion: document.getElementById('btn-close-question'),
        btnPrintDefault: document.getElementById('btn-print-jeopardy-default'),
        btnPrintCustom: document.getElementById('btn-print-jeopardy-custom'),
        gameOverScreen: document.getElementById('game-over-screen'),
        finalScoresContainer: document.getElementById('final-scores-container'),
        winnerAnnouncement: document.getElementById('winner-announcement'),
        gameOverPlayAgainBtn: document.getElementById('game-over-play-again-btn'),
        gameOverMainHubBtn: document.getElementById('game-over-main-hub-btn')
    };

    // --- 3. CORE GAME LOGIC ---

    function initializeJeopardy(gameData, teamCount) {
        // Read team names from input fields
        jeopardyTeamNames = [];
        const nameInputs = je.teamNamesContainer.querySelectorAll('input');
        nameInputs.forEach(input => {
            jeopardyTeamNames.push(input.value || input.placeholder);
        });

        // Move and show the universal scoreboard
        je.gameScreen.appendChild(universalScoreboard);
        universalScoreboard.classList.remove('hidden');

        createJeopardyScoreboard(teamCount, jeopardyTeamNames);
        let cluesRemaining = 0;
        isJeopardyRunning = true;
        je.board.innerHTML = '';
        jeopardyScores = Array(teamCount).fill(0);
        updateJeopardyScores();

        // Create Category Headers
        gameData.categories.forEach(cat => {
            const catDiv = document.createElement('div');
            catDiv.className = 'jeopardy-category';
            catDiv.textContent = cat.title;
            je.board.appendChild(catDiv);
        });

        // Create Clue Cards (transposed)
        for (let clueIndex = 0; clueIndex < 5; clueIndex++) {
            for (let catIndex = 0; catIndex < gameData.categories.length; catIndex++) {
                const category = gameData.categories[catIndex];
                const clue = category.clues[clueIndex];
                
                const clueDiv = document.createElement('div');
                clueDiv.className = 'jeopardy-clue';
                clueDiv.textContent = clue.points;
                clueDiv.dataset.cat = catIndex;
                clueDiv.dataset.clue = clueIndex;
                clueDiv.dataset.dailyDouble = clue.dailyDouble || false;
                cluesRemaining++;

                clueDiv.addEventListener('click', () => {
                    if (clueDiv.classList.contains('used')) return;
                    
                    const isDD = clueDiv.dataset.dailyDouble === 'true';

                    if (isDD) {
                        handleDailyDouble(clue);
                    } else {
                        showQuestion(clue);
                    }
                    clueDiv.classList.add('used');
                    cluesRemaining--;
                    if (cluesRemaining === 0) {
                        // Use a timeout to let the last question close before showing game over
                        // This is especially important if it's a Daily Double
                        setTimeout(showJeopardyGameOver, 2000);
                    }
                });

                je.board.appendChild(clueDiv);
            }
        }
    }

    function showQuestion(clue) {
        activeClueValue = clue.points;
        je.questionText.textContent = clue.question;
        je.answerText.textContent = clue.answer;

        populateScoringControls();
        je.jeopardyScoringControls.classList.add('hidden');
        je.answerText.classList.add('hidden');
        je.questionScreen.classList.remove('hidden');
    }

    function handleDailyDouble(clue) {
        if (je.audioDD) {
            je.audioDD.currentTime = 0;
            je.audioDD.play();
        }

        dailyDoubleClue = clue; // Store the clue for later
        je.dailyDoubleTeamSelector.innerHTML = ''; // Clear previous buttons
        
        // Create a button for each team
        for (let i = 0; i < jeopardyScores.length; i++) {
            const teamBtn = document.createElement('button');
            teamBtn.className = 'btn';
            teamBtn.textContent = jeopardyTeamNames[i];
            teamBtn.dataset.teamIndex = i;
            teamBtn.onclick = () => selectDailyDoubleTeam(i);
            je.dailyDoubleTeamSelector.appendChild(teamBtn);
        }

        je.dailyDoubleWagerContainer.classList.add('hidden'); // Hide wager part initially
        je.dailyDoubleScreen.classList.remove('hidden');
    }

    function selectDailyDoubleTeam(teamIndex) {
        je.dailyDoubleTeamNum.textContent = jeopardyTeamNames[teamIndex];
        
        const teamScore = jeopardyScores[teamIndex];
        const maxBoardValue = 500; // The highest value of a standard clue
        const maxWager = Math.max(teamScore, maxBoardValue);
        
        je.dailyDoubleWagerInput.value = 5;
        je.dailyDoubleWagerInput.max = maxWager;
        je.dailyDoubleMaxWager.textContent = maxWager;
        
        je.dailyDoubleTeamSelector.classList.add('hidden'); // Hide team selection
        je.dailyDoubleWagerContainer.classList.remove('hidden'); // Show wager input
    }


    function updateJeopardyScores() {
        jeopardyScores.forEach((score, index) => {
            const scoreEl = document.getElementById(`j-team${index + 1}-score`);
            if (scoreEl) {
                scoreEl.textContent = score;
            }
        });
    }

    function awardJeopardyPoints(teamIndex, wasCorrect) {
        if (wasCorrect) {
            jeopardyScores[teamIndex] += activeClueValue;
        } else {
            jeopardyScores[teamIndex] -= activeClueValue;
        }
        updateJeopardyScores();
    
        // Close the question screen and reset state
        je.questionScreen.classList.add('hidden');
        activeClueValue = 0;
        dailyDoubleClue = null;
    }

    function manualScoreAdjust(teamIndex, operation) {
        if (teamIndex >= jeopardyScores.length) return; // Safety check
        const amountStr = prompt(`Enter amount to ${operation} for ${jeopardyTeamNames[teamIndex]}:`);
        if (amountStr) {
            const amount = parseInt(amountStr);
            if (!isNaN(amount) && amount > 0) {
                if (operation === 'add') {
                    jeopardyScores[teamIndex] += amount;
                } else { // 'subtract'
                    jeopardyScores[teamIndex] -= amount;
                }
                updateJeopardyScores();
            } else {
                alert("Invalid amount. Please enter a positive number.");
            }
        }
    }

    function populateScoringControls() {
        je.jeopardyScoringControls.innerHTML = '';
        for (let i = 0; i < jeopardyScores.length; i++) {
            const teamRow = document.createElement('div');
            teamRow.className = 'j-scoring-team-row';
            teamRow.innerHTML = `
                <h4>${jeopardyTeamNames[i]}</h4>
                <div class="j-scoring-buttons-container">
                    <div class="j-scoring-button-wrapper">
                        <button class="btn small score-btn add"></button>
                        <span>Correct</span>
                    </div>
                    <div class="j-scoring-button-wrapper">
                        <button class="btn small score-btn sub"></button>
                        <span>Incorrect</span>
                    </div>
                </div>
            `;
            teamRow.querySelector('.add').onclick = () => awardJeopardyPoints(i, true);
            teamRow.querySelector('.sub').onclick = () => awardJeopardyPoints(i, false);
            je.jeopardyScoringControls.appendChild(teamRow);
        }
    }
    
    function showJeopardyGameOver() {
        // Hide game screen
        je.gameScreen.classList.add('hidden');
        document.body.appendChild(universalScoreboard);
        universalScoreboard.classList.add('hidden');

        // Find winner(s)
        const maxScore = Math.max(...jeopardyScores);
        const winners = [];
        jeopardyScores.forEach((score, index) => {
            if (score === maxScore) {
                winners.push(jeopardyTeamNames[index]);
            }
        });

        // Populate scores
        je.finalScoresContainer.innerHTML = '';
        jeopardyScores.forEach((score, index) => {
            const isWinner = winners.includes(jeopardyTeamNames[index]);
            const scoreRow = document.createElement('div');
            scoreRow.className = 'final-score-row' + (isWinner ? ' winner' : '');
            scoreRow.innerHTML = `<span>${jeopardyTeamNames[index]}</span><span>${score}</span>`;
            je.finalScoresContainer.appendChild(scoreRow);
        });

        // Announce winner
        je.winnerAnnouncement.textContent = winners.length > 1 ? "It's a tie!" : `${winners[0]} Wins!`;

        // Show game over screen
        je.gameOverScreen.classList.remove('hidden');

        // Button listeners
        je.gameOverPlayAgainBtn.onclick = () => {
            je.gameOverScreen.classList.add('hidden');
            je.startScreen.classList.remove('hidden');
        };
        je.gameOverMainHubBtn.onclick = () => {
            window.location.href = '../index.html';
        };
    }

    // --- 4. EVENT LISTENERS ---

    je.btnBack.addEventListener('click', () => {
        window.location.href = '../index.html';
    });

    function generateJeopardyTeamNameInputs(teamCount) {
        je.teamNamesContainer.innerHTML = '';
        for (let i = 0; i < teamCount; i++) {
            const inputGroup = document.createElement('div');
            inputGroup.className = 'team-name-input-group';
            inputGroup.innerHTML = `
                <label for="jeopardy-team-name-${i}">Team ${i + 1}:</label>
                <input type="text" id="jeopardy-team-name-${i}" class="team-name-input" placeholder="Team ${i + 1}">
            `;
            je.teamNamesContainer.appendChild(inputGroup);
        }
    }

    // Set up team name input listeners
    const jeopardyTeamRadios = document.querySelectorAll('input[name="jeopardy-teams"]');
    jeopardyTeamRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            generateJeopardyTeamNameInputs(parseInt(e.target.value));
        });
    });
    // Initial call
    generateJeopardyTeamNameInputs(4);

    je.btnPrintDefault.addEventListener('click', () => generateAndPrintJeopardySheet(jeopardyGameContent, 'Baptist Catechism Edition'));
    je.btnPrintCustom.addEventListener('click', () => generateAndPrintJeopardySheet(customJeopardyContent, 'Custom Game'));

    je.btnIngameBack.addEventListener('click', () => {
        if (confirm('Are you sure you want to exit the current game and return to the main hub? Your scores will be lost.')) {
            window.location.href = '../index.html';
        }
    });

    // Game Start
    je.btnDefault.addEventListener('click', () => {
        const teamCount = parseInt(document.querySelector('input[name="jeopardy-teams"]:checked').value);
        je.startScreen.classList.add('hidden');
        je.gameScreen.classList.remove('hidden');
        initializeJeopardy(jeopardyGameContent, teamCount);
    });

    // Question Screen Controls
    je.btnRevealAnswer.addEventListener('click', () => {
        je.answerText.classList.remove('hidden');
        je.jeopardyScoringControls.classList.remove('hidden');
    });

    je.btnCloseQuestion.addEventListener('click', () => {
        // This is now a "pass" or "no one answered" button
        je.questionScreen.classList.add('hidden');
        activeClueValue = 0; // Reset active value after question is closed
        dailyDoubleClue = null;
    });

    je.btnSetWager.addEventListener('click', () => {
        const wager = parseInt(je.dailyDoubleWagerInput.value);
        const maxWager = parseInt(je.dailyDoubleWagerInput.max);

        if (isNaN(wager) || wager < 5 || wager > maxWager) {
            alert(`Invalid wager. Please enter a value between 5 and ${maxWager}.`);
            return;
        }

        // Wager is valid, proceed to show question
        je.dailyDoubleScreen.classList.add('hidden');
        
        // Reset the DD screen for next time
        je.dailyDoubleTeamSelector.classList.remove('hidden');
        je.dailyDoubleWagerContainer.classList.add('hidden');

        // Use the wager as the active clue value and show the stored clue
        activeClueValue = wager;
        je.questionText.textContent = dailyDoubleClue.question;
        je.answerText.textContent = dailyDoubleClue.answer;

        populateScoringControls();
        je.jeopardyScoringControls.classList.add('hidden');
        je.answerText.classList.add('hidden');
        je.questionScreen.classList.remove('hidden');
    });

    // --- 5. CUSTOM GAME CREATOR ---
    // (This is a simplified version for brevity. It can be expanded like Feud's)
    const jc = { // Jeopardy Creator
        btnShowCreator: document.getElementById('btn-jeopardy-custom'),
        btnBackToMenu: document.getElementById('btn-jeopardy-creator-back'),
        creatorScreen: document.getElementById('jeopardy-creator-screen'),
        catTitleInput: document.getElementById('j-cat-title'),
        btnAddCat: document.getElementById('j-btn-add-cat'),
        categoriesContainer: document.getElementById('j-categories-container'),
        btnStartCustom: document.getElementById('btn-jeopardy-start-custom'),
        btnSaveToFile: document.getElementById('j-btn-save-to-file'),
        loadFromFileInput: document.getElementById('j-load-from-file-input')
    };

    jc.btnShowCreator.addEventListener('click', () => {
        je.startScreen.classList.add('hidden');
        jc.creatorScreen.classList.remove('hidden');
        renderCustomCategories();
    });

    jc.btnBackToMenu.addEventListener('click', () => {
        jc.creatorScreen.classList.add('hidden');
        je.startScreen.classList.remove('hidden');
    });

    jc.btnSaveToFile.addEventListener('click', saveJeopardyGameToFile);
    jc.loadFromFileInput.addEventListener('change', handleJeopardyFileLoad);

    jc.btnAddCat.addEventListener('click', () => {
        const title = jc.catTitleInput.value.trim();
        if (!title) {
            alert('Please enter a category title.');
            return;
        }
        if (customJeopardyContent.categories.length >= 6) {
            alert('Maximum of 6 categories allowed.');
            return;
        }

        // Create a new category with 5 blank clues
        const newCategory = {
            title: title,
            clues: [
                { points: 100, question: '', answer: '' },
                { points: 200, question: '', answer: '' },
                { points: 300, question: '', answer: '' },
                { points: 400, question: '', answer: '' },
                { points: 500, question: '', answer: '' }
            ]
        };
        customJeopardyContent.categories.push(newCategory);
        jc.catTitleInput.value = '';
        renderCustomCategories();
    });

    function renderCustomCategories() {
        jc.categoriesContainer.innerHTML = '';
        if (customJeopardyContent.categories.length > 0) {
            jc.btnStartCustom.disabled = false;
        } else {
            jc.btnStartCustom.disabled = true;
        }

        customJeopardyContent.categories.forEach((cat, catIndex) => {
            const catEditor = document.createElement('div');
            catEditor.className = 'j-category-editor';

            let cluesHTML = '';
            cat.clues.forEach((clue, clueIndex) => {
                cluesHTML += `
                    <div class="j-clue-editor">
                        <strong>${clue.points}:</strong>
                        <input type="text" placeholder="Question (The 'Answer')" value="${clue.question || ''}" onchange="updateCustomClue(${catIndex}, ${clueIndex}, 'question', this.value)">
                        <input type="text" placeholder="Answer (The 'Question')" value="${clue.answer || ''}" onchange="updateCustomClue(${catIndex}, ${clueIndex}, 'answer', this.value)">
                        <label class="dd-label">
                            DD <input type="checkbox" ${clue.dailyDouble ? 'checked' : ''} onchange="updateCustomClue(${catIndex}, ${clueIndex}, 'dailyDouble', this.checked)">
                        </label>
                    </div>
                `;
            });

            catEditor.innerHTML = `
                <div class="j-category-header">
                    <h3>${cat.title}</h3>
                    <button onclick="deleteCustomCategory(${catIndex})">Delete</button>
                </div>
                ${cluesHTML}
            `;
            jc.categoriesContainer.appendChild(catEditor);
        });
    }

    // Make these functions globally accessible for the inline `onchange` handlers
    window.updateCustomClue = (catIndex, clueIndex, key, value) => {
        customJeopardyContent.categories[catIndex].clues[clueIndex][key] = value;
    };

    window.deleteCustomCategory = (catIndex) => {
        if (confirm(`Are you sure you want to delete the category "${customJeopardyContent.categories[catIndex].title}"?`)) {
            customJeopardyContent.categories.splice(catIndex, 1);
            renderCustomCategories();
        }
    };

    jc.btnStartCustom.addEventListener('click', () => {
        // Basic validation: ensure all fields are filled
        const teamCount = parseInt(document.querySelector('input[name="jeopardy-teams"]:checked').value);
        for (const cat of customJeopardyContent.categories) {
            for (const clue of cat.clues) {
                if (!clue.question || !clue.answer) {
                    alert(`Please fill out all questions and answers for the category "${cat.title}".`);
                    return;
                }
            }
        }

        jc.creatorScreen.classList.add('hidden');
        je.gameScreen.classList.remove('hidden');
        initializeJeopardy(customJeopardyContent, teamCount);
    });

    /**
     * Generates a print-friendly answer sheet for a Jeopardy game.
     * @param {object} gameData The game data object with categories and clues.
     * @param {string} title The title for the print sheet.
     */
    function generateAndPrintJeopardySheet(gameData, title) {
        if (!gameData || !gameData.categories || gameData.categories.length === 0) {
            alert("There are no questions to print!");
            return;
        }

        const printContainer = document.getElementById('printable-answer-sheet');
        let html = `<h1 class="print-title">Bible Jeopardy Answers: ${title}</h1>`;

        gameData.categories.forEach(category => {
            html += `<div class="print-question-block">`;
            html += `<h3>CATEGORY: ${category.title.toUpperCase()}</h3>`;
            html += `<ul>`;
            category.clues.forEach(clue => {
                html += `<li><strong>${clue.points}:</strong> ${clue.question} &mdash; <em>${clue.answer}</em></li>`;
            });
            html += `</ul></div>`;
        });

        printContainer.innerHTML = html;
        window.print();
    }

    /**
     * Saves the custom Jeopardy game data to a .json file.
     */
    function saveJeopardyGameToFile() {
        if (customJeopardyContent.categories.length === 0) {
            alert("No custom categories to save! Add some categories and clues first.");
            return;
        }

        const dataStr = JSON.stringify(customJeopardyContent, null, 2);
        const dataBlob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'bible-jeopardy-game.json';
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Handles the file loading process for a custom Jeopardy game.
     * @param {Event} event The file input change event.
     */
    function handleJeopardyFileLoad(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const content = e.target.result;
                const loadedData = JSON.parse(content);
                if (!loadedData.categories || !Array.isArray(loadedData.categories)) {
                    throw new Error("Invalid game file format. Missing 'categories' array.");
                }
                customJeopardyContent = loadedData;
                renderCustomCategories();
                alert(`Successfully loaded ${customJeopardyContent.categories.length} categories!`);
            } catch (error) {
                alert(`Failed to load file. Please make sure it is a valid Jeopardy game JSON file.\nError: ${error.message}`);
            }
            event.target.value = null;
        };
        reader.readAsText(file);
    }
});