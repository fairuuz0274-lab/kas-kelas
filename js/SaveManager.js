// SaveManager: World JSON Serialization & LocalStorage Auto/Manual Save System
class SaveManager {
    constructor() {
        this.saveKey = 'VoxelKingdom_SaveData_v1';
    }

    saveWorld(worldSeed, playerPos, playerRotation, playerStats, inventorySlots, modifiedVoxels) {
        const saveData = {
            version: '1.0',
            timestamp: Date.now(),
            seed: worldSeed,
            player: {
                position: { x: playerPos.x, y: playerPos.y, z: playerPos.z },
                rotation: { x: playerRotation.x, y: playerRotation.y },
                mode: playerStats.mode,
                health: playerStats.health,
                food: playerStats.food,
                stamina: playerStats.stamina,
                exp: playerStats.exp,
                level: playerStats.level,
                skills: playerStats.skills
            },
            inventory: inventorySlots,
            modifiedVoxels: Array.from(modifiedVoxels.entries()) // Map [key, blockId] -> Array
        };

        try {
            localStorage.setItem(this.saveKey, JSON.stringify(saveData));
            console.log("Voxel Kingdom: World Saved Successfully!");
            return true;
        } catch (e) {
            console.error("SaveManager Error:", e);
            return false;
        }
    }

    loadWorld() {
        try {
            const raw = localStorage.getItem(this.saveKey);
            if (!raw) return null;
            const data = JSON.parse(raw);
            data.modifiedVoxelsMap = new Map(data.modifiedVoxels || []);
            return data;
        } catch (e) {
            console.error("SaveManager Load Error:", e);
            return null;
        }
    }

    clearSave() {
        localStorage.removeItem(this.saveKey);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = SaveManager;
}
