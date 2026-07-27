using System;
using System.Collections.Generic;
using UnityEngine;

namespace VoxelKingdom.Core
{
    public enum BlockType : byte
    {
        Air = 0,
        Grass = 1,
        Dirt = 2,
        Stone = 3,
        Sand = 4,
        Gravel = 5,
        Clay = 6,
        Snow = 7,
        Ice = 8,
        Water = 9,
        Lava = 10,
        Wood = 11,
        Leaves = 12,
        Glass = 13,
        Brick = 14,
        IronOre = 15,
        GoldOre = 16,
        DiamondOre = 17,
        CoalOre = 18,
        CopperOre = 19
    }

    [Serializable]
    public struct BlockData
    {
        public BlockType id;
        public string name;
        public float hardness;
        public bool isTransparent;
        public bool isSolid;
        public Color color;
        public int toolTier;
    }

    public static class BlockRegistry
    {
        private static readonly Dictionary<BlockType, BlockData> blocks = new Dictionary<BlockType, BlockData>();

        static BlockRegistry()
        {
            Register(new BlockData { id = BlockType.Air, name = "Air", hardness = 0f, isTransparent = true, isSolid = false });
            Register(new BlockData { id = BlockType.Grass, name = "Grass Block", hardness = 0.6f, isTransparent = false, isSolid = true, color = new Color(0.28f, 0.63f, 0.21f) });
            Register(new BlockData { id = BlockType.Dirt, name = "Dirt", hardness = 0.5f, isTransparent = false, isSolid = true, color = new Color(0.38f, 0.25f, 0.15f) });
            Register(new BlockData { id = BlockType.Stone, name = "Stone", hardness = 1.5f, isTransparent = false, isSolid = true, color = new Color(0.48f, 0.48f, 0.48f), toolTier = 1 });
            Register(new BlockData { id = BlockType.Sand, name = "Sand", hardness = 0.5f, isTransparent = false, isSolid = true, color = new Color(0.86f, 0.79f, 0.54f) });
            Register(new BlockData { id = BlockType.Wood, name = "Wood Log", hardness = 2.0f, isTransparent = false, isSolid = true, color = new Color(0.38f, 0.28f, 0.17f) });
            Register(new BlockData { id = BlockType.IronOre, name = "Iron Ore", hardness = 3.0f, isTransparent = false, isSolid = true, color = new Color(0.54f, 0.50f, 0.46f), toolTier = 2 });
            Register(new BlockData { id = BlockType.DiamondOre, name = "Diamond Ore", hardness = 4.0f, isTransparent = false, isSolid = true, color = new Color(0.09f, 0.76f, 0.77f), toolTier = 3 });
        }

        private static void Register(BlockData block)
        {
            blocks[block.id] = block;
        }

        public static BlockData Get(BlockType type)
        {
            return blocks.TryGetValue(type, out var data) ? data : blocks[BlockType.Air];
        }
    }
}
