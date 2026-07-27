/**
 * PlayerController.js
 * Full 2D HD character physics & state machine controller for Arlo.
 * Supports: Walk, Run, Jump, Double Jump, Wall Jump, Dash, Sword Attack, Fireball Attack, Shield, Magnet.
 */
class PlayerController {
    constructor(audioManager, particleSystem) {
        this.audio = audioManager;
        this.particles = particleSystem;

        // Position & Hitbox Dimensions
        this.x = 100;
        this.y = 300;
        this.width = 44;
        this.height = 64;

        // Physics
        this.vx = 0;
        this.vy = 0;
        this.walkSpeed = 6;
        this.runSpeed = 9.5;
        this.jumpForce = 15;
        this.gravity = 0.65;

        // States & Flags
        this.isGrounded = false;
        this.isWalled = false;
        this.wallDir = 0; // -1 for left wall, 1 for right wall
        this.facing = 1; // 1 = Right, -1 = Left
        this.canDoubleJump = true;
        this.isDashing = false;
        this.dashTimer = 0;
        this.dashCooldown = 0;

        // Combat & Projectiles
        this.isAttacking = false;
        this.attackTimer = 0;
        this.isInvincible = false;
        this.invincibleTimer = 0;
        this.projectiles = []; // Fireball projectiles

        // Animation State
        this.state = 'idle';
    }

