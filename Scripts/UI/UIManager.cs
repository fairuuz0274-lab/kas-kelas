using UnityEngine;
using UnityEngine.UI;
using TMPro;

namespace Platformer2D.UI
{
    /// <summary>
    /// Pengelola Seluruh Tampilan Interface (UI) Game.
    /// Mengontrol Main Menu, Pause Menu, Settings, Inventory, World Map, Level Select, Save Game, Game Over, dan Victory Screen.
    /// </summary>
    public class UIManager : MonoBehaviour
    {
        public static UIManager Instance { get; private set; }

        [Header("UI Panels")]
        [SerializeField] private GameObject mainMenuPanel;
        [SerializeField] private GameObject pausePanel;
        [SerializeField] private GameObject settingsPanel;
        [SerializeField] private GameObject inventoryPanel;
        [SerializeField] private GameObject worldMapPanel;
        [SerializeField] private GameObject levelSelectPanel;
        [SerializeField] private GameObject gameOverPanel;
        [SerializeField] private GameObject victoryPanel;
        [SerializeField] private GameObject leaderboardPanel;
        [SerializeField] private GameObject achievementsPanel;

        [Header("Settings Sliders")]
        [SerializeField] private Slider musicSlider;
        [SerializeField] private Slider sfxSlider;
        [SerializeField] private Slider uiSlider;

        private bool isPaused = false;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Start()
        {
            InitSliders();
        }

        private void Update()
        {
            // ESC key triggers Pause
            if (Input.GetKeyDown(KeyCode.Escape))
            {
                TogglePause();
            }
        }

        public void TogglePause()
        {
            isPaused = !isPaused;
            Time.timeScale = isPaused ? 0f : 1f;

            if (pausePanel != null) pausePanel.SetActive(isPaused);
        }

        public void OpenSettings()
        {
            if (settingsPanel != null) settingsPanel.SetActive(true);
        }

        public void CloseSettings()
        {
            if (settingsPanel != null) settingsPanel.SetActive(false);
        }

        public void OpenInventory()
        {
            if (inventoryPanel != null) inventoryPanel.SetActive(true);
        }

        public void CloseInventory()
        {
            if (inventoryPanel != null) inventoryPanel.SetActive(false);
        }

        public void ShowGameOver()
        {
            Audio.AudioManager.Instance?.PlayGameOverMusic();
            if (gameOverPanel != null) gameOverPanel.SetActive(true);
        }

        public void ShowVictory()
        {
            Audio.AudioManager.Instance?.PlayVictoryMusic();
            if (victoryPanel != null) victoryPanel.SetActive(true);
        }

        private void InitSliders()
        {
            if (Audio.AudioManager.Instance == null) return;

            if (musicSlider != null)
            {
                musicSlider.value = Audio.AudioManager.Instance.MusicVolume;
                musicSlider.onValueChanged.AddListener(val => Audio.AudioManager.Instance.SetMusicVolume(val));
            }
            if (sfxSlider != null)
            {
                sfxSlider.value = Audio.AudioManager.Instance.SFXVolume;
                sfxSlider.onValueChanged.AddListener(val => Audio.AudioManager.Instance.SetSFXVolume(val));
            }
            if (uiSlider != null)
            {
                uiSlider.value = Audio.AudioManager.Instance.UIVolume;
                uiSlider.onValueChanged.AddListener(val => Audio.AudioManager.Instance.SetUIVolume(val));
            }
        }
    }
}
