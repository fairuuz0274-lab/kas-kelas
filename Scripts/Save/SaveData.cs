using System;
using System.Collections.Generic;

namespace Platformer2D.Save
{
    /// <summary>
    /// Struktur Data Penyimpanan Game (Save State).
    /// Dapat diserialisasi ke format JSON / Binary untuk menyimpan progres pemain.
    /// </summary>
    [Serializable]
    public class SaveData
    {
        public int currentLevelIndex = 1;
        public int unlockedLevels = 1;
        public int totalCoins = 0;
        public int totalGems = 0;
        public int playerLives = 3;
        public int highScore = 0;

        // Upgrades unlocked
        public bool hasDoubleJump = true;
        public bool hasDash = true;

        // Settings
        public float musicVolume = 0.8f;
        public float sfxVolume = 0.9f;
        public float uiVolume = 0.9f;

        // Achievements Unlocked IDs
        public List<string> unlockedAchievements = new List<string>();

        public SaveData()
        {
            currentLevelIndex = 1;
            unlockedLevels = 1;
            totalCoins = 0;
            totalGems = 0;
            playerLives = 3;
            highScore = 0;
            hasDoubleJump = true;
            hasDash = true;
        }
    }
}
