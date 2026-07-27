using System.Collections;
using UnityEngine;

namespace Platformer2D.Player
{
    public enum AttackType
    {
        Normal,
        Fire,
        Ice
    }

    /// <summary>
    /// Sistem Serangan & Perhitungan Damage untuk Arlo.
    /// Mendukung serangan Melee (X key), serangan elemen Fire/Ice, serta Shield & Double Damage.
    /// </summary>
    public class PlayerCombat : MonoBehaviour
    {
        [Header("Attack Settings")]
        [SerializeField] private Transform attackPoint;
        [SerializeField] private float attackRange = 0.8f;
        [SerializeField] private int baseDamage = 25;
        [SerializeField] private float attackCooldown = 0.35f;
        [SerializeField] private LayerMask enemyLayers;

        [Header("Elemental Attacks")]
        [SerializeField] private GameObject fireProjectilePrefab;
        [SerializeField] private GameObject iceProjectilePrefab;
        [SerializeField] private Transform projectileSpawnPoint;

        // Buff Active States
        public AttackType CurrentAttackType { get; set; } = AttackType.Normal;
        public bool HasDoubleDamage { get; set; } = false;
        public bool HasShield { get; set; } = false;

        private float nextAttackTime = 0f;
        private ArloController controller;

        private void Awake()
        {
            controller = GetComponent<ArloController>();
        }

        private void Update()
        {
            if (Time.time >= nextAttackTime)
            {
                if (Input.GetKeyDown(KeyCode.X))
                {
                    PerformAttack();
                    nextAttackTime = Time.time + attackCooldown;
                }
            }
        }

        private void PerformAttack()
        {
            controller.StateMachine?.SetState(PlayerState.Attack);

            if (CurrentAttackType == AttackType.Normal)
            {
                MeleeAttack();
            }
            else
            {
                RangedAttack();
            }
        }

        private void MeleeAttack()
        {
            Vector3 point = attackPoint != null ? attackPoint.position : transform.position + (controller.IsFacingRight ? Vector3.right : Vector3.left) * 0.7f;
            Collider2D[] hitEnemies = Physics2D.OverlapCircleAll(point, attackRange, enemyLayers);

            int finalDamage = baseDamage * (HasDoubleDamage ? 2 : 1);

            foreach (Collider2D enemy in hitEnemies)
            {
                // Send damage signal to Enemy component
                if (enemy.TryGetComponent(out Enemy.EnemyBase enemyComp))
                {
                    enemyComp.TakeDamage(finalDamage, transform.position);
                }
            }
        }

        private void RangedAttack()
        {
            GameObject prefab = (CurrentAttackType == AttackType.Fire) ? fireProjectilePrefab : iceProjectilePrefab;
            if (prefab == null)
            {
                MeleeAttack(); // Fallback if prefab not assigned
                return;
            }

            Vector3 spawnPos = projectileSpawnPoint != null ? projectileSpawnPoint.position : transform.position;
            GameObject proj = Instantiate(prefab, spawnPos, Quaternion.identity);

            float dir = controller.IsFacingRight ? 1f : -1f;
            if (proj.TryGetComponent(out Rigidbody2D rb))
            {
                rb.linearVelocity = new Vector2(dir * 14f, 0f);
            }
        }

        private void OnDrawGizmosSelected()
        {
            if (attackPoint != null)
            {
                Gizmos.color = Color.red;
                Gizmos.DrawWireSphere(attackPoint.position, attackRange);
            }
        }
    }
}
