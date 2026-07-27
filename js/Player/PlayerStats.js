/**
 * PlayerStats.js
 * Tracks Arlo's stats, lives, health, score, coins, gems, keys, active power-ups, and level progress.
 */
class PlayerStats {
    constructor() {
        this.reset();
    }

    reset() {
        this.maxHealth = 5;
        this.health = 5;
        this.lives = 3;
        this.score = 0;
        this.coins = 0;
        this.gems = 0;
        this.keys = 0;

        // Powerup state
        this.activePowerups = {
            doubleJump: false,
            fireAttack: false,
            iceAttack: false,
            speedBoost: false,
            shield: false,
            magnetCoin: false,
            doubleDamage: false
        };

        this.powerupDurations = {};
    }

    addCoins(amount) {
        this.coins += amount;
        this.score += amount * 100;
        if (this.coins >= 100) {
            this.coins -= 100;
            this.lives++;
        }
    }

    addGems(amount) {
        this.gems += amount;
        this.score += amount * 500;
    }

    takeDamage(amount = 1) {
        if (this.activePowerups.shield) {
            this.activePowerups.shield = false; // Shield breaks instead of taking damage
            return false;
        }
        this.health = Math.max(0, this.health - amount);
        if (this.health <= 0) {
            this.lives--;
            return true; // Player died
        }
        return false;
    }

    heal(amount = 1) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    activatePowerup(type, durationSeconds = 15) {
        this.activePowerups[type] = true;
        this.powerupDurations[type] = durationSeconds;
    }

    updatePowerups(dt) {
        for (const type in this.powerupDurations) {
            if (this.powerupDurations[type] > 0) {
                this.powerupDurations[type] -= dt;
                if (this.powerupDurations[type] <= 0) {
                    this.activePowerups[type] = false;
                }
            }
        }
    }
}
