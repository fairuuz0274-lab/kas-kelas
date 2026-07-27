/**
 * TileMapBuilder.js
 * Tilemap collision engine and procedural HD terrain renderer for Arlo's Adventure.
 * Renders terrain, Question Blocks, Coins, Gems, Power-Ups, Chests, and Flagpoles.
 */
class TileMapBuilder {
    constructor(tileSize = 48) {
        this.tileSize = tileSize;
        this.cols = 140;
        this.rows = 24;
        this.grid = [];
        this.collectibles = [];
        this.checkpoints = [];
        this.secretAreas = [];
    }

    loadLevel(levelData) {
        this.cols = levelData.cols || 140;
        this.rows = levelData.rows || 24;
        this.grid = levelData.grid;
        this.collectibles = levelData.collectibles || [];
        this.checkpoints = levelData.checkpoints || [];
        this.secretAreas = levelData.secretAreas || [];
    }

    checkCollision(x, y, width, height) {
        const startCol = Math.floor(x / this.tileSize);
        const endCol = Math.floor((x + width - 1) / this.tileSize);
        const startRow = Math.floor(y / this.tileSize);
        const endRow = Math.floor((y + height - 1) / this.tileSize);

        for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
                if (r >= 0 && r < this.rows && c >= 0 && c < this.cols) {
                    const tile = this.grid[r * this.cols + c];
                    if (tile === 1 || tile === 2 || tile === 3 || tile === 4) { // Solid tiles
                        return true;
                    }
                }
            }
        }
        return false;
    }

    snapToTileLeft(x) { return Math.floor(x / this.tileSize) * this.tileSize; }
    snapToTileRight(x) { return Math.ceil(x / this.tileSize) * this.tileSize; }
    snapToTileTop(y) { return Math.floor(y / this.tileSize) * this.tileSize; }
    snapToTileBottom(y) { return Math.ceil(y / this.tileSize) * this.tileSize; }

    draw(ctx, cameraX, cameraY, theme = 'meadow') {
        const startCol = Math.max(0, Math.floor(cameraX / this.tileSize));
        const endCol = Math.min(this.cols, Math.ceil((cameraX + 1920) / this.tileSize));
        const startRow = Math.max(0, Math.floor(cameraY / this.tileSize));
        const endRow = Math.min(this.rows, Math.ceil((cameraY + 1080) / this.tileSize));

        for (let r = startRow; r < endRow; r++) {
            for (let c = startCol; c < endCol; c++) {
                const tile = this.grid[r * this.cols + c];
                if (tile === 0) continue;

                const renderX = c * this.tileSize - cameraX;
                const renderY = r * this.tileSize - cameraY;

                ctx.save();
                if (tile === 1) { // Surface Grass/Ground
                    ctx.fillStyle = theme === 'volcano' ? '#7f1d1d' : (theme === 'ice' ? '#93c5fd' : '#22c55e');
                    ctx.fillRect(renderX, renderY, this.tileSize, this.tileSize);
                    ctx.fillStyle = theme === 'volcano' ? '#991b1b' : (theme === 'ice' ? '#bfdbfe' : '#4ade80');
                    ctx.fillRect(renderX, renderY, this.tileSize, 8); // Top highlight
                } else if (tile === 2) { // Dirt/Stone Base
                    ctx.fillStyle = theme === 'volcano' ? '#450a0a' : (theme === 'ice' ? '#1e3a8a' : '#78350f');
                    ctx.fillRect(renderX, renderY, this.tileSize, this.tileSize);
                } else if (tile === 3) { // Question Block
                    ctx.fillStyle = '#f59e0b';
                    ctx.fillRect(renderX, renderY, this.tileSize, this.tileSize);
                    ctx.fillStyle = '#fef08a';
                    ctx.font = 'bold 24px Arial';
                    ctx.fillText('?', renderX + 16, renderY + 34);
                } else if (tile === 4) { // Brick Block
                    ctx.fillStyle = '#b45309';
                    ctx.fillRect(renderX, renderY, this.tileSize, this.tileSize);
                    ctx.strokeStyle = '#78350f';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(renderX, renderY, this.tileSize, this.tileSize);
                } else if (tile === 5) { // Lava / Hazard
                    ctx.fillStyle = '#ef4444';
                    ctx.fillRect(renderX, renderY + 16, this.tileSize, this.tileSize - 16);
                }
                ctx.restore();
            }
        }

        // Draw Collectibles & Powerups
        for (const item of this.collectibles) {
            if (item.collected) continue;
            const renderX = item.x - cameraX;
            const renderY = item.y - cameraY;

            ctx.save();
            if (item.type === 'coin') {
                ctx.fillStyle = '#fbbf24';
                ctx.beginPath();
                ctx.arc(renderX + 16, renderY + 16, 12, 0, Math.PI * 2);
                ctx.fill();
            } else if (item.type === 'gem') {
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.moveTo(renderX + 16, renderY + 4);
                ctx.lineTo(renderX + 28, renderY + 16);
                ctx.lineTo(renderX + 16, renderY + 28);
                ctx.lineTo(renderX + 4, renderY + 16);
                ctx.closePath();
                ctx.fill();
            } else if (item.type === 'shield' || item.type === 'fireAttack' || item.type === 'speedBoost' || item.type === 'magnetCoin') {
                // Powerup Orb
                ctx.fillStyle = item.type === 'shield' ? '#38bdf8' : (item.type === 'fireAttack' ? '#ef4444' : '#f59e0b');
                ctx.beginPath();
                ctx.arc(renderX + 18, renderY + 18, 16, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 16px Arial';
                ctx.fillText(item.type === 'shield' ? '🛡️' : (item.type === 'fireAttack' ? '🔥' : '⚡'), renderX + 6, renderY + 24);
            } else if (item.type === 'chest') {
                ctx.fillStyle = '#854d0e';
                ctx.fillRect(renderX, renderY + 8, 36, 26);
                ctx.fillStyle = '#fbbf24';
                ctx.fillRect(renderX + 14, renderY + 16, 8, 10);
            } else if (item.type === 'flag') {
                // Finish Flag
                ctx.fillStyle = '#64748b';
                ctx.fillRect(renderX + 10, renderY - 120, 6, 150);
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.moveTo(renderX + 16, renderY - 120);
                ctx.lineTo(renderX + 60, renderY - 100);
                ctx.lineTo(renderX + 16, renderY - 80);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }
    }
}
