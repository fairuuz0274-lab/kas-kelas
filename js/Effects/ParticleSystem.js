/**
 * ParticleSystem.js
 * Particle effects engine for Arlo's Adventure (run dust, jump splash, coin shine, attack slash, explosions).
 */
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    createDust(x, y, color = '#ffffff') {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x + (Math.random() * 10 - 5),
                y: y,
                vx: (Math.random() - 0.5) * 2,
                vy: -Math.random() * 2 - 0.5,
                radius: Math.random() * 3 + 2,
                color: color,
                alpha: 1.0,
                decay: Math.random() * 0.05 + 0.03
            });
        }
    }

    createSparkles(x, y, color = '#fbbf24', count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 / count) * i;
            const speed = Math.random() * 3 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 2,
                color: color,
                alpha: 1.0,
                decay: 0.04
            });
        }
    }

    createExplosion(x, y, color = '#ef4444') {
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 5 + 3,
                color: Math.random() > 0.5 ? color : '#f59e0b',
                alpha: 1.0,
                decay: Math.random() * 0.04 + 0.02
            });
        }
    }

    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.alpha -= p.decay;
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx, cameraX, cameraY) {
        ctx.save();
        for (const p of this.particles) {
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x - cameraX, p.y - cameraY, p.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}
