// Player Stats, Mode, and Skill Tree for Voxel Kingdom
class PlayerStats {
    constructor() {
        this.mode = 'SURVIVAL'; // SURVIVAL or CREATIVE
        this.health = 100;
        this.maxHealth = 100;
        this.food = 100;
        this.maxFood = 100;
        this.stamina = 100;
        this.maxStamina = 100;
        this.armor = 0;
        
        this.exp = 0;
        this.level = 1;
        this.nextLevelExp = 100;

        this.skills = {
            mining: { level: 1, exp: 0, name: "Master Miner" },
            combat: { level: 1, exp: 0, name: "Warrior" },
            magic: { level: 1, exp: 0, name: "Elementalist" },
            farming: { level: 1, exp: 0, name: "Harvester" },
            fishing: { level: 1, exp: 0, name: "Angler" },
            crafting: { level: 1, exp: 0, name: "Artisan" }
        };
    }

    update(dt, isSprinting) {
        if (this.mode === 'CREATIVE') {
            this.health = this.maxHealth;
            this.food = this.maxFood;
            this.stamina = this.maxStamina;
            return;
        }

        // Stamina decay on sprint
        if (isSprinting && this.stamina > 0) {
            this.stamina = Math.max(0, this.stamina - 15 * dt);
            this.food = Math.max(0, this.food - 1.5 * dt);
        } else {
            this.stamina = Math.min(this.maxStamina, this.stamina + 20 * dt);
        }

        // Passive food decay
        this.food = Math.max(0, this.food - 0.2 * dt);

        // Starvation damage
        if (this.food <= 0) {
            this.takeDamage(2 * dt);
        } else if (this.food > 80 && this.health < this.maxHealth) {
            // Health regeneration
            this.health = Math.min(this.maxHealth, this.health + 3 * dt);
            this.food -= 0.5 * dt;
        }
    }

    takeDamage(amount) {
        if (this.mode === 'CREATIVE') return;
        const actualDamage = Math.max(1, amount - (this.armor * 0.5));
        this.health = Math.max(0, this.health - actualDamage);
    }

    eat(healAmount) {
        this.food = Math.min(this.maxFood, this.food + healAmount);
        this.health = Math.min(this.maxHealth, this.health + (healAmount * 0.5));
    }

    addExp(amount, category = 'mining') {
        this.exp += amount;
        if (this.skills[category]) {
            this.skills[category].exp += amount;
            if (this.skills[category].exp >= this.skills[category].level * 50) {
                this.skills[category].level++;
                this.skills[category].exp = 0;
            }
        }

        if (this.exp >= this.nextLevelExp) {
            this.exp -= this.nextLevelExp;
            this.level++;
            this.nextLevelExp = Math.floor(this.nextLevelExp * 1.5);
            this.health = this.maxHealth;
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlayerStats;
}
