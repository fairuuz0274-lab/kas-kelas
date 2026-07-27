// ChunkGenerator: Generates 16x16x256 procedural voxel chunks with Biomes, 3D Caves, and Ore Veins
class ChunkGenerator {
    constructor(seed = 12345) {
        this.noise = new PerlinNoise(seed);
        this.biomeNoise = new PerlinNoise(seed + 9999);
        this.caveNoise = new PerlinNoise(seed + 5555);
        this.oreNoise = new PerlinNoise(seed + 7777);
        this.chunkWidth = 16;
        this.chunkDepth = 16;
        this.chunkHeight = 128; // Optimized height for fast rendering
        this.waterLevel = 36;
    }

    getBiome(wx, wz) {
        let temp = this.biomeNoise.octaveNoise2D(wx * 0.005, wz * 0.005, 3, 0.5, 1);
        let humidity = this.biomeNoise.octaveNoise2D((wx + 500) * 0.005, (wz + 500) * 0.005, 3, 0.5, 1);

        if (temp > 0.35) {
            if (humidity < -0.1) return 'VOLCANO';
            if (humidity < 0.2) return 'DESERT';
            return 'SAVANNA';
        } else if (temp < -0.3) {
            if (humidity > 0.1) return 'SNOW';
            return 'TAIGA';
        } else {
            if (humidity > 0.3) return 'CHERRY_FOREST';
            if (humidity > 0.1) return 'SWAMP';
            if (humidity < -0.2) return 'MOUNTAIN';
            return 'FOREST';
        }
    }

    generateChunk(chunkX, chunkZ) {
        const voxels = new Uint8Array(this.chunkWidth * this.chunkHeight * this.chunkDepth);
        const getIndex = (x, y, z) => (y * this.chunkWidth * this.chunkDepth) + (z * this.chunkWidth) + x;

        const worldStartX = chunkX * this.chunkWidth;
        const worldStartZ = chunkZ * this.chunkDepth;

        for (let x = 0; x < this.chunkWidth; x++) {
            for (let z = 0; z < this.chunkDepth; z++) {
                const wx = worldStartX + x;
                const wz = worldStartZ + z;

                const biome = this.getBiome(wx, wz);

                // Base height noise
                let baseHeight = 40;
                let heightMult = 20;

                if (biome === 'MOUNTAIN') { baseHeight = 55; heightMult = 45; }
                else if (biome === 'DESERT') { baseHeight = 38; heightMult = 10; }
                else if (biome === 'SWAMP') { baseHeight = 34; heightMult = 6; }
                else if (biome === 'VOLCANO') { baseHeight = 50; heightMult = 35; }
                else if (biome === 'CHERRY_FOREST') { baseHeight = 42; heightMult = 18; }

                let n = this.noise.octaveNoise2D(wx * 0.015, wz * 0.015, 4, 0.5, 1);
                let surfaceY = Math.floor(baseHeight + n * heightMult);
                surfaceY = Math.max(10, Math.min(this.chunkHeight - 10, surfaceY));

                for (let y = 0; y < this.chunkHeight; y++) {
                    let block = BlockType.AIR;

                    if (y === 0) {
                        block = BlockType.STONE;
                    } else if (y < surfaceY - 5) {
                        // Underground Stone & Ores
                        block = BlockType.STONE;

                        // 3D Cave Noise
                        let cNoise = this.caveNoise.octaveNoise3D(wx * 0.04, y * 0.04, wz * 0.04, 3, 0.5, 1);
                        if (cNoise > 0.38) {
                            block = (y < 8) ? BlockType.LAVA : BlockType.AIR;
                        } else {
                            // Ore Generation
                            let oreVal = this.oreNoise.octaveNoise3D(wx * 0.08, y * 0.08, wz * 0.08, 2, 0.5, 1);
                            if (oreVal > 0.48) {
                                if (y < 18 && oreVal > 0.6) block = BlockType.DIAMOND_ORE;
                                else if (y < 30 && oreVal > 0.55) block = BlockType.GOLD_ORE;
                                else if (y < 45 && oreVal > 0.52) block = BlockType.IRON_ORE;
                                else if (y < 50) block = BlockType.COPPER_ORE;
                                else block = BlockType.COAL_ORE;
                            }
                        }
                    } else if (y < surfaceY) {
                        // Sub-surface layer
                        if (biome === 'DESERT') block = BlockType.SAND;
                        else if (biome === 'VOLCANO') block = BlockType.BASALT;
                        else if (biome === 'SWAMP') block = BlockType.CLAY;
                        else block = BlockType.DIRT;
                    } else if (y === surfaceY) {
                        // Top surface
                        if (biome === 'DESERT') block = BlockType.SAND;
                        else if (biome === 'SNOW' || biome === 'TAIGA') block = BlockType.SNOW;
                        else if (biome === 'VOLCANO') block = BlockType.BASALT;
                        else if (biome === 'CHERRY_FOREST') block = BlockType.GRASS;
                        else block = BlockType.GRASS;
                    } else if (y <= this.waterLevel) {
                        // Water fill
                        if (biome === 'SNOW') block = BlockType.ICE;
                        else block = BlockType.WATER;
                    }

                    voxels[getIndex(x, y, z)] = block;
                }

                // Tree Generation
                if (surfaceY > this.waterLevel && surfaceY < this.chunkHeight - 12) {
                    let treeChance = 0.02;
                    if (biome === 'FOREST') treeChance = 0.04;
                    if (biome === 'CHERRY_FOREST') treeChance = 0.05;

                    let treeNoise = this.noise.noise2D(wx * 0.8, wz * 0.8);
                    if (treeNoise > 1.0 - treeChance && x > 2 && x < 13 && z > 2 && z < 13) {
                        const isCherry = (biome === 'CHERRY_FOREST');
                        const trunkBlock = isCherry ? BlockType.CHERRY_WOOD : BlockType.WOOD;
                        const leafBlock = isCherry ? BlockType.CHERRY_LEAVES : BlockType.LEAVES;
                        const trunkHeight = 4 + Math.floor(Math.abs(treeNoise * 10) % 3);

                        // Build Trunk
                        for (let ty = 1; ty <= trunkHeight; ty++) {
                            voxels[getIndex(x, surfaceY + ty, z)] = trunkBlock;
                        }

                        // Build Leaves canopy
                        for (let lx = -2; lx <= 2; lx++) {
                            for (let lz = -2; lz <= 2; lz++) {
                                for (let ly = trunkHeight - 1; ly <= trunkHeight + 2; ly++) {
                                    if (Math.abs(lx) === 2 && Math.abs(lz) === 2 && ly > trunkHeight) continue;
                                    let targetIdx = getIndex(x + lx, surfaceY + ly, z + lz);
                                    if (voxels[targetIdx] === BlockType.AIR) {
                                        voxels[targetIdx] = leafBlock;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        return voxels;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChunkGenerator;
}
