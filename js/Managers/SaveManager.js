/**
 * SaveManager.js
 * Handles LocalStorage saving & loading for Arlo's Adventure (Auto-save, high scores, level unlocks, volume settings).
 */
class SaveManager {
    constructor() {
        this.STORAGE_KEY = 'ARLO_ADVENTURE_SAVE_DATA';
    }

    getSaveData() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (!data) return this.getDefaultData();
        try {
            return JSON.parse(data);
        } catch (e) {
            return this.getDefaultData();
        }
    }

    getDefaultData() {
        return {
            unlockedLevels: [1],
            highScore: 0,
            coins: 0,
            gems: 0,
            settings: {
                masterVol: 0.8,
                bgmVol: 0.6,
                sfxVol: 0.8,
                uiVol: 0.7
            }
        };
    }

    saveGame(unlockedLevelIndex, score, coins, gems, settings) {
        const currentData = this.getSaveData();

        if (!currentData.unlockedLevels.includes(unlockedLevelIndex)) {
            currentData.unlockedLevels.push(unlockedLevelIndex);
        }

        currentData.highScore = Math.max(currentData.highScore, score);
        currentData.coins = coins;
        currentData.gems = gems;
        if (settings) currentData.settings = settings;

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(currentData));
    }
}
