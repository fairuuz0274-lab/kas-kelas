// WorldManager: Manages Three.js Scene, Chunk Mesh Generation, Occlusion Face Removal, Block Raycasting & Physics
class WorldManager {
    constructor(scene, THREE) {
        this.scene = scene;
        this.THREE = THREE;
        this.generator = new ChunkGenerator(12345);
        this.chunks = new Map(); // key 'x,z' -> { voxels, mesh }
        this.modifiedVoxels = new Map(); // key 'x,y,z' -> blockId

        this.renderDistance = 4; // 4 Chunks radius
        this.chunkWidth = 16;
        this.chunkHeight = 128;
        this.chunkDepth = 16;

        this.createMaterials();
    }

    createMaterials() {
        const THREE = this.THREE;
        this.materials = {};

        for (let id in Blocks) {
            const b = Blocks[id];
            if (b.id === 0) continue;

            const matConfig = {
                color: b.topColor || 0xffffff,
                roughness: 0.8,
                metalness: 0.1
            };

            if (b.transparent) {
                matConfig.transparent = true;
                matConfig.opacity = b.opacity || 0.8;
            }

            if (b.emissive) {
                matConfig.emissive = b.emissive;
                matConfig.emissiveIntensity = 0.8;
            }

            this.materials[id] = new THREE.MeshStandardMaterial(matConfig);
        }
    }

    getChunkKey(cx, cz) {
        return `${cx},${cz}`;
    }

    getBlock(wx, wy, wz) {
        if (wy < 0 || wy >= this.chunkHeight) return BlockType.AIR;

        const globalKey = `${wx},${wy},${wz}`;
        if (this.modifiedVoxels.has(globalKey)) {
            return this.modifiedVoxels.get(globalKey);
        }

        const cx = Math.floor(wx / this.chunkWidth);
        const cz = Math.floor(wz / this.chunkDepth);
        const key = this.getChunkKey(cx, cz);

        const chunk = this.chunks.get(key);
        if (!chunk) return BlockType.AIR;

        const lx = (wx % this.chunkWidth + this.chunkWidth) % this.chunkWidth;
        const lz = (wz % this.chunkDepth + this.chunkDepth) % this.chunkDepth;
        const idx = (wy * this.chunkWidth * this.chunkDepth) + (lz * this.chunkWidth) + lx;

        return chunk.voxels[idx];
    }

    setBlock(wx, wy, wz, blockId) {
        if (wy < 0 || wy >= this.chunkHeight) return;

        const globalKey = `${wx},${wy},${wz}`;
        this.modifiedVoxels.set(globalKey, blockId);

        const cx = Math.floor(wx / this.chunkWidth);
        const cz = Math.floor(wz / this.chunkDepth);

        // Rebuild affected chunk mesh & neighboring chunks if on border
        this.rebuildChunkMesh(cx, cz);

        const lx = (wx % this.chunkWidth + this.chunkWidth) % this.chunkWidth;
        const lz = (wz % this.chunkDepth + this.chunkDepth) % this.chunkDepth;

        if (lx === 0) this.rebuildChunkMesh(cx - 1, cz);
        if (lx === 15) this.rebuildChunkMesh(cx + 1, cz);
        if (lz === 0) this.rebuildChunkMesh(cx, cz - 1);
        if (lz === 15) this.rebuildChunkMesh(cx, cz + 1);
    }

    updateChunks(playerWx, playerWz) {
        const playerCx = Math.floor(playerWx / this.chunkWidth);
        const playerCz = Math.floor(playerWz / this.chunkDepth);

        const activeKeys = new Set();

        for (let x = -this.renderDistance; x <= this.renderDistance; x++) {
            for (let z = -this.renderDistance; z <= this.renderDistance; z++) {
                const cx = playerCx + x;
                const cz = playerCz + z;
                const key = this.getChunkKey(cx, cz);
                activeKeys.add(key);

                if (!this.chunks.has(key)) {
                    const voxels = this.generator.generateChunk(cx, cz);
                    const chunkData = { voxels, mesh: null, cx, cz };
                    this.chunks.set(key, chunkData);
                    this.buildChunkMesh(chunkData);
                }
            }
        }

        // Unload far chunks
        for (let [key, chunk] of this.chunks.entries()) {
            if (!activeKeys.has(key)) {
                if (chunk.mesh) {
                    this.scene.remove(chunk.mesh);
                    chunk.mesh.geometry.dispose();
                }
                this.chunks.delete(key);
            }
        }
    }

    buildChunkMesh(chunk) {
        const THREE = this.THREE;
        if (chunk.mesh) {
            this.scene.remove(chunk.mesh);
            chunk.mesh.geometry.dispose();
        }

        const positions = [];
        const normals = [];
        const colors = [];
        const indices = [];
        let indexOffset = 0;

        const startX = chunk.cx * this.chunkWidth;
        const startZ = chunk.cz * this.chunkDepth;

        const faces = [
            { dir: [0, 1, 0], norm: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] }, // Top
            { dir: [0, -1, 0], norm: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] }, // Bottom
            { dir: [0, 0, 1], norm: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, // Front
            { dir: [0, 0, -1], norm: [0, 0, -1], corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }, // Back
            { dir: [1, 0, 0], norm: [1, 0, 0], corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] }, // Right
            { dir: [-1, 0, 0], norm: [-1, 0, 0], corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] }  // Left
        ];

        for (let x = 0; x < this.chunkWidth; x++) {
            for (let y = 0; y < this.chunkHeight; y++) {
                for (let z = 0; z < this.chunkDepth; z++) {
                    const wx = startX + x;
                    const wz = startZ + z;
                    const blockId = this.getBlock(wx, y, wz);

                    if (blockId === BlockType.AIR) continue;
                    const blockDef = Blocks[blockId];

                    // Check 6 faces for occlusion
                    for (let f of faces) {
                        const nx = wx + f.dir[0];
                        const ny = y + f.dir[1];
                        const nz = wz + f.dir[2];

                        const neighborId = this.getBlock(nx, ny, nz);
                        const neighborDef = Blocks[neighborId];

                        // Draw face if neighbor is air or transparent
                        if (neighborId === BlockType.AIR || (neighborDef && neighborDef.transparent && !blockDef.transparent)) {
                            const colorHex = (f.dir[1] === 1) ? blockDef.topColor : (f.dir[1] === -1 ? blockDef.bottomColor : blockDef.sideColor);
                            const c = new THREE.Color(colorHex || 0xffffff);

                            for (let corner of f.corners) {
                                positions.push(wx + corner[0], y + corner[1], wz + corner[2]);
                                normals.push(f.norm[0], f.norm[1], f.norm[2]);
                                colors.push(c.r, c.g, c.b);
                            }

                            indices.push(
                                indexOffset, indexOffset + 1, indexOffset + 2,
                                indexOffset, indexOffset + 2, indexOffset + 3
                            );
                            indexOffset += 4;
                        }
                    }
                }
            }
        }

        if (positions.length === 0) return;

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geometry.setIndex(indices);

        const material = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.8,
            metalness: 0.1
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.receiveShadow = true;
        mesh.castShadow = true;

        this.scene.add(mesh);
        chunk.mesh = mesh;
    }

    rebuildChunkMesh(cx, cz) {
        const key = this.getChunkKey(cx, cz);
        const chunk = this.chunks.get(key);
        if (chunk) {
            this.buildChunkMesh(chunk);
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = WorldManager;
}
