// Perlin & Simplex Noise implementation for Voxel Kingdom Procedural Terrain
class PerlinNoise {
    constructor(seed = 0) {
        this.p = new Uint8Array(256);
        this.perm = new Uint8Array(512);
        this.permMod12 = new Uint8Array(512);
        this.seed(seed);
    }

    seed(seed) {
        let random = function(s) {
            let mask = 0xffffffff;
            let m_w = (123456789 + s) & mask;
            let m_z = (987654321 - s) & mask;
            return function() {
                m_z = (36969 * (m_z & 65535) + (m_z >> 16)) & mask;
                m_w = (18000 * (m_w & 65535) + (m_w >> 16)) & mask;
                let u = ((m_z << 16) + m_w) & mask;
                return (u + 1) * 2.3283064365386963e-10; // 0x100000000
            };
        };
        let rand = random(seed);
        for (let i = 0; i < 256; i++) {
            this.p[i] = Math.floor(rand() * 256);
        }
        for (let i = 0; i < 512; i++) {
            this.perm[i] = this.p[i & 255];
            this.permMod12[i] = (this.perm[i] % 12);
        }
    }

    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    lerp(t, a, b) {
        return a + t * (b - a);
    }

    grad(hash, x, y, z) {
        let h = hash & 15;
        let u = h < 8 ? x : y;
        let v = h < 4 ? y : h === 12 || h === 14 ? x : z;
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    noise2D(x, y) {
        return this.noise3D(x, y, 0);
    }

    noise3D(x, y, z) {
        let X = Math.floor(x) & 255;
        let Y = Math.floor(y) & 255;
        let Z = Math.floor(z) & 255;

        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);

        let u = this.fade(x);
        let v = this.fade(y);
        let w = this.fade(z);

        let A = this.perm[X] + Y, AA = this.perm[A] + Z, AB = this.perm[A + 1] + Z;
        let B = this.perm[X + 1] + Y, BA = this.perm[B] + Z, BB = this.perm[B + 1] + Z;

        return this.lerp(w,
            this.lerp(v,
                this.lerp(u, this.grad(this.perm[AA], x, y, z), this.grad(this.perm[BA], x - 1, y, z)),
                this.lerp(u, this.grad(this.perm[AB], x, y - 1, z), this.grad(this.perm[BB], x - 1, y - 1, z))
            ),
            this.lerp(v,
                this.lerp(u, this.grad(this.perm[AA + 1], x, y, z - 1), this.grad(this.perm[BA + 1], x - 1, y, z - 1)),
                this.lerp(u, this.grad(this.perm[AB + 1], x, y - 1, z - 1), this.grad(this.perm[BB + 1], x - 1, y - 1, z - 1))
            )
        );
    }

    octaveNoise2D(x, y, octaves, persistence, frequency) {
        let total = 0;
        let maxVal = 0;
        let freq = frequency;
        let amp = 1;
        for (let i = 0; i < octaves; i++) {
            total += this.noise2D(x * freq, y * freq) * amp;
            maxVal += amp;
            amp *= persistence;
            freq *= 2;
        }
        return total / maxVal;
    }

    octaveNoise3D(x, y, z, octaves, persistence, frequency) {
        let total = 0;
        let maxVal = 0;
        let freq = frequency;
        let amp = 1;
        for (let i = 0; i < octaves; i++) {
            total += this.noise3D(x * freq, y * freq, z * freq) * amp;
            maxVal += amp;
            amp *= persistence;
            freq *= 2;
        }
        return total / maxVal;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerlinNoise;
}
