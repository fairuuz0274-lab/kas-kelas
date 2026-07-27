/**
 * ParallaxBackground.js
 * Multi-layer HD parallax scrolling background renderer for Arlo's Adventure.
 */
class ParallaxBackground {
    constructor() {
        this.theme = 'meadow';
    }

    setTheme(theme) {
        this.theme = theme;
    }

    draw(ctx, width, height, cameraX, cameraY) {
        ctx.save();

        if (this.theme === 'volcano') {
            // Sky gradient (Volcano Dark Orange/Red)
            const grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, '#450a0a');
            grad.addColorStop(0.6, '#7f1d1d');
            grad.addColorStop(1, '#991b1b');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Layer 1: Distant Mountains
            ctx.fillStyle = 'rgba(30, 10, 10, 0.7)';
            this.drawMountainLayer(ctx, width, height, cameraX * 0.1, 300, 150);

            // Layer 2: Near Lava Peaks
            ctx.fillStyle = 'rgba(60, 15, 15, 0.85)';
            this.drawMountainLayer(ctx, width, height, cameraX * 0.3, 200, 100);

        } else if (this.theme === 'ice') {
            // Sky gradient (Ice Blue)
            const grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(0.6, '#1e3a8a');
            grad.addColorStop(1, '#3b82f6');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Layer 1: Snowy Peaks
            ctx.fillStyle = 'rgba(219, 234, 254, 0.4)';
            this.drawMountainLayer(ctx, width, height, cameraX * 0.15, 250, 140);

            // Layer 2: Glaciers
            ctx.fillStyle = 'rgba(191, 219, 254, 0.7)';
            this.drawMountainLayer(ctx, width, height, cameraX * 0.35, 180, 90);

        } else {
            // Default Green Meadow Sky gradient
            const grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, '#0284c7');
            grad.addColorStop(0.6, '#38bdf8');
            grad.addColorStop(1, '#bae6fd');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Sun
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(width - 150, 120, 50, 0, Math.PI * 2);
            ctx.fill();

            // Layer 1: Distant Clouds
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            this.drawCloudLayer(ctx, width, cameraX * 0.1);

            // Layer 2: Distant Hills
            ctx.fillStyle = '#166534';
            this.drawHillLayer(ctx, width, height, cameraX * 0.2, 220);

            // Layer 3: Near Forest Hills
            ctx.fillStyle = '#15803d';
            this.drawHillLayer(ctx, width, height, cameraX * 0.4, 140);
        }

        ctx.restore();
    }

    drawCloudLayer(ctx, width, offsetX) {
        for (let i = -1; i < 5; i++) {
            const x = (i * 400 - (offsetX % 400));
            ctx.beginPath();
            ctx.arc(x, 100, 40, 0, Math.PI * 2);
            ctx.arc(x + 35, 90, 50, 0, Math.PI * 2);
            ctx.arc(x + 75, 100, 35, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawHillLayer(ctx, width, height, offsetX, hillHeight) {
        ctx.beginPath();
        const startY = height - hillHeight;
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 100; x += 50) {
            const worldX = x + offsetX;
            const y = startY + Math.sin(worldX * 0.005) * 40;
            ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
    }

    drawMountainLayer(ctx, width, height, offsetX, peakHeight, spread) {
        ctx.beginPath();
        const base = height - 50;
        ctx.moveTo(0, height);
        for (let i = -1; i < 8; i++) {
            const x = i * spread - (offsetX % spread);
            ctx.lineTo(x, base - peakHeight);
            ctx.lineTo(x + spread / 2, base);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
    }
}
