using System;
using UnityEngine;

namespace Platformer2D.Level
{
    public enum WorldTheme
    {
        GreenMeadow,
        Forest,
        Desert,
        IceMountain,
        Volcano,
        Castle,
        SkyKingdom,
        CrystalCave
    }

    /// <summary>
    /// Pengelola Data Level & Bioma Dunia.
    /// Mengatur checkpoint aktif, rahasia level, hidden coins, mini boss, dan transisi antar level.
    /// </summary>
    public class LevelController : MonoBehaviour
    {
        public static LevelController Instance { get; private set; }

        [Header("Level Data")]
        [SerializeField] private int levelId = 1;
        [SerializeField] private WorldTheme theme = WorldTheme.GreenMeadow;
        [SerializeField] private string levelTitle = "Meadow 1-1";

        [Header("Level Objectives")]
        [SerializeField] private int totalCoinsInLevel = 100;
        [SerializeField] private int hiddenCoinsCount = 3;
        [SerializeField] private Checkpoint initialSpawnCheckpoint;

        public Checkpoint ActiveCheckpoint { get; set; }

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Start()
        {
            if (initialSpawnCheckpoint != null)
            {
                ActiveCheckpoint = initialSpawnCheckpoint;
            }

            Audio.AudioManager.Instance?.PlayLevelMusic((int)theme);
        }

        public void RespawnPlayerAtCheckpoint(GameObject player)
        {
            if (ActiveCheckpoint != null && player != null)
            {
                player.transform.position = ActiveCheckpoint.SpawnPosition;
            }
        }
    }
}
