using System.Collections.Generic;
using UnityEngine;

namespace VoxelKingdom.Core
{
    public class Chunk : MonoBehaviour
    {
        public const int Width = 16;
        public const int Height = 256;
        public const int Depth = 16;

        public Vector2Int ChunkPos { get; private set; }
        private BlockType[,,] voxels = new BlockType[Width, Height, Depth];

        private MeshFilter meshFilter;
        private MeshRenderer meshRenderer;
        private MeshCollider meshCollider;

        public void Init(Vector2Int pos)
        {
            ChunkPos = pos;
            meshFilter = gameObject.AddComponent<MeshFilter>();
            meshRenderer = gameObject.AddComponent<MeshRenderer>();
            meshCollider = gameObject.AddComponent<MeshCollider>();
        }

        public void SetBlock(int x, int y, int z, BlockType type)
        {
            if (x >= 0 && x < Width && y >= 0 && y < Height && z >= 0 && z < Depth)
            {
                voxels[x, y, z] = type;
            }
        }

        public BlockType GetBlock(int x, int y, int z)
        {
            if (x >= 0 && x < Width && y >= 0 && y < Height && z >= 0 && z < Depth)
            {
                return voxels[x, y, z];
            }
            return BlockType.Air;
        }

        public void RebuildMesh()
        {
            List<Vector3> vertices = new List<Vector3>();
            List<int> triangles = new List<int>();
            List<Color> colors = new List<Color>();

            for (int x = 0; x < Width; x++)
            {
                for (int y = 0; y < Height; y++)
                {
                    for (int z = 0; z < Depth; z++)
                    {
                        BlockType type = voxels[x, y, z];
                        if (type == BlockType.Air) continue;

                        BlockData data = BlockRegistry.Get(type);
                        AddCubeFaces(x, y, z, data, vertices, triangles, colors);
                    }
                }
            }

            Mesh mesh = new Mesh();
            mesh.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32;
            mesh.vertices = vertices.ToArray();
            mesh.triangles = triangles.ToArray();
            mesh.colors = colors.ToArray();
            mesh.RecalculateNormals();

            meshFilter.mesh = mesh;
            meshCollider.sharedMesh = mesh;
        }

        private void AddCubeFaces(int x, int y, int z, BlockData data, List<Vector3> vertices, List<int> triangles, List<Color> colors)
        {
            // Face culling checks neighbor voxels
            Vector3Int[] directions = {
                Vector3Int.up, Vector3Int.down, Vector3Int.forward, Vector3Int.back, Vector3Int.right, Vector3Int.left
            };

            foreach (var dir in directions)
            {
                BlockType neighbor = GetBlock(x + dir.x, y + dir.y, z + dir.z);
                if (neighbor == BlockType.Air || BlockRegistry.Get(neighbor).isTransparent)
                {
                    int startIndex = vertices.Count;
                    // Add 4 vertices for quad face
                    vertices.Add(new Vector3(x, y, z) + Vector3.one * 0.5f);
                    colors.Add(data.color);

                    triangles.Add(startIndex);
                    triangles.Add(startIndex + 1);
                    triangles.Add(startIndex + 2);
                }
            }
        }
    }
}
