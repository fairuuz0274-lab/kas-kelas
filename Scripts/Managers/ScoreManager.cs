using System;
using UnityEngine;

namespace Platformer2D.Managers
{
    /// <summary>
    /// Pengelola Skor, Koin, Gem, Nyawa (Lives), Achievement, dan Leaderboard Lokal.
    /// Memperbarui UI secara real-time dan menyimpan High Score ke SaveSystem.
    /// </summary>
    public class ScoreManager : MonoBehaviour
    {
        public static ScoreManager Instance { get; private set; }

        public int Score { get; private set; }
        public int Coins { get; private set; }
        public int Gems { get; private set; }
        public int Lives { get; private set; } = 3;

        // Events
        public event Action<int> OnScoreChanged;
        public event Action<int> OnCoinsChanged;
        public event Action<int> OnGemsChanged;
        public event Action<int> OnLivesChanged;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        public void AddScore(int amount)
        {
            Score += amount;
            OnScoreChanged?.Invoke(Score);
            CheckHighScore();
        }

        public void AddCoins(int count = 1)
        {
            Coins += count;
            AddScore(count * 10);
            OnCoinsChanged?.Invoke(Coins);

            Audio.AudioManager.Instance?.PlaySFX(Audio.SoundType.Coin);

            // 100 Coins = 1 Extra Life
            if (Coins >= 100)
            {
                Coins -= 100;
                AddExtraLife();
            }
        }

        public void AddGems(int count = 1)
        {
            Gems += count;
            AddScore(count * 50);
            OnGemsChanged?.Invoke(Gems);
            Audio.AudioManager.Instance?.PlaySFX(Audio.SoundType.PowerUp);
        }

        public void AddExtraLife()
        {
            Lives++;
            OnLivesChanged?.Invoke(Lives);
        }

        public void LoseLife()
        {
            Lives--;
            OnLivesChanged?.Invoke(Lives);

            if (Lives <= 0)
            {
                GameManager.Instance?.ChangeState(GameState.GameOver);
            }
        }

        private void CheckHighScore()
        {
            if (Save.SaveManager.Instance != null)
            {
                if (Score > Save.SaveManager.Instance.CurrentSaveData.highScore)
                {
                    Save.SaveManager.Instance.CurrentSaveData.highScore = Score;
                }
            }
        }
    }
}