    resetPosition(x = 100, y = 300) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.isGrounded = true;
        this.state = 'idle';
        this.projectiles = [];
    }

    update(dt, input, tilemap, stats) {
        // Handle Timers
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= dt;
            if (this.invincibleTimer <= 0) this.isInvincible = false;
        }

        if (this.dashCooldown > 0) this.dashCooldown -= dt;

        // Magnet Coin Effect
        if (stats.activePowerups.magnetCoin) {
            for (const item of tilemap.collectibles) {
                if (!item.collected && item.type === 'coin') {
                    const dist = Math.hypot(this.x - item.x, this.y - item.y);
                    if (dist < 280) {
                        item.x += (this.x - item.x) * 0.12;
                        item.y += (this.y - item.y) * 0.12;
                    }
                }
            }
        }

        // Update Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx;
            p.life -= dt;
            this.particles.createSparkles(p.x, p.y, '#f97316', 1);
            if (p.life <= 0 || tilemap.checkCollision(p.x, p.y, 16, 16)) {
                this.particles.createExplosion(p.x, p.y, '#ef4444');
                this.projectiles.splice(i, 1);
            }
        }

        if (this.isDashing) {
            this.dashTimer -= dt;
            this.vx = this.facing * 18;
            this.vy = 0;
            this.particles.createSparkles(this.x + this.width / 2, this.y + this.height / 2, '#38bdf8', 2);
            if (this.dashTimer <= 0) {
                this.isDashing = false;
            }
            this.x += this.vx;
            return;
        }

        // Horizontal Movement Input
        const speed = input.shift ? (stats.activePowerups.speedBoost ? this.runSpeed * 1.45 : this.runSpeed) : this.walkSpeed;
        if (input.left) {
            this.vx = -speed;
            this.facing = -1;
        } else if (input.right) {
            this.vx = speed;
            this.facing = 1;
        } else {
            this.vx *= 0.8;
            if (Math.abs(this.vx) < 0.1) this.vx = 0;
        }

        // Dash Action
        if (input.dash && this.dashCooldown <= 0 && !this.isDashing) {
            this.isDashing = true;
            this.dashTimer = 0.25;
            this.dashCooldown = 0.8;
            this.audio.playJump();
        }

        // Jump & Double Jump & Wall Jump
        if (input.jumpPressed) {
            if (this.isGrounded) {
                this.vy = -this.jumpForce;
                this.isGrounded = false;
                this.canDoubleJump = true;
                this.audio.playJump();
                this.particles.createDust(this.x + this.width / 2, this.y + this.height, '#ffffff');
            } else if (this.isWalled && !this.isGrounded) {
                // Wall Jump
                this.vy = -this.jumpForce * 0.95;
                this.vx = -this.wallDir * this.walkSpeed * 1.5;
                this.facing = -this.wallDir;
                this.audio.playJump();
                this.particles.createDust(this.x + (this.wallDir === 1 ? this.width : 0), this.y + this.height / 2, '#38bdf8');
            } else if (this.canDoubleJump || stats.activePowerups.doubleJump) {
                // Double Jump
                this.vy = -this.jumpForce * 0.85;
                this.canDoubleJump = false;
                this.audio.playDoubleJump();
                this.particles.createSparkles(this.x + this.width / 2, this.y + this.height, '#f59e0b', 10);
            }
        }

        // Attack Input (Sword Slash + Fireball if Fire Powerup active)
        if (input.attackPressed && !this.isAttacking) {
            this.isAttacking = true;
            this.attackTimer = 0.3;
            this.audio.playAttack();
            this.particles.createSparkles(this.x + (this.facing === 1 ? this.width + 10 : -10), this.y + 20, '#ef4444', 6);

            // Fire Attack Projectile
            if (stats.activePowerups.fireAttack) {
                this.projectiles.push({
                    x: this.x + (this.facing === 1 ? this.width : -20),
                    y: this.y + 20,
                    vx: this.facing * 14,
                    life: 1.5
                });
            }
        }

        if (this.isAttacking) {
            this.attackTimer -= dt;
            if (this.attackTimer <= 0) this.isAttacking = false;
        }

        // Gravity & Vertical Movement
        if (!this.isGrounded) {
            if (this.isWalled && this.vy > 0) {
                this.vy += this.gravity * 0.3;
                if (this.vy > 3) this.vy = 3;
            } else {
                this.vy += this.gravity;
            }
        }

        // Tilemap collision
        this.moveAndCollide(tilemap);
        this.updateState(input);
    }

    moveAndCollide(tilemap) {
        this.x += this.vx;
        this.isWalled = false;
        if (tilemap.checkCollision(this.x, this.y, this.width, this.height)) {
            if (this.vx > 0) {
                this.x = tilemap.snapToTileLeft(this.x + this.width) - this.width;
                this.isWalled = true;
                this.wallDir = 1;
            } else if (this.vx < 0) {
                this.x = tilemap.snapToTileRight(this.x);
                this.isWalled = true;
                this.wallDir = -1;
            }
            this.vx = 0;
        }

        const prevGrounded = this.isGrounded;
        this.y += this.vy;
        this.isGrounded = false;
        if (tilemap.checkCollision(this.x, this.y, this.width, this.height)) {
            if (this.vy > 0) {
                this.y = tilemap.snapToTileTop(this.y + this.height) - this.height;
                this.isGrounded = true;
                this.vy = 0;
                if (!prevGrounded) {
                    this.audio.playLand();
                    this.particles.createDust(this.x + this.width / 2, this.y + this.height, '#e2e8f0');
                }
            } else if (this.vy < 0) {
                this.y = tilemap.snapToTileBottom(this.y);
                this.vy = 0;
                this.audio.playBump();
            }
        }
    }

    updateState(input) {
        if (this.isAttacking) {
            this.state = 'attack';
        } else if (this.isDashing) {
            this.state = 'dash';
        } else if (!this.isGrounded) {
            this.state = this.isWalled ? 'wallslide' : (this.vy < 0 ? 'jump' : 'fall');
        } else if (Math.abs(this.vx) > 0.5) {
            this.state = input.shift ? 'run' : 'walk';
            if (Math.random() < 0.2) {
                this.particles.createDust(this.x + this.width / 2, this.y + this.height, '#cbd5e1');
            }
        } else {
            this.state = 'idle';
        }
    }

    draw(ctx, cameraX, cameraY, stats) {
        ctx.save();

        if (this.isInvincible && Math.floor(Date.now() / 80) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        const renderX = this.x - cameraX;
        const renderY = this.y - cameraY;

        // Draw Shield Power-Up Aura
        if (stats && stats.activePowerups.shield) {
            ctx.save();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(renderX + this.width / 2, renderY + this.height / 2, 42, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Draw Fireball Projectiles
        for (const p of this.projectiles) {
            ctx.save();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(p.x - cameraX, p.y - cameraY, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Character Orientation
        if (this.facing === -1) {
            ctx.translate(renderX + this.width, renderY);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(renderX, renderY);
        }

        // Arlo Character Model
        ctx.fillStyle = stats && stats.activePowerups.speedBoost ? '#e0f2fe' : '#0284c7';
        ctx.fillRect(8, 20, 28, 30);

        ctx.fillStyle = '#ef4444'; // Red Cloak
        ctx.fillRect(2, 22, 8, 28);

        ctx.fillStyle = '#fde047'; // Hair
        ctx.fillRect(10, 2, 24, 10);
        ctx.fillStyle = '#fca5a5'; // Face
        ctx.fillRect(10, 10, 24, 14);

        ctx.fillStyle = '#0f172a'; // Eyes
        ctx.fillRect(24, 14, 4, 4);

        ctx.fillStyle = '#b45309'; // Boots
        const legOffset = (this.state === 'walk' || this.state === 'run') ? Math.sin(Date.now() * 0.015) * 6 : 0;
        ctx.fillRect(10, 50, 10, 14 + legOffset);
        ctx.fillRect(24, 50, 10, 14 - legOffset);

        // Sword
        if (this.isAttacking) {
            ctx.fillStyle = stats && stats.activePowerups.fireAttack ? '#ef4444' : '#f8fafc';
            ctx.fillRect(32, 10, 26, 8);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(30, 8, 4, 12);
        }

        ctx.restore();
    }
}
