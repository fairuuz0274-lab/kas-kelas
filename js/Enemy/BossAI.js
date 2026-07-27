/**
 * BossAI.js
 * Boss Battle AI controller for Giant Slime King and Lava Titan.
 */
class Boss {
    constructor(type, x, y) {
        this.type = type; // 'slime_king' or 'lava_titan'
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 110;

        this.maxHp = type === 'lava_titan' ? 25 : 18;
        this.hp = this.maxHp;

        this.vx = 2.2;
        this.vy = 0;
        this.isGrounded = true;
        this.state = 'idle'; // idle, leap, charge, hurt, die
        this.phase = 1;

        this.actionTimer = 0;
        this.isAlive = true;
        this.name = type === 'lava_titan' ? 'LAVA TITAN' : 'GIANT SLIME KING';
    }

    update(dt, playerX, playerY, tilemap, particles, audio) {
        if (!this.isAlive) return;

        // Phase check
        if (this.hp < this.maxHp * 0.5 && this.phase === 1) {
            this.phase = 2;
            this.vx *= 1.4; // Enrage speed
            audio.playExplosion();
            particles.createExplosion(this.x + this.width / 2, this.y + this.height / 2, '#ef4444');
        }

        this.actionTimer += dt;

        // Boss AI Cycle (Leap every 2.5 seconds)
        if (this.actionTimer > (this.phase === 2 ? 1.8 : 2.5)) {
            this.actionTimer = 0;
            this.vy = -14; // Massive leap
            this.vx = (playerX > this.x) ? 4.5 : -4.5;
            this.isGrounded = false;
            audio.playJump();
        }

        // Apply physics
        this.x += this.vx;
        this.vy += 0.7; // Gravity
        this.y += this.vy;

        if (tilemap.checkCollision(this.x, this.y, this.width, this.height)) {
            this.y = tilemap.snapToTileTop(this.y + this.height) - this.height;
            if (!this.isGrounded) {
                audio.playLand();
                particles.createExplosion(this.x + this.width / 2, this.y + this.height, '#f59e0b');
            }
            this.isGrounded = true;
            this.vy = 0;
        }
    }

    takeDamage(damage, audio, particles) {
        this.hp -= damage;
        audio.playEnemyHit();
        particles.createSparkles(this.x + this.width / 2, this.y + this.height / 2, '#f59e0b', 12);

        if (this.hp <= 0) {
            this.isAlive = false;
            audio.playVictory();
            particles.createExplosion(this.x + this.width / 2, this.y + this.height / 2, '#38bdf8');
        }
    }

    draw(ctx, cameraX, cameraY) {
        if (!this.isAlive) return;

        ctx.save();
        const renderX = this.x - cameraX;
        const renderY = this.y - cameraY;

        // Draw Boss Body
        ctx.fillStyle = this.type === 'lava_titan' ? '#dc2626' : (this.phase === 2 ? '#b91c1c' : '#16a34a');
        ctx.beginPath();
        ctx.ellipse(renderX + this.width / 2, renderY + this.height / 2, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crown for Slime King
        if (this.type === 'slime_king') {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.moveTo(renderX + 30, renderY);
            ctx.lineTo(renderX + 45, renderY - 25);
            ctx.lineTo(renderX + 60, renderY - 10);
            ctx.lineTo(renderX + 75, renderY - 25);
            ctx.lineTo(renderX + 90, renderY);
            ctx.closePath();
            ctx.fill();
        }

        // Eyes
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(renderX + 25, renderY + 30, 20, 20);
        ctx.fillRect(renderX + 75, renderY + 30, 20, 20);

        ctx.fillStyle = '#000000';
        ctx.fillRect(renderX + 32, renderY + 36, 10, 10);
        ctx.fillRect(renderX + 82, renderY + 36, 10, 10);

        ctx.restore();
    }
}
