/**
 * GameManager.js
 * Main game orchestrator for Arlo's Adventure. Runs 60 FPS update loop, handles collisions,
 * manages game state, level progress, power-up activations, and fireball combat.
 */
class GameManager {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Subsystems
        this.audio = new AudioManager();
        this.save = new SaveManager();
        this.particles = new ParticleSystem();
        this.parallax = new ParallaxBackground();
        this.tilemap = new TileMapBuilder();
        this.levelMgr = new LevelManager(this.tilemap);
        this.camera = new CameraController();
        this.ui = new UIManager(this.audio, this.save);

        this.playerStats = new PlayerStats();
        this.player = new PlayerController(this.audio, this.particles);

        // Input state
        this.input = {
            left: false, right: false, up: false, down: false,
            jumpPressed: false, shift: false, dash: false, attackPressed: false
        };

        this.gameState = 'menu';
        this.currentLevel = null;
        this.enemies = [];
        this.boss = null;

        this.setupInputs();
        this.ui.setupEventListeners(this);
    }

    resizeCanvas() {
        this.canvas.width = 1920;
        this.canvas.height = 1080;
    }

    setupInputs() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = true;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = true;
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.input.up = true;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.input.down = true;
            if (e.code === 'Space') {
                if (!this.input.jumpPressed) this.input.jumpPressed = true;
            }
            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.input.shift = true;
            if (e.code === 'KeyX') {
                if (!this.input.attackPressed) this.input.attackPressed = true;
            }
            if (e.code === 'KeyZ') this.input.dash = true;
            if (e.code === 'Escape') this.togglePause();
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.input.left = false;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.input.right = false;
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.input.up = false;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.input.down = false;
            if (e.code === 'Space') this.input.jumpPressed = false;
            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.input.shift = false;
            if (e.code === 'KeyX') this.input.attackPressed = false;
            if (e.code === 'KeyZ') this.input.dash = false;
        });

        const bindTouch = (id, key) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); this.input[key] = true; });
            btn.addEventListener('touchend', (e) => { e.preventDefault(); this.input[key] = false; });
        };
        bindTouch('btn-left', 'left');
        bindTouch('btn-right', 'right');
        bindTouch('btn-jump', 'jumpPressed');
        bindTouch('btn-attack', 'attackPressed');
    }

    startLevel(levelNumber) {
        this.currentLevel = this.levelMgr.loadLevel(levelNumber);
        this.playerStats.health = this.playerStats.maxHealth;
        this.player.resetPosition(this.currentLevel.startX, this.currentLevel.startY);
        this.enemies = this.currentLevel.enemies;
        this.boss = this.currentLevel.boss;

        this.parallax.setTheme(this.currentLevel.config.theme);
        this.audio.startBGM(this.currentLevel.config.bgm);

        this.gameState = 'playing';
        document.getElementById('hud').classList.remove('hidden');
    }

    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            document.getElementById('pause-modal').classList.remove('hidden');
        } else if (this.gameState === 'paused') {
            this.resumeGame();
        }
    }

    resumeGame() {
        this.gameState = 'playing';
        document.getElementById('pause-modal').classList.add('hidden');
    }

    restartLevel() {
        document.getElementById('pause-modal').classList.add('hidden');
        document.getElementById('game-over-modal').classList.add('hidden');
        this.startLevel(this.currentLevel.config.id);
    }

    openWorldMap() {
        this.gameState = 'worldmap';
        this.audio.startBGM('menu');
        this.ui.showWorldMap(this);
    }

    update(dt) {
        if (this.gameState !== 'playing') return;

        // Player Update
        this.player.update(dt, this.input, this.tilemap, this.playerStats);

        this.input.jumpPressed = false;
        this.input.attackPressed = false;
        this.input.dash = false;

        // Camera Update
        this.camera.update(this.player.x, this.player.y, 1920, 1080, this.tilemap.cols * 48, this.tilemap.rows * 48, dt);

        this.particles.update(dt);
        this.playerStats.updatePowerups(dt);

        // Collectibles & Powerups Collisions
        for (const item of this.tilemap.collectibles) {
            if (item.collected) continue;
            if (Math.hypot(this.player.x - item.x, this.player.y - item.y) < 42) {
                item.collected = true;
                if (item.type === 'coin') {
                    this.playerStats.addCoins(1);
                    this.audio.playCoin();
                    this.particles.createSparkles(item.x, item.y, '#fbbf24', 6);
                } else if (item.type === 'gem') {
                    this.playerStats.addGems(1);
                    this.audio.playGem();
                    this.particles.createSparkles(item.x, item.y, '#38bdf8', 10);
                } else if (item.type === 'shield' || item.type === 'fireAttack' || item.type === 'speedBoost' || item.type === 'magnetCoin') {
                    this.playerStats.activatePowerup(item.type, 15);
                    this.audio.playPowerup();
                    this.particles.createExplosion(item.x, item.y, '#38bdf8');
                } else if (item.type === 'chest') {
                    this.playerStats.addGems(5);
                    this.audio.playChestOpen();
                    this.particles.createExplosion(item.x, item.y, '#fbbf24');
                } else if (item.type === 'flag') {
                    this.audio.playVictory();
                    this.save.saveGame(this.currentLevel.config.id + 1, this.playerStats.score, this.playerStats.coins, this.playerStats.gems);
                    this.gameState = 'victory';
                    this.ui.showVictory(this);
                }
            }
        }

        // Fireball Projectile Collisions vs Enemies & Boss
        for (let pIdx = this.player.projectiles.length - 1; pIdx >= 0; pIdx--) {
            const p = this.player.projectiles[pIdx];
            for (const enemy of this.enemies) {
                if (enemy.isAlive && Math.hypot(p.x - enemy.x, p.y - enemy.y) < 35) {
                    enemy.takeDamage(2, this.audio, this.particles);
                    this.player.projectiles.splice(pIdx, 1);
                    break;
                }
            }

            if (this.boss && this.boss.isAlive && Math.hypot(p.x - this.boss.x, p.y - this.boss.y) < 60) {
                this.boss.takeDamage(2, this.audio, this.particles);
                this.player.projectiles.splice(pIdx, 1);
            }
        }

        // Enemies Update & Combat Collision
        for (const enemy of this.enemies) {
            enemy.update(dt, this.player.x, this.player.y, this.tilemap, this.particles, this.audio);
            if (!enemy.isAlive) continue;

            // Player Sword Attack Hit
            if (this.player.isAttacking) {
                const attackX = this.player.x + (this.player.facing === 1 ? this.player.width : -45);
                if (attackX < enemy.x + enemy.width && attackX + 45 > enemy.x &&
                    this.player.y < enemy.y + enemy.height && this.player.y + 50 > enemy.y) {
                    enemy.takeDamage(1, this.audio, this.particles);
                }
            }

            // Player Collision with Enemy
            if (this.player.x < enemy.x + enemy.width && this.player.x + this.player.width > enemy.x &&
                this.player.y < enemy.y + enemy.height && this.player.y + this.player.height > enemy.y) {

                if (this.player.vy > 0 && this.player.y + this.player.height < enemy.y + 20) {
                    enemy.takeDamage(2, this.audio, this.particles);
                    this.player.vy = -12;
                    this.audio.playLand();
                } else if (!this.player.isInvincible) {
                    const died = this.playerStats.takeDamage(1);
                    this.camera.shake(12, 0.3);
                    this.audio.playHurt ? this.audio.playHurt() : this.audio.playLand();
                    this.player.isInvincible = true;
                    this.player.invincibleTimer = 1.2;

                    if (died) {
                        this.gameState = 'gameover';
                        this.audio.playGameOver();
                        this.ui.showGameOver(this);
                    }
                }
            }
        }

        // Boss Update
        if (this.boss && this.boss.isAlive) {
            this.boss.update(dt, this.player.x, this.player.y, this.tilemap, this.particles, this.audio);

            if (this.player.isAttacking) {
                const attackX = this.player.x + (this.player.facing === 1 ? this.player.width : -45);
                if (attackX < this.boss.x + this.boss.width && attackX + 45 > this.boss.x &&
                    this.player.y < this.boss.y + this.boss.height && this.player.y + 50 > this.boss.y) {
                    this.boss.takeDamage(1, this.audio, this.particles);
                    this.camera.shake(15, 0.2);
                }
            }
        }

        this.ui.updateHUD(this.playerStats, this.currentLevel.config.name);
    }

    render() {
        this.ctx.clearRect(0, 0, 1920, 1080);

        if (this.gameState === 'playing' || this.gameState === 'paused' || this.gameState === 'victory' || this.gameState === 'gameover') {
            this.parallax.draw(this.ctx, 1920, 1080, this.camera.x, this.camera.y);
            this.tilemap.draw(this.ctx, this.camera.x, this.camera.y, this.currentLevel.config.theme);

            for (const enemy of this.enemies) enemy.draw(this.ctx, this.camera.x, this.camera.y);
            if (this.boss) this.boss.draw(this.ctx, this.camera.x, this.camera.y);

            this.player.draw(this.ctx, this.camera.x, this.camera.y, this.playerStats);
            this.particles.draw(this.ctx, this.camera.x, this.camera.y);
        }
    }

    run() {
        let lastTime = performance.now();
        const loop = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.1);
            lastTime = now;

            this.update(dt);
            this.render();

            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}
