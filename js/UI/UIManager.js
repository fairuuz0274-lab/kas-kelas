/**
 * UIManager.js
 * Controls all HD UI screens, overlays, HUD, World Map, Inventory, and Settings modals.
 */
class UIManager {
    constructor(audioManager, saveManager) {
        this.audio = audioManager;
        this.save = saveManager;
    }

    setupEventListeners(gameManager) {
        // Start Game from Main Menu
        document.getElementById('start-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            this.hideAllOverlays();
            this.showWorldMap(gameManager);
        });

        // Open Settings Modal
        document.getElementById('settings-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            document.getElementById('settings-modal').classList.remove('hidden');
        });

        // Close Settings
        document.getElementById('close-settings-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            document.getElementById('settings-modal').classList.add('hidden');
        });

        // Volume Sliders
        document.getElementById('master-vol').addEventListener('input', (e) => {
            this.updateVolumes();
        });
        document.getElementById('bgm-vol').addEventListener('input', (e) => {
            this.updateVolumes();
        });
        document.getElementById('sfx-vol').addEventListener('input', (e) => {
            this.updateVolumes();
        });

        // Pause Menu Listeners
        document.getElementById('resume-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            gameManager.resumeGame();
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            gameManager.restartLevel();
        });

        document.getElementById('world-map-btn').addEventListener('click', () => {
            this.audio.playUIClick();
            gameManager.openWorldMap();
        });
    }

    updateVolumes() {
        const master = parseFloat(document.getElementById('master-vol').value);
        const bgm = parseFloat(document.getElementById('bgm-vol').value);
        const sfx = parseFloat(document.getElementById('sfx-vol').value);
        this.audio.setVolumes(master, bgm, sfx, master);
    }

    hideAllOverlays() {
        document.querySelectorAll('.modal-overlay').forEach(el => el.classList.add('hidden'));
    }

    showWorldMap(gameManager) {
        this.hideAllOverlays();
        const worldMap = document.getElementById('world-map-modal');
        worldMap.classList.remove('hidden');

        const saveData = this.save.getSaveData();
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';

        const levelNames = [
            '1. Green Meadow', '2. Forest', '3. Desert', '4. Ice Mountain',
            '5. Volcano Core', '6. Shadow Castle', '7. Sky Kingdom', '8. Crystal Cave'
        ];

        levelNames.forEach((name, idx) => {
            const lvlNum = idx + 1;
            const isUnlocked = saveData.unlockedLevels.includes(lvlNum);

            const card = document.createElement('div');
            card.className = `level-card ${isUnlocked ? 'unlocked' : 'locked'}`;
            card.innerHTML = `
                <div class="level-icon">${isUnlocked ? '⚔️' : '🔒'}</div>
                <div class="level-title">${name}</div>
            `;
            if (isUnlocked) {
                card.onclick = () => {
                    this.audio.playUIClick();
                    this.hideAllOverlays();
                    gameManager.startLevel(lvlNum);
                };
            }
            grid.appendChild(card);
        });
    }

    updateHUD(stats, levelName) {
        document.getElementById('score-val').innerText = stats.score;
        document.getElementById('coins-val').innerText = stats.coins;
        document.getElementById('gems-val').innerText = stats.gems;
        document.getElementById('lives-val').innerText = stats.lives;
        document.getElementById('level-tag').innerText = levelName;

        // Health Bar
        const hpPercent = (stats.health / stats.maxHealth) * 100;
        document.getElementById('hp-bar-fill').style.width = `${hpPercent}%`;
    }

    showGameOver(gameManager) {
        this.hideAllOverlays();
        document.getElementById('game-over-modal').classList.remove('hidden');
    }

    showVictory(gameManager) {
        this.hideAllOverlays();
        document.getElementById('victory-modal').classList.remove('hidden');
    }
}
