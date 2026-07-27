/**
 * CameraController.js
 * Smooth camera follow, camera shake effects, and boss intro zoom for Arlo's Adventure.
 */
class CameraController {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.shakeTimer = 0;
        this.shakeIntensity = 0;
    }

    shake(intensity = 10, durationSeconds = 0.3) {
        this.shakeIntensity = intensity;
        this.shakeTimer = durationSeconds;
    }

    update(targetX, targetY, viewportWidth, viewportHeight, levelWidth = 6720, levelHeight = 960, dt = 0.016) {
        // Smooth target position (center player)
        const desiredX = targetX - viewportWidth / 2;
        const desiredY = targetY - viewportHeight / 2;

        // Smooth Lerp tracking
        this.x += (desiredX - this.x) * 0.08;
        this.y += (desiredY - this.y) * 0.08;

        // Clamp inside level bounds
        this.x = Math.max(0, Math.min(levelWidth - viewportWidth, this.x));
        this.y = Math.max(0, Math.min(levelHeight - viewportHeight, this.y));

        // Camera Shake
        if (this.shakeTimer > 0) {
            this.shakeTimer -= dt;
            this.x += (Math.random() - 0.5) * this.shakeIntensity;
            this.y += (Math.random() - 0.5) * this.shakeIntensity;
        }
    }
}
