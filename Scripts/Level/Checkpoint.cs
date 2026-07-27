using UnityEngine;

namespace Platformer2D.Level
{
    /// <summary>
    /// Script Checkpoint Interaktif.
    /// Menyimpan posisi respawn Arlo, mengaktifkan efek animasi/suara, dan memicu Auto-Save.
    /// </summary>
    public class Checkpoint : MonoBehaviour
    {
        [Header("Checkpoint Config")]
        [SerializeField] private Sprite activeSprite;
        [SerializeField] private ParticleSystem activateParticles;

        public Vector3 SpawnPosition => transform.position + new Vector3(0, 0.5f, 0);
        public bool IsActivated { get; private set; }

        private SpriteRenderer spriteRenderer;

        private void Awake()
        {
            spriteRenderer = GetComponent<SpriteRenderer>();
        }

        private void OnTriggerEnter2D(Collider2D collision)
        {
            if (IsActivated) return;

            if (collision.CompareTag("Player"))
            {
                ActivateCheckpoint();
            }
        }

        private void ActivateCheckpoint()
        {
            IsActivated = true;
            LevelController.Instance.ActiveCheckpoint = this;

            if (activeSprite != null && spriteRenderer != null)
            {
                spriteRenderer.sprite = activeSprite;
            }

            if (activateParticles != null)
            {
                activateParticles.Play();
            }

            Audio.AudioManager.Instance?.PlaySFX(Audio.SoundType.Checkpoint, transform.position);

            // Auto Save triggered on Checkpoint
            Save.SaveManager.Instance?.AutoSave();
        }
    }
}
