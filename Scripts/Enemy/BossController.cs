using System;
using System.Collections;
using UnityEngine;

namespace Platformer2D.Enemy
{
    public enum BossType
    {
        GiantSlimeKing,
        IceDragon,
        LavaTitan,
        DarkWizard
    }

    /// <summary>
    /// Pengelola Utama Pertarungan Boss (Giant Slime King, Ice Dragon, Lava Titan, Dark Wizard).
    /// Memiliki Phase 1, Phase 2 (Rage mode), Pola Serangan Unik, Camera Zoom, dan Health Bar Boss UI.
    /// </summary>
    public class BossController : MonoBehaviour
    {
        [Header("Boss Config")]
        [SerializeField] private BossType type = BossType.GiantSlimeKing;
        [SerializeField] private string bossName = "Giant Slime King";
        [SerializeField] private int maxHealth = 500;
        [SerializeField] private Transform arenaCenter;

        [Header("Phase Settings")]
        [SerializeField] private float phase2Threshold = 0.5f; // 50% HP triggers Phase 2

        public int CurrentHealth { get; private set; }
        public int CurrentPhase { get; private set; } = 1;
        public bool IsActive { get; private set; }

        private Rigidbody2D rb;
        private Transform playerTransform;
        private bool isAttacking = false;

        public event Action<int, int> OnBossHealthChanged;
        public event Action OnBossDefeated;

        private void Awake()
        {
            rb = GetComponent<Rigidbody2D>();
            CurrentHealth = maxHealth;
        }

        private void Start()
        {
            GameObject player = GameObject.FindGameObjectWithTag("Player");
            if (player != null) playerTransform = player.transform;
        }

        public void ActivateBossFight()
        {
            IsActive = true;
            Camera.CameraController2D.Instance?.TriggerBossZoom(true, transform);
            StartCoroutine(BossBehaviorLoop());
        }

        private IEnumerator BossBehaviorLoop()
        {
            while (IsActive && CurrentHealth > 0)
            {
                yield return new WaitForSeconds(CurrentPhase == 1 ? 2.5f : 1.5f);

                if (!isAttacking && playerTransform != null)
                {
                    yield return StartCoroutine(ExecuteBossAttack());
                }
            }
        }

        private IEnumerator ExecuteBossAttack()
        {
            isAttacking = true;

            switch (type)
            {
                case BossType.GiantSlimeKing:
                    yield return StartCoroutine(SlimeKingPattern());
                    break;
                case BossType.IceDragon:
                    yield return StartCoroutine(IceDragonPattern());
                    break;
                case BossType.LavaTitan:
                    yield return StartCoroutine(LavaTitanPattern());
                    break;
                case BossType.DarkWizard:
                    yield return StartCoroutine(DarkWizardPattern());
                    break;
            }

            isAttacking = false;
        }

        private IEnumerator SlimeKingPattern()
        {
            // Attack 1: Slam Ground
            rb.linearVelocity = new Vector2(0, 14f);
            yield return new WaitForSeconds(0.6f);
            rb.linearVelocity = new Vector2(0, -20f);
            yield return new WaitForSeconds(0.4f);

            // Camera Shake on Slam
            Effects.CameraShake.Instance?.Shake(0.5f, 0.4f);

            // Phase 2 extra action: Spawn Minions
            if (CurrentPhase >= 2)
            {
                // Spawn slime particles / minions logic
            }
        }

        private IEnumerator IceDragonPattern()
        {
            // Ice breath / swoop down
            float dir = (playerTransform.position.x > transform.position.x) ? 1f : -1f;
            rb.linearVelocity = new Vector2(dir * 10f, 2f);
            yield return new WaitForSeconds(1.2f);
            rb.linearVelocity = Vector2.zero;
        }

        private IEnumerator LavaTitanPattern()
        {
            // Lava shockwave
            Effects.CameraShake.Instance?.Shake(0.7f, 0.6f);
            yield return new WaitForSeconds(1.0f);
        }

        private IEnumerator DarkWizardPattern()
        {
            // Teleport & Dark Bolts
            transform.position = arenaCenter != null ? arenaCenter.position + new Vector3(UnityEngine.Random.Range(-5f, 5f), 2f, 0) : transform.position;
            yield return new WaitForSeconds(0.8f);
        }

        public void TakeDamage(int damage)
        {
            if (!IsActive || CurrentHealth <= 0) return;

            CurrentHealth -= damage;
            OnBossHealthChanged?.Invoke(CurrentHealth, maxHealth);

            // Check Phase 2 Transition
            if (CurrentPhase == 1 && (float)CurrentHealth / maxHealth <= phase2Threshold)
            {
                CurrentPhase = 2;
                // Enrage effect
                Effects.CameraShake.Instance?.Shake(0.8f, 0.5f);
            }

            if (CurrentHealth <= 0)
            {
                DefeatBoss();
            }
        }

        private void DefeatBoss()
        {
            IsActive = false;
            Camera.CameraController2D.Instance?.TriggerBossZoom(false, null);
            OnBossDefeated?.Invoke();
            Destroy(gameObject, 2f);
        }
    }
}
