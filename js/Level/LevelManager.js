/**
 * LevelManager.js
 * Generates and loads the 8 distinct level stages for Arlo's Adventure.
 */
class LevelManager {
    constructor(tilemap) {
        this.tilemap = tilemap;
        this.currentLevelIndex = 1;

        this.levels = [
            { id: 1, name: 'Green Meadow', theme: 'meadow', bgm: 'meadow' },
            { id: 2, name: 'Enchanted Forest', theme: 'forest', bgm: 'meadow' },
            { id: 3, name: 'Scorching Desert', theme: 'desert', bgm: 'meadow' },
            { id: 4, name: 'Ice Mountain', theme: 'ice', bgm: 'ice' },
            { id: 5, name: 'Volcano Core', theme: 'volcano', bgm: 'volcano' },
            { id: 6, name: 'Shadow Castle', theme: 'castle', bgm: 'volcano' },
            { id: 7, name: 'Sky Kingdom', theme: 'sky', bgm: 'ice' },
            { id: 8, name: 'Crystal Cave', theme: 'cave', bgm: 'boss' }
        ];
    }

    loadLevel(levelIndex) {
        this.currentLevelIndex = levelIndex;
        const levelConfig = this.levels.find(l => l.id === levelIndex) || this.levels[0];

        const cols = 140;
        const rows = 20;
        const grid = new Array(cols * rows).fill(0);
        const collectibles = [];
        const enemies = [];
        let boss = null;

        // Ground base
        for (let c = 0; c < cols; c++) {
            if ((c >= 35 && c <= 37) || (c >= 75 && c <= 77)) continue;
            grid[18 * cols + c] = 1; // Surface
            grid[19 * cols + c] = 2; // Base
        }

        // Platforms & Blocks
        for (let c = 12; c < 22; c++) grid[13 * cols + c] = 1;
        for (let c = 42; c < 52; c++) grid[12 * cols + c] = 1;
        for (let c = 60; c < 68; c++) grid[10 * cols + c] = 1;

        // Question Blocks & Bricks
        grid[14 * cols + 15] = 3;
        grid[14 * cols + 17] = 4;
        grid[14 * cols + 19] = 3;
        grid[13 * cols + 45] = 3;

        // Collectibles: Coins & Gems
        for (let i = 0; i < 25; i++) {
            collectibles.push({
                type: (i % 5 === 0) ? 'gem' : 'coin',
                x: 300 + i * 180,
                y: 600 - Math.sin(i) * 100,
                collected: false
            });
        }

        // Power-Ups
        collectibles.push({ type: 'shield', x: 16 * 48, y: 11 * 48, collected: false });
        collectibles.push({ type: 'fireAttack', x: 46 * 48, y: 10 * 48, collected: false });
        collectibles.push({ type: 'speedBoost', x: 62 * 48, y: 7 * 48, collected: false });
        collectibles.push({ type: 'magnetCoin', x: 80 * 48, y: 14 * 48, collected: false });

        // Chest & Flagpole
        collectibles.push({ type: 'chest', x: 62 * 48, y: 9 * 48, collected: false });
        collectibles.push({ type: 'flag', x: 130 * 48, y: 18 * 48, collected: false });

        // Enemies
        enemies.push(new Enemy('slime', 600, 800));
        enemies.push(new Enemy('turtle', 1200, 800));
        enemies.push(new Enemy('bug', 1800, 400));
        enemies.push(new Enemy('mushroom', 2400, 800));
        enemies.push(new Enemy('fire', 3200, 500));

        // Boss on Boss levels
        if (levelConfig.id === 5) {
            boss = new Boss('lava_titan', 115 * 48, 15 * 48);
        } else if (levelConfig.id === 8 || levelConfig.id === 1) {
            boss = new Boss('slime_king', 115 * 48, 15 * 48);
        }

        this.tilemap.loadLevel({ cols, rows, grid, collectibles });

        return {
            config: levelConfig,
            enemies,
            boss,
            startX: 100,
            startY: 750
        };
    }
}
