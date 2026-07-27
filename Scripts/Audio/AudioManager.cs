using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Audio;

namespace Platformer2D.Audio
{
    public enum SoundType
    {
        Footstep,
        Jump,
        Land,
        Coin,
        PowerUp,
        ChestOpen,
        Checkpoint,
        Attack,
        EnemyHit,
        Explosion,
        Victory,
        GameOver,
        ButtonClick
    }

    /// <summary>
    /// Sistem Audio Lengkap Game.
    /// Mengelola Musik Menu, Level Music (8 Bioma), Boss Music, Kemenangan,
    /// serta Pool Efek Suara (SFX) dengan kontrol volume terpisah (Music, SFX, UI).
    /// </summary>
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        [Header("Audio Mixer & Groups")]
        [SerializeField] private AudioMixer mainMixer;
        [SerializeField] private AudioMixerGroup musicGroup;
        [SerializeField] private AudioMixerGroup sfxGroup;
        [SerializeField] private AudioMixerGroup uiGroup;

        [Header("Audio Sources")]
        [SerializeField] private AudioSource musicSource;
        [SerializeField] private AudioSource sfxSourcePool;

        [Header("Music Tracks")]
        [SerializeField] private AudioClip mainMenuTheme;
        [SerializeField] private AudioClip victoryTheme;
        [SerializeField] private AudioClip gameOverTheme;
        [SerializeField] private AudioClip bossBattleTheme;
        [SerializeField] private AudioClip[] levelThemes = new AudioClip[8]; // 8 World themes

        [Header("SFX Library")]
        [SerializeField] private AudioClip footstepClip;
        [SerializeField] private AudioClip jumpClip;
        [SerializeField] private AudioClip landClip;
        [SerializeField] private AudioClip coinClip;
        [SerializeField] private AudioClip powerUpClip;
        [SerializeField] private AudioClip chestOpenClip;
        [SerializeField] private AudioClip checkpointClip;
        [SerializeField] private AudioClip attackClip;
        [SerializeField] private AudioClip enemyHitClip;
        [SerializeField] private AudioClip explosionClip;
        [SerializeField] private AudioClip buttonClickClip;

        // Volumes (0.0 to 1.0)
        public float MusicVolume { get; private set; } = 0.8f;
        public float SFXVolume { get; private set; } = 0.9f;
        public float UIVolume { get; private set; } = 0.9f;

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

        public void PlayMusic(AudioClip clip, bool loop = true)
        {
            if (musicSource == null || clip == null) return;
            if (musicSource.clip == clip && musicSource.isPlaying) return;

            StartCoroutine(CrossfadeMusic(clip, loop));
        }

        public void PlayLevelMusic(int levelIndex)
        {
            if (levelIndex >= 0 && levelIndex < levelThemes.Length && levelThemes[levelIndex] != null)
            {
                PlayMusic(levelThemes[levelIndex]);
            }
        }

        public void PlayBossMusic() => PlayMusic(bossBattleTheme);
        public void PlayMainMenuMusic() => PlayMusic(mainMenuTheme);
        public void PlayVictoryMusic() => PlayMusic(victoryTheme, false);
        public void PlayGameOverMusic() => PlayMusic(gameOverTheme, false);

        public void PlaySFX(SoundType type, Vector3? position = null)
        {
            AudioClip clip = GetSFXClip(type);
            if (clip == null) return;

            if (position.HasValue)
            {
                AudioSource.PlayClipAtPoint(clip, position.Value, SFXVolume);
            }
            else if (sfxSourcePool != null)
            {
                sfxSourcePool.PlayOneShot(clip, SFXVolume);
            }
        }

        private AudioClip GetSFXClip(SoundType type)
        {
            switch (type)
            {
                case SoundType.Footstep: return footstepClip;
                case SoundType.Jump: return jumpClip;
                case SoundType.Land: return landClip;
                case SoundType.Coin: return coinClip;
                case SoundType.PowerUp: return powerUpClip;
                case SoundType.ChestOpen: return chestOpenClip;
                case SoundType.Checkpoint: return checkpointClip;
                case SoundType.Attack: return attackClip;
                case SoundType.EnemyHit: return enemyHitClip;
                case SoundType.Explosion: return explosionClip;
                case SoundType.Victory: return victoryTheme;
                case SoundType.GameOver: return gameOverTheme;
                case SoundType.ButtonClick: return buttonClickClip;
                default: return null;
            }
        }

        private IEnumerator CrossfadeMusic(AudioClip newClip, bool loop)
        {
            float duration = 0.5f;
            float startVol = musicSource.volume;

            for (float t = 0; t < duration; t += Time.deltaTime)
            {
                musicSource.volume = Mathf.Lerp(startVol, 0f, t / duration);
                yield return null;
            }

            musicSource.clip = newClip;
            musicSource.loop = loop;
            musicSource.Play();

            for (float t = 0; t < duration; t += Time.deltaTime)
            {
                musicSource.volume = Mathf.Lerp(0f, MusicVolume, t / duration);
                yield return null;
            }

            musicSource.volume = MusicVolume;
        }

        public void SetMusicVolume(float volume)
        {
            MusicVolume = Mathf.Clamp01(volume);
            if (mainMixer != null) mainMixer.SetFloat("MusicVolume", Mathf.Log10(Mathf.Max(0.0001f, MusicVolume)) * 20);
        }

        public void SetSFXVolume(float volume)
        {
            SFXVolume = Mathf.Clamp01(volume);
            if (mainMixer != null) mainMixer.SetFloat("SFXVolume", Mathf.Log10(Mathf.Max(0.0001f, SFXVolume)) * 20);
        }

        public void SetUIVolume(float volume)
        {
            UIVolume = Mathf.Clamp01(volume);
            if (mainMixer != null) mainMixer.SetFloat("UIVolume", Mathf.Log10(Mathf.Max(0.0001f, UIVolume)) * 20);
        }
    }
}
