using UnityEngine;
using UnityEngine.UI;
using TMPro;

namespace Platformer2D.UI
{
    /// <summary>
    /// Pengelola Head-Up Display (HUD) In-Game.
    /// Menampilkan Health Bar Arlo, Jumlah Koin, Gem, Nyawa (Lives), serta Status Power-Up Aktif.
    /// </summary>
    public class HUDController : MonoBehaviour
    {
        [Header("Health UI")]
        [SerializeField] private Slider healthSlider;
        [SerializeField] private TextMeshProUGUI healthText;

        [Header("Counters")]
        [SerializeField] private TextMeshProUGUI coinText;
        [SerializeField] private TextMeshProUGUI gemText;
        [SerializeField] private TextMeshProUGUI livesText;
        [SerializeField] private TextMeshProUGUI scoreText;

        [Header("Power-Up Icons")]
        [SerializeField] private Image activePowerUpIcon;
        [SerializeField] private Slider powerUpTimerBar;

        private void Start()
        {
            if (Managers.ScoreManager.Instance != null)
            {
                Managers.ScoreManager.Instance.OnScoreChanged += UpdateScoreUI;
                Managers.ScoreManager.Instance.OnCoinsChanged += UpdateCoinsUI;
                Managers.ScoreManager.Instance.OnGemsChanged += UpdateGemsUI;
                Managers.ScoreManager.Instance.OnLivesChanged += UpdateLivesUI;
            }
        }

        public void UpdateHealth(int currentHealth, int maxHealth)
        {
            if (healthSlider != null)
            {
                healthSlider.maxValue = maxHealth;
                healthSlider.value = currentHealth;
            }
            if (healthText != null)
            {
                healthText.text = $"{currentHealth}/{maxHealth}";
            }
        }

        private void UpdateScoreUI(int score) => SetText(scoreText, $"Score: {score}");
        private void UpdateCoinsUI(int coins) => SetText(coinText, $"{coins}");
        private void UpdateGemsUI(int gems) => SetText(gemText, $"{gems}");
        private void UpdateLivesUI(int lives) => SetText(livesText, $"x{lives}");

        private void SetText(TextMeshProUGUI tmp, string val)
        {
            if (tmp != null) tmp.text = val;
        }
    }
}
