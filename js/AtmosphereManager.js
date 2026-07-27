// AtmosphereManager: Handles 20-minute Day/Night Cycle, Sun/Moon, Skybox colors, Weather (Rain, Snow, Sandstorm)
class AtmosphereManager {
    constructor(scene, THREE) {
        this.scene = scene;
        this.THREE = THREE;
        this.dayCycleDuration = 1200; // 20 minutes (1200 seconds)
        this.timeOfDay = 300; // Start at morning (300s)

        this.currentWeather = 'CLEAR'; // CLEAR, RAIN, SNOW, SANDSTORM
        this.weatherTimer = 0;

        this.initLightsAndSky();
    }

    initLightsAndSky() {
        const THREE = this.THREE;
        
        // Ambient Light
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.ambientLight);

        // Directional Sun Light
        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
        this.sunLight.position.set(50, 100, 50);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 1024;
        this.sunLight.shadow.mapSize.height = 1024;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 300;
        this.scene.add(this.sunLight);

        // Sun Visual Sphere
        const sunGeo = new THREE.SphereGeometry(6, 16, 16);
        const sunMat = new THREE.MeshBasicMaterial({ color: 0xffea78 });
        this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
        this.scene.add(this.sunMesh);

        // Moon Visual Sphere
        const moonGeo = new THREE.SphereGeometry(4, 16, 16);
        const moonMat = new THREE.MeshBasicMaterial({ color: 0xe0e6ed });
        this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
        this.scene.add(this.moonMesh);

        // Dynamic Fog
        this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.008);
    }

    setWeather(weatherType) {
        this.currentWeather = weatherType;
    }

    update(dt) {
        this.timeOfDay = (this.timeOfDay + dt) % this.dayCycleDuration;
        const progress = this.timeOfDay / this.dayCycleDuration; // 0.0 to 1.0
        const angle = progress * Math.PI * 2;

        // Position Sun & Moon
        const radius = 250;
        const sunX = Math.cos(angle) * radius;
        const sunY = Math.sin(angle) * radius;
        
        this.sunLight.position.set(sunX, sunY, 50);
        this.sunMesh.position.set(sunX, sunY, 50);
        this.moonMesh.position.set(-sunX, -sunY, -50);

        // Day/Night transitions
        const isDay = sunY > 0;
        const dayIntensity = Math.max(0, Math.min(1, sunY / 50));
        
        this.sunLight.intensity = Math.max(0.1, dayIntensity * 1.2);
        this.ambientLight.intensity = 0.2 + dayIntensity * 0.5;

        // Sky & Fog Color lerp
        const THREE = this.THREE;
        let skyColor = new THREE.Color(0x87ceeb); // Day blue
        let nightColor = new THREE.Color(0x0a0e1a); // Deep night blue
        let sunsetColor = new THREE.Color(0xff7744); // Sunset orange

        let currentSkyColor = new THREE.Color();

        if (sunY > 15) {
            currentSkyColor.copy(skyColor);
        } else if (sunY > -15) {
            let t = (sunY + 15) / 30;
            currentSkyColor.lerpColors(sunsetColor, skyColor, t);
        } else {
            currentSkyColor.copy(nightColor);
        }

        // Weather impact on fog
        if (this.currentWeather === 'RAIN') {
            currentSkyColor.lerp(new THREE.Color(0x4a5568), 0.6);
            this.scene.fog.density = 0.015;
        } else if (this.currentWeather === 'SNOW') {
            currentSkyColor.lerp(new THREE.Color(0xdce6f2), 0.7);
            this.scene.fog.density = 0.02;
        } else if (this.currentWeather === 'SANDSTORM') {
            currentSkyColor.lerp(new THREE.Color(0xc29b62), 0.8);
            this.scene.fog.density = 0.035;
        } else {
            this.scene.fog.density = 0.008;
        }

        this.scene.background = currentSkyColor;
        this.scene.fog.color = currentSkyColor;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AtmosphereManager;
}
