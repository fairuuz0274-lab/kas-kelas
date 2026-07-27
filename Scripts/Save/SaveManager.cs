using System.IO;
using UnityEngine;

namespace Platformer2D.Save
{
    /// <summary>
    /// Pengelola Auto-Save & Manual Save Game.
    /// Membaca dan menulis data ke file JSON lokal di Application.persistentDataPath.
    /// </summary>
    public class SaveManager : MonoBehaviour
    {
        public static SaveManager Instance { get; private set; }

        public SaveData CurrentSaveData { get; private set; } = new SaveData();

        private string saveFilePath;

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

            saveFilePath = Path.Combine(Application.persistentDataPath, "arlodatasave.json");
            LoadGame();
        }

        public void ManualSave()
        {
            SaveGameToFile();
            Debug.Log("[SaveManager] Manual Save Completed.");
        }

        public void AutoSave()
        {
            SaveGameToFile();
            Debug.Log("[SaveManager] Auto Save Triggered.");
        }

        private void SaveGameToFile()
        {
            try
            {
                string json = JsonUtility.ToJson(CurrentSaveData, true);
                File.WriteAllText(saveFilePath, json);
            }
            catch (System.Exception ex)
            {
                Debug.LogError($"[SaveManager] Failed to save game: {ex.Message}");
            }
        }

        public void LoadGame()
        {
            if (File.Exists(saveFilePath))
            {
                try
                {
                    string json = File.ReadAllText(saveFilePath);
                    CurrentSaveData = JsonUtility.FromJson<SaveData>(json) ?? new SaveData();
                    Debug.Log("[SaveManager] Game Data Loaded Successfully.");
                }
                catch (System.Exception ex)
                {
                    Debug.LogError($"[SaveManager] Failed to load save file: {ex.Message}");
                    CurrentSaveData = new SaveData();
                }
            }
            else
            {
                CurrentSaveData = new SaveData();
            }
        }

        public void DeleteSaveData()
        {
            if (File.Exists(saveFilePath))
            {
                File.Delete(saveFilePath);
            }
            CurrentSaveData = new SaveData();
        }
    }
}
