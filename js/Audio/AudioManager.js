/**
 * AudioManager.js
 * Comprehensive Web Audio API Synthesizer with independent volume controls
 * (Master, BGM, SFX, UI) and procedural sound generation for Arlo's Adventure.
 */
class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterVolume = 0.8;
        this.bgmVolume = 0.6;
        this.sfxVolume = 0.8;
        this.uiVolume = 0.7;

        this.bgmInterval = null;
        this.currentBGMTrack = null;
        this.isBGMPlaying = false;
    }

    init() {
        if (!this.ctx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContextClass();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolumes(master, bgm, sfx, ui) {
        this.masterVolume = master;
        this.bgmVolume = bgm;
        this.sfxVolume = sfx;
        this.uiVolume = ui;
    }

    getEffectiveSFXVolume() { return this.masterVolume * this.sfxVolume; }
    getEffectiveBGMVolume() { return this.masterVolume * this.bgmVolume; }
    getEffectiveUIVolume() { return this.masterVolume * this.uiVolume; }

    // --- UI SOUND EFFECTS ---
    playUIClick() {
        if (this.getEffectiveUIVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

        gain.gain.setValueAtTime(0.15 * this.getEffectiveUIVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    // --- GAMEPLAY SFX ---
    playFootstep() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.04);

        gain.gain.setValueAtTime(0.08 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
    }

    playJump() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(650, now + 0.14);

        gain.gain.setValueAtTime(0.2 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
    }

    playDoubleJump() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.16);

        gain.gain.setValueAtTime(0.22 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
    }

    playLand() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

        gain.gain.setValueAtTime(0.12 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playAttack() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);

        gain.gain.setValueAtTime(0.25 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playCoin() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

        gain.gain.setValueAtTime(0.2 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playGem() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.04);
            gain.gain.setValueAtTime(0.18 * this.getEffectiveSFXVolume(), now + i * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (i + 1) * 0.04 + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + i * 0.04);
            osc.stop(now + (i + 1) * 0.04 + 0.1);
        });
    }

    playPowerup() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const freqs = [300, 400, 500, 600, 800, 1000];
        freqs.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.05);
            gain.gain.setValueAtTime(0.2 * this.getEffectiveSFXVolume(), now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx + 1) * 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.05);
            osc.stop(now + (idx + 1) * 0.05);
        });
    }

    playChestOpen() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.3);
        gain.gain.setValueAtTime(0.2 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    playCheckpoint() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const freqs = [440, 554.37, 659.25, 880];
        freqs.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + idx * 0.08);
            gain.gain.setValueAtTime(0.22 * this.getEffectiveSFXVolume(), now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx + 1) * 0.08 + 0.1);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.08);
            osc.stop(now + (idx + 1) * 0.08 + 0.1);
        });
    }

    playEnemyHit() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
        gain.gain.setValueAtTime(0.25 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playExplosion() {
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(20, now + 0.35);
        gain.gain.setValueAtTime(0.35 * this.getEffectiveSFXVolume(), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    playVictory() {
        this.stopBGM();
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const notes = [
            { f: 523.25, d: 0.15 }, { f: 659.25, d: 0.15 }, { f: 783.99, d: 0.15 },
            { f: 1046.50, d: 0.35 }, { f: 880.00, d: 0.15 }, { f: 1046.50, d: 0.5 }
        ];
        let now = this.ctx.currentTime;
        notes.forEach(n => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(n.f, now);
            gain.gain.setValueAtTime(0.25 * this.getEffectiveSFXVolume(), now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + n.d);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + n.d);
            now += n.d + 0.04;
        });
    }

    playGameOver() {
        this.stopBGM();
        if (this.getEffectiveSFXVolume() <= 0) return;
        this.init();
        const notes = [380, 340, 300, 260, 220, 180];
        let now = this.ctx.currentTime;
        notes.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, now + i * 0.12);
            gain.gain.setValueAtTime(0.2 * this.getEffectiveSFXVolume(), now + i * 0.12);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (i + 1) * 0.12);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + i * 0.12);
            osc.stop(now + (i + 1) * 0.12);
        });
    }

    // --- PROCEDURAL BACKGROUND MUSIC (BGM) ---
    startBGM(theme = 'meadow') {
        this.stopBGM();
        if (this.getEffectiveBGMVolume() <= 0) return;
        this.init();
        this.isBGMPlaying = true;
        this.currentBGMTrack = theme;

        let notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63];
        let bpm = 120;
        let waveType = 'sine';

        if (theme === 'menu') {
            notes = [329.63, 392.00, 440.00, 523.25, 440.00, 392.00];
            bpm = 100;
        } else if (theme === 'boss') {
            notes = [130.81, 146.83, 164.81, 174.61, 164.81, 146.83];
            bpm = 150;
            waveType = 'sawtooth';
        } else if (theme === 'volcano') {
            notes = [164.81, 196.00, 220.00, 246.94, 220.00, 196.00];
            bpm = 135;
            waveType = 'triangle';
        } else if (theme === 'ice') {
            notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 659.25];
            bpm = 110;
        }

        let idx = 0;
        const intervalMs = (60 / bpm) * 1000 * 0.5;

        this.bgmInterval = setInterval(() => {
            if (!this.isBGMPlaying || this.getEffectiveBGMVolume() <= 0) return;
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = waveType;
            osc.frequency.setValueAtTime(notes[idx], now);

            gain.gain.setValueAtTime(0.05 * this.getEffectiveBGMVolume(), now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (intervalMs / 1000) * 0.9);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + (intervalMs / 1000) * 0.9);

            idx = (idx + 1) % notes.length;
        }, intervalMs);
    }

    stopBGM() {
        this.isBGMPlaying = false;
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }
}
