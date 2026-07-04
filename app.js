import { Input } from './engine/Input.js';
import { Player, TILE_SIZE } from './engine/Player.js';
import { ScoutAgent, LibrarianAgent, GuardBot, ShadowAI } from './engine/Entities.js';
import { Levels } from './levels/Levels.js';
import { AgentManager } from './agents/AgentManager.js';
import { Sound } from './utils/Sound.js';
import { Storage } from './utils/Storage.js';

class GameController {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = 'START'; // START, PLAYING, PAUSED, DIALOGUE, GAMEOVER, VICTORY
        
        // Level management
        this.currentLevelIndex = 0;
        this.currentLevel = null;
        this.grid = []; // Mutable 2D map copy
        
        // Entity instances
        this.player = null;
        this.scout = null;
        this.librarian = null;
        this.boss = null;
        this.guards = [];
        this.particles = [];
        
        // Screen shake
        this.shakeIntensity = 0;
        
        // Timing
        this.lastTime = 0;
        this.scoutToastTimer = 0;
        this.levelTime = 0;
        
        // Bind UI Elements
        this.bindUI();
        
        // Load initial save state to toggle "Continue" button
        this.checkSaveData();
    }

    bindUI() {
        // Start Screen Buttons
        document.getElementById('btn-new-game').addEventListener('click', () => this.startNewGame());
        document.getElementById('btn-continue').addEventListener('click', () => this.continueGame());
        document.getElementById('btn-open-settings').addEventListener('click', () => this.showSettings(true));
        
        // Settings Screen
        document.getElementById('btn-close-settings').addEventListener('click', () => this.showSettings(false));
        document.getElementById('btn-reset-save').addEventListener('click', () => this.resetSaveData());
        
        const soundToggle = document.getElementById('toggle-sound');
        const musicToggle = document.getElementById('toggle-music');
        
        soundToggle.addEventListener('change', (e) => {
            Sound.setSoundEnabled(e.target.checked);
            Storage.save({ settings: { sound: e.target.checked, music: musicToggle.checked } });
        });
        
        musicToggle.addEventListener('change', (e) => {
            Sound.setMusicEnabled(e.target.checked);
            Storage.save({ settings: { sound: soundToggle.checked, music: e.target.checked } });
        });

        // Pause Screen
        document.getElementById('btn-resume').addEventListener('click', () => this.resumeGame());
        document.getElementById('btn-pause-settings').addEventListener('click', () => this.showSettings(true));
        document.getElementById('btn-quit').addEventListener('click', () => this.quitToMainMenu());
        
        // HUD Pause & Hint
        document.getElementById('btn-hud-pause').addEventListener('click', () => this.togglePause());
        document.getElementById('btn-hud-hint').addEventListener('click', () => this.triggerScoutHint());
        
        // Game Over Screen
        document.getElementById('btn-restart-level').addEventListener('click', () => this.restartCurrentLevel());
        document.getElementById('btn-gameover-quit').addEventListener('click', () => this.quitToMainMenu());
        
        // Victory Screen
        document.getElementById('btn-victory-continue').addEventListener('click', () => this.quitToMainMenu());
        
        // Dialogue overlay panel
        document.getElementById('dialogue-close-btn').addEventListener('click', () => this.exitDialogue());
        document.getElementById('dialogue-send-btn').addEventListener('click', () => this.sendDialogueQuestion());
        document.getElementById('dialogue-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.sendDialogueQuestion();
            if (e.key === 'Escape') this.exitDialogue();
        });
    }

    checkSaveData() {
        const data = Storage.load();
        const continueBtn = document.getElementById('btn-continue');
        if (data && (data.level > 1 || data.coins > 0 || data.fragments.some(f => f))) {
            continueBtn.removeAttribute('disabled');
        } else {
            continueBtn.setAttribute('disabled', 'true');
        }

        // Apply audio settings from save
        document.getElementById('toggle-sound').checked = data.settings.sound;
        document.getElementById('toggle-music').checked = data.settings.music;
        Sound.setSoundEnabled(data.settings.sound);
        Sound.setMusicEnabled(data.settings.music);
    }

    startNewGame() {
        Storage.reset();
        this.currentLevelIndex = 0;
        this.loadLevel(this.currentLevelIndex);
        this.setState('PLAYING');
        Sound.startMusic();
    }

    continueGame() {
        const data = Storage.load();
        this.currentLevelIndex = data.level - 1;
        this.loadLevel(this.currentLevelIndex);
        
        // Restore player statistics
        this.player.coins = data.coins;
        this.player.fragments = data.fragments;
        if (data.checkpoint) {
            this.player.checkpoint = data.checkpoint;
            this.player.x = data.checkpoint.x;
            this.player.y = data.checkpoint.y;
        }

        this.setState('PLAYING');
        Sound.startMusic();
    }

    showSettings(show) {
        document.getElementById('screen-settings').classList.toggle('hidden', !show);
    }

    resetSaveData() {
        Storage.reset();
        this.checkSaveData();
        alert('Local save data cleared.');
    }

    togglePause() {
        if (this.state === 'PLAYING') {
            this.setState('PAUSED');
            Sound.stopMusic();
        } else if (this.state === 'PAUSED') {
            this.resumeGame();
        }
    }

    resumeGame() {
        this.setState('PLAYING');
        Sound.startMusic();
    }

    quitToMainMenu() {
        this.setState('START');
        Sound.stopMusic();
        this.checkSaveData();
    }

    restartCurrentLevel() {
        this.loadLevel(this.currentLevelIndex);
        this.setState('PLAYING');
        Sound.startMusic();
    }

    setState(state) {
        this.state = state;
        
        // Hide all screens
        document.getElementById('screen-start').classList.add('hidden');
        document.getElementById('screen-settings').classList.add('hidden');
        document.getElementById('screen-pause').classList.add('hidden');
        document.getElementById('screen-gameover').classList.add('hidden');
        document.getElementById('screen-victory').classList.add('hidden');
        
        // Show correct screen
        if (state === 'START') {
            document.getElementById('screen-start').classList.remove('hidden');
        } else if (state === 'PAUSED') {
            document.getElementById('screen-pause').classList.remove('hidden');
        } else if (state === 'GAMEOVER') {
            document.getElementById('screen-gameover').classList.remove('hidden');
        } else if (state === 'VICTORY') {
            document.getElementById('screen-victory').classList.remove('hidden');
        }
    }

    loadLevel(index) {
        this.currentLevelIndex = index;
        this.currentLevel = Levels[index];
        this.levelTime = 0;
        
        // Copy static layout grid to a mutable instance
        this.grid = this.currentLevel.grid.map(row => row.split(''));
        
        this.guards = [];
        this.particles = [];
        this.boss = null;
        this.librarian = null;
        
        let playerSpawn = { r: 1, c: 1 };
        
        // Parse level grid for initial entities placement
        for (let r = 0; r < this.grid.length; r++) {
            for (let c = 0; c < this.grid[r].length; c++) {
                const char = this.grid[r][c];
                if (char === 'P') {
                    playerSpawn = { r, c };
                    this.grid[r][c] = '.'; // clear tile
                } else if (char === 'L') {
                    this.librarian = new LibrarianAgent(c, r);
                    this.grid[r][c] = '.';
                } else if (char === 'B') {
                    this.boss = new ShadowAI(c, r);
                    this.grid[r][c] = '.';
                }
            }
        }

        // Initialize Player and Scout
        this.player = new Player(playerSpawn.c, playerSpawn.r);
        this.scout = new ScoutAgent(playerSpawn.c, playerSpawn.r);

        // Spawn Guards based on level config
        if (this.currentLevel.guards) {
            this.currentLevel.guards.forEach(g => {
                this.guards.push(new GuardBot(g.c, g.r, g.path));
            });
        }

        // Reset level specific puzzle status
        if (this.currentLevel.puzzles) {
            this.currentLevel.puzzles.forEach(p => {
                p.activeCount = 0;
                p.solved = false;
            });
        }

        // Update HUD
        this.updateHUD();

        // Autosave level progress
        Storage.save({
            level: this.currentLevelIndex + 1,
            coins: this.player.coins,
            fragments: this.player.fragments,
            checkpoint: { x: this.player.x, y: this.player.y }
        });
    }

    updateHUD() {
        document.getElementById('hud-level').textContent = `${this.currentLevelIndex + 1}: ${this.currentLevel.name}`;
        document.getElementById('hud-coins').textContent = this.player.coins;
        
        // Health Bar width
        const hpPercent = (this.player.health / this.player.maxHealth) * 100;
        document.getElementById('hud-health-bar').style.width = `${hpPercent}%`;
        
        // Render keys indicators
        const keysContainer = document.getElementById('hud-keys');
        keysContainer.innerHTML = '';
        for (let i = 0; i < 3; i++) {
            const keyDot = document.createElement('span');
            keyDot.className = `inventory-icon ${i < this.player.keys ? 'active-key' : ''}`;
            keysContainer.appendChild(keyDot);
        }

        // Render fragments indicators
        const fragContainer = document.getElementById('hud-fragments');
        fragContainer.innerHTML = '';
        for (let i = 0; i < 5; i++) {
            const fragDot = document.createElement('span');
            fragDot.className = `inventory-icon ${this.player.fragments[i] ? 'active-fragment' : ''}`;
            fragContainer.appendChild(fragDot);
        }
    }

    spawnParticles(x, y, color, count = 12) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 3;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 3,
                color,
                life: 30 + Math.random() * 20
            });
        }
    }

    // --- GAME LOOP ---
    loop(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        if (this.state === 'PLAYING') {
            this.update();
        }
        
        this.render();

        requestAnimationFrame((t) => this.loop(t));
    }

    update() {
        this.levelTime += 0.016;

        // Decrease screen shake
        if (this.shakeIntensity > 0) {
            this.shakeIntensity -= 0.5;
        }

        // Update player
        this.player.update(Input, this.grid);
        if (this.player.isDead) {
            this.setState('GAMEOVER');
            return;
        }

        // Update Scout Agent
        this.scout.update(this.player);

        // Update Librarian Agent NPC
        if (this.librarian) {
            this.librarian.update();
        }

        // Update patrollers
        this.guards.forEach(g => g.update(this.player, this.grid));

        // Update final boss if present
        if (this.boss) {
            // Update shield status depending on terminal puzzle switches
            const activeSwitches = this.getPuzzleActiveSwitchesCount();
            if (activeSwitches >= 3) {
                this.boss.shieldActive = false;
            } else {
                this.boss.shieldActive = true;
            }

            this.boss.update(this.player, this.grid);
            
            // Player attacks Boss: if player steps on Boss while shield is down, damage boss
            if (!this.boss.shieldActive) {
                const distToBoss = Math.hypot(this.boss.x - this.player.x, this.boss.y - this.player.y);
                if (distToBoss < 32 && this.boss.health > 0) {
                    this.boss.takeDamage(10);
                    this.spawnParticles(this.boss.x, this.boss.y, '#ff00ff', 15);
                    Sound.playSfx('coin'); // damage tick
                    
                    if (this.boss.health <= 0) {
                        // Drop final prompt fragment
                        const gridCol = Math.floor(this.boss.x / TILE_SIZE);
                        const gridRow = Math.floor(this.boss.y / TILE_SIZE);
                        this.grid[gridRow][gridCol] = 'F';
                        this.boss = null;
                        Sound.playSfx('unlock');
                    }
                }
            }
        }

        // Update Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Check interactive tile overlaps
        this.checkTileInteractions();

        // Keyboard commands
        if (Input.justPressed('h')) {
            this.triggerScoutHint();
        }
        if (Input.justPressed('Escape')) {
            this.togglePause();
        }
        
        // E Key: Interaction trigger (Talk to Librarian, Toggle Switches)
        if (Input.justPressed('e')) {
            this.handleInteractionKey();
        }
    }

    getPuzzleActiveSwitchesCount() {
        if (!this.currentLevel.puzzles) return 0;
        const p = this.currentLevel.puzzles.find(x => x.type === 'switch');
        return p ? p.activeCount : 0;
    }

    checkTileInteractions() {
        const playerCol = Math.floor(this.player.x / TILE_SIZE);
        const playerRow = Math.floor(this.player.y / TILE_SIZE);
        
        // Ensure in bounds
        if (playerRow < 0 || playerRow >= this.grid.length || playerCol < 0 || playerCol >= this.grid[0].length) return;

        const tile = this.grid[playerRow][playerCol];

        // 1. Coins
        if (tile === 'C') {
            this.player.coins += 10;
            this.grid[playerRow][playerCol] = '.';
            this.spawnParticles(this.player.x, this.player.y, '#ffff00');
            Sound.playSfx('coin');
            this.updateHUD();
        }
        
        // 2. Health Packs
        else if (tile === 'H') {
            if (this.player.health < this.player.maxHealth) {
                this.player.heal(30);
                this.grid[playerRow][playerCol] = '.';
                this.spawnParticles(this.player.x, this.player.y, '#00ffcc');
                Sound.playSfx('checkpoint');
                this.updateHUD();
            }
        }
        
        // 3. Keys
        else if (tile === 'K') {
            this.player.keys++;
            this.grid[playerRow][playerCol] = '.';
            this.spawnParticles(this.player.x, this.player.y, '#ffff00');
            Sound.playSfx('key');
            this.updateHUD();
        }
        
        // 4. Checkpoints
        else if (tile === 'X') {
            this.player.setCheckpoint(this.player.x, this.player.y);
            this.grid[playerRow][playerCol] = '.'; // mark as activated checkpoint
            this.spawnParticles(this.player.x, this.player.y, '#00ff00', 20);
            Sound.playSfx('checkpoint');
            
            // Save state
            Storage.save({
                level: this.currentLevelIndex + 1,
                coins: this.player.coins,
                fragments: this.player.fragments,
                checkpoint: { x: this.player.x, y: this.player.y }
            });
        }
        
        // 5. Door unlock trigger (if player overlaps a tile adjacent to door 'D' and has a key)
        this.checkForLockedDoorsAdjacent();

        // 6. Fragment collected (Level Victory condition)
        if (tile === 'F') {
            this.collectPromptFragment();
        }
    }

    checkForLockedDoorsAdjacent() {
        const col = Math.floor(this.player.x / TILE_SIZE);
        const row = Math.floor(this.player.y / TILE_SIZE);

        const directions = [
            { r: -1, c: 0 }, { r: 1, c: 0 }, { r: 0, c: -1 }, { r: 0, c: 1 }
        ];

        for (const dir of directions) {
            const checkR = row + dir.r;
            const checkC = col + dir.c;
            if (checkR >= 0 && checkR < this.grid.length && checkC >= 0 && checkC < this.grid[0].length) {
                if (this.grid[checkR][checkC] === 'D') {
                    if (this.player.keys > 0) {
                        this.player.keys--;
                        this.grid[checkR][checkC] = '.'; // Unlock door!
                        this.spawnParticles(checkC * TILE_SIZE + TILE_SIZE/2, checkR * TILE_SIZE + TILE_SIZE/2, '#00ffcc', 15);
                        Sound.playSfx('unlock');
                        this.updateHUD();
                        break;
                    }
                }
            }
        }
    }

    handleInteractionKey() {
        const col = Math.floor(this.player.x / TILE_SIZE);
        const row = Math.floor(this.player.y / TILE_SIZE);

        // 1. Check if near Librarian NPC to start dialogue
        if (this.librarian) {
            const dist = Math.hypot(this.librarian.x - this.player.x, this.librarian.y - this.player.y);
            if (dist < TILE_SIZE * 1.5) {
                this.startDialogue();
                return;
            }
        }

        // 2. Check if near switch terminals (W)
        const checkRange = 1;
        for (let r = row - checkRange; r <= row + checkRange; r++) {
            for (let c = col - checkRange; c <= col + checkRange; c++) {
                if (r >= 0 && r < this.grid.length && c >= 0 && c < this.grid[0].length) {
                    if (this.grid[r][c] === 'W') {
                        // Trigger Switch!
                        this.grid[r][c] = 'w'; // change to lowercase representing activated switch
                        this.spawnParticles(c * TILE_SIZE + TILE_SIZE/2, r * TILE_SIZE + TILE_SIZE/2, '#ffff00', 10);
                        Sound.playSfx('unlock');
                        
                        // Increment switch puzzle counts
                        if (this.currentLevel.puzzles) {
                            this.currentLevel.puzzles.forEach(p => {
                                if (p.type === 'switch') {
                                    p.activeCount++;
                                    if (p.activeCount >= p.required) {
                                        p.solved = true;
                                        this.unlockLevelGates();
                                    }
                                }
                            });
                        }
                    }
                }
            }
        }
    }

    unlockLevelGates() {
        // Unlock Level 3 vaults, Level 4 lasers, or Level 5 Boss shield
        Sound.playSfx('checkpoint');
        
        // Scan map for locked doors 'D' and open them if switches are solved
        for (let r = 0; r < this.grid.length; r++) {
            for (let c = 0; c < this.grid[r].length; c++) {
                // If it is Level 3 or 4, unlock the main doors
                if (this.currentLevelIndex === 2 || this.currentLevelIndex === 3) {
                    if (this.grid[r][c] === 'D') {
                        this.grid[r][c] = '.';
                        this.spawnParticles(c * TILE_SIZE + TILE_SIZE/2, r * TILE_SIZE + TILE_SIZE/2, '#00ffcc', 20);
                    }
                }
            }
        }
    }

    collectPromptFragment() {
        // Collect current level fragment
        this.player.fragments[this.currentLevelIndex] = true;
        this.spawnParticles(this.player.x, this.player.y, '#ff00ff', 30);
        Sound.playSfx('fragment');

        this.updateHUD();

        // Check if final level completed
        if (this.currentLevelIndex >= 4) {
            // Victory outro!
            this.setState('VICTORY');
            document.getElementById('victory-stats').textContent = `Nova successfully collected all 5 prompt fragments and shut down Shadow AI in ${this.levelTime.toFixed(1)} seconds, acquiring a total of ${this.player.coins} credits!`;
        } else {
            // Show overlay, load next level
            alert(`Fragment ${this.currentLevelIndex + 1} acquired! Advancing to the next Sector...`);
            this.loadLevel(this.currentLevelIndex + 1);
        }
    }

    // --- AI DIALOGUE METHOD ---
    startDialogue() {
        this.setState('DIALOGUE');
        document.getElementById('dialogue-panel').classList.remove('hidden');
        document.getElementById('dialogue-input').focus();
        
        // Initial Librarian text
        let greeting = "Welcome Agent Nova. Ask me any details regarding the prompt fragments or the mainframe lore.";
        if (this.currentLevelIndex === 0) greeting = "Greetings, Nova. You have entered the AI Laboratory. The syntax anchor fragment is sealed in the eastern room. Ask me details regarding lore, keys, or security protocols.";
        else if (this.currentLevelIndex === 2) greeting = "Greetings, agent. We are in the core Prompt Library. There are three locked override switches (W) guarding the archive files. Ask me how to bypass them.";
        else if (this.currentLevelIndex === 4) greeting = "Agent Nova, the Shadow AI has integrated with the Core mainframe. Ask me details on disabling its protection shield.";

        document.getElementById('dialogue-text').textContent = greeting;
    }

    exitDialogue() {
        document.getElementById('dialogue-panel').classList.add('hidden');
        this.setState('PLAYING');
    }

    async sendDialogueQuestion() {
        const inputEl = document.getElementById('dialogue-input');
        const question = inputEl.value.trim();
        if (!question) return;

        inputEl.value = '';
        
        const dialogText = document.getElementById('dialogue-text');
        dialogText.textContent = "Processing query... decryption in progress.";

        const gameState = {
            level: this.currentLevelIndex + 1,
            levelName: this.currentLevel.name,
            mission: this.currentLevel.mission,
            keys: this.player.keys,
            coins: this.player.coins,
            fragments: this.player.fragments
        };

        const answer = await AgentManager.getLibrarianResponse(gameState, question);
        dialogText.textContent = answer;
    }

    // --- SCOUT HINT TOAST METHOD ---
    async triggerScoutHint() {
        if (this.scoutToastTimer > 0) return; // Prevent double hints

        const toastEl = document.getElementById('scout-toast');
        const toastText = document.getElementById('scout-toast-text');
        
        toastText.textContent = "Scanning database grids...";
        toastEl.classList.add('show');
        this.scoutToastTimer = 4000; // Show toast for 4 seconds
        Sound.playSfx('key');

        const gameState = {
            level: this.currentLevelIndex + 1,
            levelName: this.currentLevel.name,
            mission: this.currentLevel.mission,
            keys: this.player.keys,
            coins: this.player.coins,
            fragments: this.player.fragments
        };

        const hint = await AgentManager.getScoutHint(gameState);
        toastText.textContent = hint;

        setTimeout(() => {
            toastEl.classList.remove('show');
            this.scoutToastTimer = 0;
        }, 4000);
    }

    // --- RENDER CYCLE ---
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Apply screen shake
        this.ctx.save();
        if (this.shakeIntensity > 0) {
            const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
            const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(shakeX, shakeY);
        }

        // Draw Matrix Digital Floor Grid background
        this.drawGridBackground();

        // Draw static level elements
        if (this.grid.length > 0) {
            this.drawLevelMap();
        }

        // Draw Librarian NPC
        if (this.librarian) {
            const dist = Math.hypot(this.librarian.x - this.player.x, this.librarian.y - this.player.y);
            this.librarian.draw(this.ctx, dist < TILE_SIZE * 1.5);
        }

        // Draw Guard Bots
        this.guards.forEach(g => g.draw(this.ctx));

        // Draw Boss (Shadow AI)
        if (this.boss) {
            this.boss.draw(this.ctx);
        }

        // Draw Scout Agent
        this.scout.draw(this.ctx);

        // Draw Player Nova
        this.player.draw(this.ctx);

        // Draw Particles
        this.particles.forEach(p => {
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.restore();
    }

    drawGridBackground() {
        this.ctx.strokeStyle = 'rgba(0, 255, 204, 0.03)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += TILE_SIZE / 2) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y < this.canvas.height; y += TILE_SIZE / 2) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawLevelMap() {
        for (let r = 0; r < this.grid.length; r++) {
            for (let c = 0; c < this.grid[r].length; c++) {
                const cell = this.grid[r][c];
                const x = c * TILE_SIZE;
                const y = r * TILE_SIZE;

                // 1. Wall (#)
                if (cell === '#') {
                    this.ctx.fillStyle = '#101525';
                    this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                    
                    this.ctx.strokeStyle = '#00ffcc';
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                }
                // 2. Locked Door (D)
                else if (cell === 'D') {
                    this.ctx.fillStyle = '#300818';
                    this.ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

                    this.ctx.strokeStyle = '#ff007f';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
                    
                    // Draw padlock drawing in center
                    this.ctx.fillStyle = '#ff007f';
                    this.ctx.fillRect(x + 16, y + 20, 16, 12);
                    this.ctx.strokeStyle = '#ff007f';
                    this.ctx.beginPath();
                    this.ctx.arc(x + 24, y + 20, 5, Math.PI, 0);
                    this.ctx.stroke();
                }
                // 3. Switch (W) - Deactivated
                else if (cell === 'W') {
                    this.ctx.fillStyle = '#2b2b1a';
                    this.ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
                    this.ctx.strokeStyle = '#ffff00';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);

                    // Pulsing switch core indicator
                    const size = 3 + Math.abs(Math.sin(Date.now() / 150)) * 3;
                    this.ctx.fillStyle = '#ffff00';
                    this.ctx.beginPath();
                    this.ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, size, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                // 4. Switch (w) - Activated
                else if (cell === 'w') {
                    this.ctx.fillStyle = '#0a2214';
                    this.ctx.fillRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);
                    this.ctx.strokeStyle = '#00ff00';
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeRect(x + 8, y + 8, TILE_SIZE - 16, TILE_SIZE - 16);

                    this.ctx.fillStyle = '#00ff00';
                    this.ctx.beginPath();
                    this.ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 4, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                // 5. Coins (C)
                else if (cell === 'C') {
                    this.ctx.save();
                    this.ctx.shadowBlur = 8;
                    this.ctx.shadowColor = '#ffff00';
                    this.ctx.fillStyle = '#ffff00';
                    this.ctx.beginPath();
                    
                    const cy = y + TILE_SIZE / 2;
                    const cx = x + TILE_SIZE / 2;
                    const rot = (Date.now() / 300) % (Math.PI * 2);

                    this.ctx.translate(cx, cy);
                    this.ctx.rotate(rot);
                    this.ctx.fillRect(-5, -5, 10, 10);
                    this.ctx.restore();
                }
                // 6. Keys (K)
                else if (cell === 'K') {
                    this.ctx.save();
                    this.ctx.shadowBlur = 8;
                    this.ctx.shadowColor = '#ffd700';
                    this.ctx.fillStyle = '#ffd700';

                    const kx = x + TILE_SIZE / 2;
                    const ky = y + TILE_SIZE / 2 + Math.sin(Date.now() / 200) * 2;
                    
                    // Draw key shapes
                    this.ctx.beginPath();
                    this.ctx.arc(kx - 4, ky, 4, 0, Math.PI * 2);
                    this.ctx.fill();
                    
                    this.ctx.fillRect(kx, ky - 2, 8, 4);
                    this.ctx.fillRect(kx + 4, ky + 2, 2, 3);
                    this.ctx.fillRect(kx + 7, ky + 2, 2, 3);
                    
                    this.ctx.restore();
                }
                // 7. Health packs (H)
                else if (cell === 'H') {
                    this.ctx.save();
                    this.ctx.shadowBlur = 8;
                    this.ctx.shadowColor = '#00ffcc';
                    
                    const hx = x + 12;
                    const hy = y + 12;
                    
                    this.ctx.fillStyle = '#082520';
                    this.ctx.fillRect(hx, hy, 24, 24);

                    this.ctx.fillStyle = '#00ffcc';
                    this.ctx.fillRect(hx + 10, hy + 4, 4, 16);
                    this.ctx.fillRect(hx + 4, hy + 10, 16, 4);

                    this.ctx.restore();
                }
                // 8. Checkpoint (X)
                else if (cell === 'X') {
                    this.ctx.strokeStyle = '#00ff00';
                    this.ctx.lineWidth = 1;
                    this.ctx.strokeRect(x + 4, y + 4, TILE_SIZE - 8, TILE_SIZE - 8);
                    
                    // Glowing circular core
                    const alpha = 0.3 + Math.abs(Math.sin(Date.now() / 250)) * 0.4;
                    this.ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`;
                    this.ctx.beginPath();
                    this.ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 10, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                // 9. Prompt Fragment (F)
                else if (cell === 'F') {
                    this.ctx.save();
                    this.ctx.shadowBlur = 15;
                    this.ctx.shadowColor = '#ff007f';
                    this.ctx.fillStyle = '#ff007f';
                    
                    const fx = x + TILE_SIZE / 2;
                    const fy = y + TILE_SIZE / 2 + Math.sin(Date.now() / 150) * 3;
                    
                    // Pulsing diamond octagram
                    this.ctx.beginPath();
                    this.ctx.moveTo(fx, fy - 12);
                    this.ctx.lineTo(fx + 10, fy);
                    this.ctx.lineTo(fx, fy + 12);
                    this.ctx.lineTo(fx - 10, fy);
                    this.ctx.closePath();
                    this.ctx.fill();

                    // White energy core
                    this.ctx.fillStyle = '#ffffff';
                    this.ctx.beginPath();
                    this.ctx.arc(fx, fy, 3, 0, Math.PI * 2);
                    this.ctx.fill();

                    this.ctx.restore();
                }
            }
        }
    }
}

// Instantiate and start the controller
window.addEventListener('load', () => {
    window.game = new GameController();
    window.game.loop(0);
});
