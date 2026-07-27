// Block Registry & Definitions for Voxel Kingdom
const BlockType = {
    AIR: 0,
    GRASS: 1,
    DIRT: 2,
    STONE: 3,
    SAND: 4,
    GRAVEL: 5,
    CLAY: 6,
    SNOW: 7,
    ICE: 8,
    WATER: 9,
    LAVA: 10,
    WOOD: 11,
    LEAVES: 12,
    GLASS: 13,
    BRICK: 14,
    IRON_ORE: 15,
    GOLD_ORE: 16,
    DIAMOND_ORE: 17,
    COAL_ORE: 18,
    COPPER_ORE: 19,
    CHERRY_WOOD: 20,
    CHERRY_LEAVES: 21,
    BASALT: 22,
    GLOWSTONE: 23
};

const Blocks = {
    [BlockType.AIR]: {
        id: 0, name: "Air", transparent: true, solid: false, hardness: 0, color: "#00000000"
    },
    [BlockType.GRASS]: {
        id: 1, name: "Grass Block", transparent: false, solid: true, hardness: 0.6,
        sound: "grass", drop: "dirt", tool: "shovel",
        topColor: 0x47a036, sideColor: 0x765337, bottomColor: 0x614126
    },
    [BlockType.DIRT]: {
        id: 2, name: "Dirt", transparent: false, solid: true, hardness: 0.5,
        sound: "gravel", drop: "dirt", tool: "shovel",
        topColor: 0x614126, sideColor: 0x614126, bottomColor: 0x614126
    },
    [BlockType.STONE]: {
        id: 3, name: "Stone", transparent: false, solid: true, hardness: 1.5,
        sound: "stone", drop: "cobblestone", tool: "pickaxe",
        topColor: 0x7a7a7a, sideColor: 0x7a7a7a, bottomColor: 0x7a7a7a
    },
    [BlockType.SAND]: {
        id: 4, name: "Sand", transparent: false, solid: true, hardness: 0.5,
        sound: "sand", drop: "sand", tool: "shovel",
        topColor: 0xdbca8a, sideColor: 0xdbca8a, bottomColor: 0xdbca8a
    },
    [BlockType.GRAVEL]: {
        id: 5, name: "Gravel", transparent: false, solid: true, hardness: 0.6,
        sound: "gravel", drop: "gravel", tool: "shovel",
        topColor: 0x736c69, sideColor: 0x736c69, bottomColor: 0x736c69
    },
    [BlockType.CLAY]: {
        id: 6, name: "Clay", transparent: false, solid: true, hardness: 0.6,
        sound: "gravel", drop: "clay_ball", tool: "shovel",
        topColor: 0x939ba6, sideColor: 0x939ba6, bottomColor: 0x939ba6
    },
    [BlockType.SNOW]: {
        id: 7, name: "Snow Block", transparent: false, solid: true, hardness: 0.3,
        sound: "snow", drop: "snowball", tool: "shovel",
        topColor: 0xf0f5fb, sideColor: 0xebf2fa, bottomColor: 0xebf2fa
    },
    [BlockType.ICE]: {
        id: 8, name: "Ice", transparent: true, solid: true, hardness: 0.5,
        sound: "glass", drop: "ice", tool: "pickaxe",
        topColor: 0x86c5da, sideColor: 0x86c5da, bottomColor: 0x86c5da, opacity: 0.8
    },
    [BlockType.WATER]: {
        id: 9, name: "Water", transparent: true, solid: false, hardness: 100,
        sound: "water", drop: null, liquid: true,
        topColor: 0x2477ba, sideColor: 0x2477ba, bottomColor: 0x2477ba, opacity: 0.6
    },
    [BlockType.LAVA]: {
        id: 10, name: "Lava", transparent: false, solid: false, hardness: 100,
        sound: "fire", drop: null, liquid: true, light: 15,
        topColor: 0xe84a1c, sideColor: 0xe84a1c, bottomColor: 0xe84a1c, emissive: 0xff4500
    },
    [BlockType.WOOD]: {
        id: 11, name: "Oak Wood Log", transparent: false, solid: true, hardness: 2.0,
        sound: "wood", drop: "wood", tool: "axe",
        topColor: 0x9c794b, sideColor: 0x61482b, bottomColor: 0x9c794b
    },
    [BlockType.LEAVES]: {
        id: 12, name: "Leaves", transparent: true, solid: true, hardness: 0.2,
        sound: "grass", drop: "sapling", tool: "shears",
        topColor: 0x2e8b57, sideColor: 0x2e8b57, bottomColor: 0x2e8b57, opacity: 0.95
    },
    [BlockType.GLASS]: {
        id: 13, name: "Glass", transparent: true, solid: true, hardness: 0.3,
        sound: "glass", drop: null, tool: "pickaxe",
        topColor: 0xd6f4f8, sideColor: 0xd6f4f8, bottomColor: 0xd6f4f8, opacity: 0.35
    },
    [BlockType.BRICK]: {
        id: 14, name: "Brick Block", transparent: false, solid: true, hardness: 2.0,
        sound: "stone", drop: "brick", tool: "pickaxe",
        topColor: 0xa84332, sideColor: 0xa84332, bottomColor: 0xa84332
    },
    [BlockType.IRON_ORE]: {
        id: 15, name: "Iron Ore", transparent: false, solid: true, hardness: 3.0,
        sound: "stone", drop: "raw_iron", tool: "pickaxe", toolTier: 2,
        topColor: 0x8a7f76, sideColor: 0xc49b7e, bottomColor: 0x8a7f76
    },
    [BlockType.GOLD_ORE]: {
        id: 16, name: "Gold Ore", transparent: false, solid: true, hardness: 3.0,
        sound: "stone", drop: "raw_gold", tool: "pickaxe", toolTier: 2,
        topColor: 0x8a8776, sideColor: 0xe6b800, bottomColor: 0x8a8776
    },
    [BlockType.DIAMOND_ORE]: {
        id: 17, name: "Diamond Ore", transparent: false, solid: true, hardness: 4.0,
        sound: "stone", drop: "diamond", tool: "pickaxe", toolTier: 3,
        topColor: 0x6e8487, sideColor: 0x17c3c5, bottomColor: 0x6e8487
    },
    [BlockType.COAL_ORE]: {
        id: 18, name: "Coal Ore", transparent: false, solid: true, hardness: 2.2,
        sound: "stone", drop: "coal", tool: "pickaxe", toolTier: 1,
        topColor: 0x545454, sideColor: 0x242424, bottomColor: 0x545454
    },
    [BlockType.COPPER_ORE]: {
        id: 19, name: "Copper Ore", transparent: false, solid: true, hardness: 2.5,
        sound: "stone", drop: "raw_copper", tool: "pickaxe", toolTier: 1,
        topColor: 0x768782, sideColor: 0xc87042, bottomColor: 0x768782
    },
    [BlockType.CHERRY_WOOD]: {
        id: 20, name: "Cherry Wood", transparent: false, solid: true, hardness: 2.0,
        sound: "wood", drop: "cherry_wood", tool: "axe",
        topColor: 0xb57c6a, sideColor: 0x6b443c, bottomColor: 0xb57c6a
    },
    [BlockType.CHERRY_LEAVES]: {
        id: 21, name: "Cherry Leaves", transparent: true, solid: true, hardness: 0.2,
        sound: "grass", drop: "cherry_sapling", tool: "shears",
        topColor: 0xffa0be, sideColor: 0xffa0be, bottomColor: 0xffa0be, opacity: 0.95
    },
    [BlockType.BASALT]: {
        id: 22, name: "Volcanic Basalt", transparent: false, solid: true, hardness: 4.5,
        sound: "stone", drop: "basalt", tool: "pickaxe", toolTier: 2,
        topColor: 0x3b3a3d, sideColor: 0x2b2a2d, bottomColor: 0x3b3a3d
    },
    [BlockType.GLOWSTONE]: {
        id: 23, name: "Glowstone", transparent: false, solid: true, hardness: 0.8,
        sound: "glass", drop: "glowstone_dust", tool: "pickaxe", light: 15,
        topColor: 0xf5d46e, sideColor: 0xf5d46e, bottomColor: 0xf5d46e, emissive: 0xffb700
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BlockType, Blocks };
}
