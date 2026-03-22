// ==========================================
// 2D ADVENTURE - SCRIPT
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. DOM ELEMENTS ---
    const elements = {
        startScreen: document.getElementById('adventure-start-screen'),
        creatorScreen: document.getElementById('adventure-creator-screen'),
        gameScreen: document.getElementById('adventure-screen'),
        mapContainer: document.getElementById('adv-map-container'),
        encounterModal: document.getElementById('adv-encounter-modal'),
        questionText: document.getElementById('adv-question-text'),
        answerText: document.getElementById('adv-answer-text'),
        btnBackToHubInGame: document.getElementById('adv-back-to-hub'),
        
        // Menu Buttons
        btnDefault: document.getElementById('adv-btn-default'),
        btnCustom: document.getElementById('adv-btn-custom'),
        btnBackHub: document.getElementById('adv-btn-back-hub'),
        chkFogOfWar: document.getElementById('adv-fog-of-war'),
        
        // Creator Elements
        customQ: document.getElementById('adv-custom-q'),
        customA: document.getElementById('adv-custom-a'),
        btnAddQ: document.getElementById('adv-btn-add-q'),
        customList: document.getElementById('adv-custom-list'),
        qCount: document.getElementById('adv-q-count'),
        btnStartCustom: document.getElementById('adv-btn-start-custom'),
        btnCreatorBack: document.getElementById('adv-btn-creator-back')
    };

    // --- 2. STATE MANAGEMENT ---
    let currentMap = [];          // Mutable copy of the map data
    let playerPos = { x: 0, y: 0 }; 
    let previousPos = { x: 0, y: 0 }; // Used to push player back if they fail trivia
    let gameState = "MENU";       // "MENU", "PLAYING", or "ENCOUNTER"
    let triviaIndex = 0;          // Tracks which question is next
    let useFogOfWar = false;      // Toggled via the start screen checkbox
    let exploredMap = [];         // Tracks tiles the player has already seen
    
    let activeTrivia = [];        // Will hold either default or custom trivia
    let customTriviaData = [];    // Holds user-created trivia questions

        // --- 3. INITIALIZATION & RENDERING ---
    
    function initMap() {
        // Generate a random map
        currentMap = generateRandomMap(20, 12);
        exploredMap = Array.from({ length: 12 }, () => Array(20).fill(false));
        
        // Find the start tile (value 3)
        for (let y = 0; y < currentMap.length; y++) {
            for (let x = 0; x < currentMap[y].length; x++) {
                if (currentMap[y][x] === 3) {
                    playerPos = { x, y };
                    previousPos = { x, y };
                }
            }
        }
        
        renderMap();
    }

    function generateRandomMap(width, height) {
        // 1. Initialize grid with walls (1)
        let map = Array.from({ length: height }, () => Array(width).fill(1));
        
        // 2. Depth-First Search (DFS) Maze Generation
        let stack = [[1, 1]];
        map[1][1] = 0; // Mark start as walkable

        const dirs = [
            { dx: 0, dy: -2 }, { dx: 0, dy: 2 }, 
            { dx: -2, dy: 0 }, { dx: 2, dy: 0 }
        ];

        while (stack.length > 0) {
            let current = stack[stack.length - 1];
            let unvisitedNeighbors = [];

            for (let d of dirs) {
                let nx = current[0] + d.dx;
                let ny = current[1] + d.dy;
                
                // Check if the target node is within bounds and is a wall
                if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
                    if (map[ny][nx] === 1) {
                        unvisitedNeighbors.push({ d, nx, ny });
                    }
                }
            }

            if (unvisitedNeighbors.length > 0) {
                // Choose a random valid neighbor
                let next = unvisitedNeighbors[Math.floor(Math.random() * unvisitedNeighbors.length)];
                
                // Knock down the wall between the current cell and the next cell
                map[current[1] + next.d.dy / 2][current[0] + next.d.dx / 2] = 0;
                map[next.ny][next.nx] = 0; // Mark next cell as walkable
                
                stack.push([next.nx, next.ny]);
            } else {
                stack.pop(); // Backtrack
            }
        }

        // 3. Add random alternative paths (loops) so it's not a strict perfect maze
        for (let i = 0; i < 20; i++) {
            let rx = Math.floor(Math.random() * (width - 2)) + 1;
            let ry = Math.floor(Math.random() * (height - 2)) + 1;
            if (map[ry][rx] === 1) map[ry][rx] = 0;
        }

        // 4. Set Start (3) and End (4) points
        map[1][1] = 3;
        map[height - 2][width - 2] = 4; // Bottom-right corner
        map[height - 2][width - 3] = 0; // Ensure it is walkable nearby
        map[height - 3][width - 2] = 0; 

        // 5. Place Encounters (2) randomly on walkable paths
        let encountersToPlace = 15; // Increased number of hidden questions!
        while (encountersToPlace > 0) {
            let rx = Math.floor(Math.random() * (width - 2)) + 1;
            let ry = Math.floor(Math.random() * (height - 2)) + 1;
            
            // Only place on empty walkable spots, not on start/end
            if (map[ry][rx] === 0 && !(rx === 1 && ry === 1)) {
                map[ry][rx] = 2;
                encountersToPlace--;
            }
        }

        return map;
    }

    function renderMap() {
        elements.mapContainer.innerHTML = ''; // Clear grid

        for (let y = 0; y < currentMap.length; y++) {
            for (let x = 0; x < currentMap[y].length; x++) {
                const tileValue = currentMap[y][x];
                const tileDiv = document.createElement('div');
                tileDiv.classList.add('adv-tile');

                let isVisible = true;
                if (useFogOfWar) {
                    const dist = Math.max(Math.abs(playerPos.x - x), Math.abs(playerPos.y - y));
                    if (dist > 2) {
                        isVisible = false;
                    } else {
                        exploredMap[y][x] = true; // Mark tile as seen
                    }
                }

                // If it's completely unseen and fog is on
                if (!isVisible && (!useFogOfWar || !exploredMap[y][x])) {
                    tileDiv.classList.add('adv-fog');
                } else {
                    // Determine tile class and visual based on data
                    if (tileValue === 0) {
                        tileDiv.classList.add('adv-walkable');
                    } else if (tileValue === 1) {
                        tileDiv.classList.add('adv-wall');
                    } else if (tileValue === 2) {
                        tileDiv.classList.add('adv-encounter');
                    } else if (tileValue === 3) {
                        tileDiv.classList.add('adv-start');
                    } else if (tileValue === 4) {
                        tileDiv.classList.add('adv-end');
                    }

                    // Apply dim effect if it is explored but out of current sight
                    if (!isVisible && useFogOfWar && exploredMap[y][x]) {
                        tileDiv.classList.add('adv-dim');
                    }

                    // Draw Player on top of whatever tile they are standing on
                    if (playerPos.x === x && playerPos.y === y) {
                        const playerSprite = document.createElement('div');
                        playerSprite.classList.add('adv-player');
                        playerSprite.style.width = '100%';
                        playerSprite.style.height = '100%';
                        tileDiv.appendChild(playerSprite);
                    }
                }

                elements.mapContainer.appendChild(tileDiv);
            }
        }
    }


    // --- 4. MOVEMENT LOGIC ---

    function movePlayer(dx, dy) {
        const targetX = playerPos.x + dx;
        const targetY = playerPos.y + dy;

        // Bounds check (don't walk off the map)
        if (targetY < 0 || targetY >= currentMap.length || targetX < 0 || targetX >= currentMap[0].length) {
            return; 
        }

        const targetTile = currentMap[targetY][targetX];

        // Collision check (1 = Wall)
        if (targetTile === 1) {
            return; 
        }

        // Valid move: Save previous position and update current
        previousPos = { x: playerPos.x, y: playerPos.y };
        playerPos = { x: targetX, y: targetY };
        renderMap();

        // Check for special tiles after moving
        if (targetTile === 2) {
            triggerEncounter();
        } else if (targetTile === 4) {
            alert("🎉 YOU REACHED THE FINISH LINE! 🎉");
            gameState = "MENU";
            window.location.reload(); // Quick reset back to main menu
        }
    }

    // --- 5. ENCOUNTER LOGIC ---

    function triggerEncounter() {
        gameState = "ENCOUNTER";
        
        // Get next question (loop back if we run out)
        const questionObj = activeTrivia[triviaIndex % activeTrivia.length];
        elements.questionText.innerText = questionObj.question;
        elements.answerText.innerText = "Answer: " + questionObj.answer;
        elements.answerText.classList.add('hidden'); // Hide it initially
        
        elements.encounterModal.classList.remove('hidden');
    }

    function resolveEncounter(isCorrect) {
        if (isCorrect) {
            // Clear the encounter tile (turn it into walkable path '0')
            currentMap[playerPos.y][playerPos.x] = 0;
            triviaIndex++; // Advance to next question for the next encounter
        } else {
            // Incorrect: Push player back to previous tile
            playerPos = { x: previousPos.x, y: previousPos.y };
        }

        elements.encounterModal.classList.add('hidden');
        gameState = "PLAYING";
        renderMap();
    }

    // --- 6. EVENT LISTENERS ---

    document.addEventListener('keydown', (e) => {
        if (gameState === "PLAYING") {
            if (e.key === 'ArrowUp') movePlayer(0, -1);
            if (e.key === 'ArrowDown') movePlayer(0, 1);
            if (e.key === 'ArrowLeft') movePlayer(-1, 0);
            if (e.key === 'ArrowRight') movePlayer(1, 0);
        } else if (gameState === "ENCOUNTER") {
            if (e.key === ' ') { // Spacebar
                e.preventDefault(); // Stop page from scrolling
                elements.answerText.classList.remove('hidden');
            }
            if (e.key.toLowerCase() === 'y') resolveEncounter(true);
            if (e.key.toLowerCase() === 'n') resolveEncounter(false);
        }
    });

    // --- 7. MENU & CREATOR LOGIC ---
    
    function startGame(triviaData) {
        elements.startScreen.classList.add('hidden');
        elements.creatorScreen.classList.add('hidden');
        elements.gameScreen.classList.remove('hidden');
        
        // Copy and shuffle the selected trivia pool
        activeTrivia = [...triviaData].sort(() => Math.random() - 0.5);
        
        gameState = "PLAYING";
        triviaIndex = 0;
        useFogOfWar = elements.chkFogOfWar.checked;
        initMap();
    }

    // Menu Nav
    elements.btnDefault.addEventListener('click', () => {
        startGame(adventureTrivia);
    });

    elements.btnCustom.addEventListener('click', () => {
        elements.startScreen.classList.add('hidden');
        elements.creatorScreen.classList.remove('hidden');
    });

    elements.btnCreatorBack.addEventListener('click', () => {
        elements.creatorScreen.classList.add('hidden');
        elements.startScreen.classList.remove('hidden');
    });

    elements.btnBackHub.addEventListener('click', () => window.location.href = '../index.html');
    elements.btnBackToHubInGame.addEventListener('click', () => {
        if (confirm("Are you sure you want to exit to the hub? Progress will be lost.")) {
            window.location.href = '../index.html';
        }
    });

    // Custom Creator
    elements.btnAddQ.addEventListener('click', () => {
        const qText = elements.customQ.value.trim();
        const aText = elements.customA.value.trim();

        if (qText && aText) {
            customTriviaData.push({ question: qText, answer: aText });
            
            const li = document.createElement('li');
            li.style.background = "#fff"; li.style.color = "#000"; 
            li.style.padding = "0.5rem"; li.style.marginBottom = "0.5rem"; li.style.borderRadius = "5px";
            li.innerHTML = `<strong>Q:</strong> ${qText} <br><strong>A:</strong> ${aText}`;
            
            elements.customList.appendChild(li);
            elements.qCount.innerText = customTriviaData.length;
            elements.btnStartCustom.disabled = false;
            
            elements.customQ.value = '';
            elements.customA.value = '';
            elements.customQ.focus();
        } else {
            alert("Please provide both a question and an answer.");
        }
    });

    elements.btnStartCustom.addEventListener('click', () => startGame(customTriviaData));
});