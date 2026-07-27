using UnityEngine;
using UnityEngine.SceneManagement;

namespace Platformer2D.Managers
{
    public enum GameState
    {
        MainMenu,
        Playing,
        Paused,
        GameOver,
        Victory
    }

    /// <summary>
    /// Pengelola Utama Alur Game (Game Loop).
    /// Mengatur status permainan (MainMenu, Playing, Paused, GameOver, Victory), pindah level, serta restart game.
    /// </summary>
    public class GameManager : MonoBehaviour
    {
        public static GameManager Instance { get; private set; }

        public GameState CurrentGameState { get; private set; } = GameState.MainMenu;

        private void Awake()
        {
            if (Instance == null)
            {
                Instance = this;
                DontDestroyOnLoad(gameObject);
            }
            else
            {
                Destroy(gameObject);
            }
        }

        private void Start()
        {
            Application.targetFrameRate = 60; // Locked 60 FPS Target
        }

        public void ChangeState(GameState newState)
        {
            CurrentGameState = newState;

            switch (newState)
            {
                case GameState.MainMenu:
                    Time.timeScale = 1f;
                    Audio.AudioManager.Instance?.PlayMainMenuMusic();
                    break;
                case GameState.Playing:
                    Time.timeScale = 1f;
                    break;
                case GameState.Paused:
                    Time.timeScale = 0f;
                    break;
                case GameState.GameOver:
                    Time.timeScale = 0.5f;
                    UI.UIManager.Instance?.ShowGameOver();
                    break;
                case GameState.Victory:
                    Time.timeScale = 1f;
                    UI.UIManager.Instance?.ShowVictory();
                    break;
            }
        }

        public void LoadLevel(int levelBuildIndex)
        {
            SceneManager.LoadScene(levelBuildIndex);
            ChangeState(GameState.Playing);
        }

        public void RestartCurrentLevel()
        {
            SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
            ChangeState(GameState.Playing);
        }

        public void QuitGame()
        {
            Application.Quit();
        }
    }
}
