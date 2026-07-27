/**
 * EnemyAI.js
 * FSM AI System for enemies: Slime, Mushroom Beast, Turtle Knight, Flying Bug, Fire Spirit.
 * States: Patrol, Chase, Attack, Die.
 */
class Enemy {
    constructor(type, x, y) {
        this.type = type; // slime, mushroom, turtle, bug, fire
        this.x = x;
        this.y = y;
        this.startX = x;

        // Type Properties
        if (type === 'bug' || type === 'fire') {
            this.width = 40;
            this.height = 40;
            this.isFlying = true;
            this.speed = 2.5;
            this.hp = 2;
            this.color = type === 'bug' ? '#a855f7' : '#f97316';
        } else if (type === 'turtle') {
            this.width = 48;
            this.height = 48;
            this.isFlying = false;
            this.speed = 1.2;
            this.hp = 4;
            this.color = '#15803d';
        } else if (type === 'mushroom') {
            this.width = 40;
            this.height = 44;
            this.isFlying = false;
            this.speed = 1.8;
            this.hp = 3;
            this.color = '#dc2626';
        } else {
            // Default Slime
            this.width = 36;
            this.height = 30;
            this.isFlying = false;
            this.speed = 1.5;
            this.hp = 2;
            this.color = '#22c55e';
        }

        this.vx = this.speed;
        this.vy = 0;
        this.state = 'patrol'; // patrol, chase, attack, die
        this.patrolDistance = 180;
        this.isAlive = true;
        this.deathTimer = 0;
    }

    update(dt, playerX, playerY, tilemap, particles, audio) {
        if (!this.isAlive) {
            this.deathTimer += dt;
            return;
        }

        const distToPlayer = Math.hypot((this.x + this.width / 2) - (playerX + 22), (this.y + this.height / 2) - (playerY + 32));

        // State Machine
        if (distToPlayer < 250) {
            this.state = 'chase';
        } else {
            this.state = 'patrol';
        }

        if (this.state === 'patrol') {
            if (this.x > this.startX + this.patrolDistance) {
                this.vx = -this.speed;
            } else if (this.x < this.startX - this.patrolDistance) {
                this.vx = this.speed;
            }
        } else if (this.state === 'chase') {
            this.vx = (playerX > this.x) ? this.speed * 1.3 : -this.speed * 1.3;
        }

        // Apply movement
        this.x += this.vx;

        if (!this.isFlying) {
            this.vy += 0.65; // gravity
            this.y += this.vy;
            if (tilemap.checkCollision(this.x, this.y, this.width, this.height)) {
                this.y = tilemap.snapToTileTop(this.y + this.height) - this.height;
                this.vy = 0;
            }
        } else {
            // Sine wave bobbing for flying enemies
            this.y += Math.sin(Date.now() * 0.005) * 0.8;
        }
    }

    takeDamage(damage, audio, particles) {
        this.hp -= damage;
        audio.playEnemyHit();
        particles.createSparkles(this.x + this.width / 2, this.y + this.height / 2, '#ef4444', 8);
        if (this.hp <= 0) {
            this.isAlive = false;
            this.state = 'die';
            audio.playExplosion();
            particles.createExplosion(this.x + this.width / 2, this.y + this.height / 2, this.color);
        }
    }

    draw(ctx, cameraX, cameraY) {
        if (!this.isAlive) return;

        ctx.save();
        const renderX = this.x - cameraX;
        const renderY = this.y - cameraY;

        ctx.fillStyle = this.color;
        if (this.type === 'slime') {
            // Slime shape
            ctx.beginPath();
            ctx.ellipse(renderX + this.width / 2, renderY + this.height / 2, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            // Eyes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(renderX + 8, renderY + 8, 6, 6);
            ctx.fillRect(renderX + 22, renderY + 8, 6, 6);
        } else if (this.type === 'turtle') {
            // Turtle Knight
            ctx.fillRect(renderX, renderY + 12, this.width, this.height - 12);
            ctx.fillStyle = '#fef08a'; // Shell pattern
            ctx.fillRect(renderX + 6, renderY + 18, this.width - 12, 18);
        } else if (this.type === 'mushroom') {
            // Mushroom cap
            ctx.beginPath();
            ctx.arc(renderX + this.width / 2, renderY + 18, 20, Math.PI, 0);
            ctx.fill();
            // Stem
            ctx.fillStyle = '#fde047';
            ctx.fillRect(renderX + 12, renderY + 18, 16, 26);
        } else {
            // Flying Bug / Fire Spirit
            ctx.beginPath();
            ctx.arc(renderX + this.width / 2, renderY + this.height / 2, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}
