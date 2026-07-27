// Inventory & Crafting System for Voxel Kingdom
class InventoryManager {
    constructor() {
        this.hotbarSize = 9;
        this.inventorySize = 36;
        this.slots = new Array(this.inventorySize).fill(null);
        this.selectedHotbarIndex = 0;
        this.craftingGrid2x2 = new Array(4).fill(null);
        this.craftingGrid3x3 = new Array(9).fill(null);

        this.initStarterItems();
    }

    initStarterItems() {
        // Starter Loadout
        this.addItem({ id: "wooden_pickaxe", name: "Wooden Pickaxe", category: "Tool", type: "pickaxe", tier: 1, durability: 60, maxDurability: 60, icon: "⛏️", count: 1 });
        this.addItem({ id: "wooden_axe", name: "Wooden Axe", category: "Tool", type: "axe", tier: 1, durability: 60, maxDurability: 60, icon: "🪓", count: 1 });
        this.addItem({ id: "wooden_sword", name: "Wooden Sword", category: "Weapon", damage: 4, durability: 60, maxDurability: 60, icon: "🗡️", count: 1 });
        this.addItem({ id: "apple", name: "Apple", category: "Food", heal: 15, icon: "🍎", count: 8 });
        this.addItem({ id: "dirt", name: "Dirt Block", category: "Block", blockId: 2, icon: "🟫", count: 32 });
        this.addItem({ id: "wood", name: "Wood Log", category: "Block", blockId: 11, icon: "🪵", count: 16 });
        this.addItem({ id: "torch", name: "Torch", category: "Block", blockId: 23, icon: "🕯️", count: 12 });
    }

    addItem(item) {
        if (!item) return false;
        const maxStack = item.maxStack || 64;

        // Try stacking with existing slot
        for (let i = 0; i < this.inventorySize; i++) {
            if (this.slots[i] && this.slots[i].id === item.id && this.slots[i].count < maxStack) {
                let addable = Math.min(item.count, maxStack - this.slots[i].count);
                this.slots[i].count += addable;
                item.count -= addable;
                if (item.count <= 0) return true;
            }
        }

        // Place in empty slot
        for (let i = 0; i < this.inventorySize; i++) {
            if (!this.slots[i]) {
                this.slots[i] = { ...item };
                return true;
            }
        }

        return false; // Inventory full
    }

    getSelectedItem() {
        return this.slots[this.selectedHotbarIndex] || null;
    }

    useSelectedItem() {
        let item = this.getSelectedItem();
        if (!item) return;

        if (item.category === "Block" || item.category === "Food") {
            item.count--;
            if (item.count <= 0) {
                this.slots[this.selectedHotbarIndex] = null;
            }
        } else if (item.durability !== undefined) {
            item.durability--;
            if (item.durability <= 0) {
                this.slots[this.selectedHotbarIndex] = null;
            }
        }
    }

    // Crafting Recipes Definition
    static Recipes = [
        {
            inputs: ["wood"],
            output: { id: "planks", name: "Wood Planks", category: "Material", icon: "🧱", count: 4 }
        },
        {
            inputs: ["planks", "planks"],
            output: { id: "stick", name: "Stick", category: "Material", icon: "🥢", count: 4 }
        },
        {
            inputs: ["planks", "planks", "planks", "planks"],
            output: { id: "crafting_table", name: "Crafting Table", category: "Block", blockId: 14, icon: "🧰", count: 1 }
        },
        {
            inputs: ["coal", "stick"],
            output: { id: "torch", name: "Torch", category: "Block", blockId: 23, icon: "🕯️", count: 4 }
        },
        {
            inputs: ["planks", "planks", "planks", "stick", "stick"],
            output: { id: "wooden_pickaxe", name: "Wooden Pickaxe", category: "Tool", type: "pickaxe", tier: 1, durability: 60, maxDurability: 60, icon: "⛏️", count: 1 }
        },
        {
            inputs: ["cobblestone", "cobblestone", "cobblestone", "stick", "stick"],
            output: { id: "stone_pickaxe", name: "Stone Pickaxe", category: "Tool", type: "pickaxe", tier: 2, durability: 130, maxDurability: 130, icon: "⛏️", count: 1 }
        },
        {
            inputs: ["iron_ingot", "iron_ingot", "iron_ingot", "stick", "stick"],
            output: { id: "iron_pickaxe", name: "Iron Pickaxe", category: "Tool", type: "pickaxe", tier: 3, durability: 250, maxDurability: 250, icon: "⛏️", count: 1 }
        },
        {
            inputs: ["diamond", "diamond", "diamond", "stick", "stick"],
            output: { id: "diamond_pickaxe", name: "Diamond Pickaxe", category: "Tool", type: "pickaxe", tier: 4, durability: 1500, maxDurability: 1500, icon: "💎⛏️", count: 1 }
        }
    ];

    getCraftableRecipes() {
        // Collect current inventory inventory counts
        const counts = {};
        this.slots.forEach(slot => {
            if (slot) {
                counts[slot.id] = (counts[slot.id] || 0) + slot.count;
            }
        });

        return InventoryManager.Recipes.filter(recipe => {
            const req = {};
            recipe.inputs.forEach(id => req[id] = (req[id] || 0) + 1);
            return Object.keys(req).every(id => (counts[id] || 0) >= req[id]);
        });
    }

    craftRecipe(recipe) {
        // Check if player has items
        const req = {};
        recipe.inputs.forEach(id => req[id] = (req[id] || 0) + 1);

        const counts = {};
        this.slots.forEach(slot => {
            if (slot) counts[slot.id] = (counts[slot.id] || 0) + slot.count;
        });

        for (let id in req) {
            if ((counts[id] || 0) < req[id]) return false;
        }

        // Deduct items
        for (let id in req) {
            let needed = req[id];
            for (let i = 0; i < this.inventorySize; i++) {
                if (this.slots[i] && this.slots[i].id === id) {
                    let take = Math.min(needed, this.slots[i].count);
                    this.slots[i].count -= take;
                    needed -= take;
                    if (this.slots[i].count <= 0) this.slots[i] = null;
                    if (needed <= 0) break;
                }
            }
        }

        // Add crafted item
        this.addItem({ ...recipe.output });
        return true;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InventoryManager;
}
