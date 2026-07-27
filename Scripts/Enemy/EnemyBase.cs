using System;
using System.Collections;
using UnityEngine;

namespace Platformer2D.Enemy
{
    public enum EnemyState
    {
        Patrol,
        Chase,
        Attack,
        Return,
        Die
    }

    /// <summary>
    /// Kelas Dasar (Base) untuk seluruh Musuh dalam Game.
    /// Mengimplementasikan Finite State Machine (FSM): Patrol, Chase, Attack, Return, Die.
    /// </summary>
    [RequireComponent(typeof(Rigidbody2D))]
    [RequireComponent(typeof(Collider2D))]
    public abstract class EnemyBase : MonoBehaviour
    {
        [Header("Enemy Attributes")]
        [SerializeField] protected string enemyName = "Enemy";
        [SerializeField] protected int maxHealth = 50;
        [SerializeField] protected int contactDamage = 15;
        [SerializeField] protected float moveSpeed = 3f;
        [SerializeField] protected float chaseSpeed = 5f;

        [Header("AI Distances")]
        [SerializeField] protected float detectionRadius = 6f;
        [SerializeField] protected float attackRadius = 1.5f;
        [SerializeField] protected float attackCooldown = 1.5f;

        [Header("Patrol Limits")]
        [SerializeField] protected Transform leftPoint;
        [SerializeField] protected Transform rightPoint;

        public int CurrentHealth { get; protected set; }
        public EnemyState CurrentState { get; protected set; } = EnemyState.Patrol;

        protected Rigidbody2D rb;
        protected Transform playerTransform;
        protected bool isFacingRight = true;
        protected float nextAttackTime = 0f;
        protected Vector3 startPosition;

        public event Action<int, int> OnEnemyHealthChanged;

        protected virtual void Awake()
        {
            rb = GetComponent<Rigidbody2D>();
            CurrentHealth = maxHealth;
            startPosition = transform.position;
        }

        protected virtual void Start()
        {
            GameObject player = GameObject.FindGameObjectWithTag("Player");
            if (player != null) playerTransform = player.transform;
        }

        protected virtual void Update()
        {
            if (CurrentState == EnemyState.Die) return;

            EvaluateState();
            ExecuteStateLogic();
        }

        protected virtual void EvaluateState()
        {
            if (playerTransform == null) return;

            float distToPlayer = Vector2.Distance(transform.position, playerTransform.position);

            if (distToPlayer <= attackRadius)
            {
                CurrentState = EnemyState.Attack;
            }
            else if (distToPlayer <= detectionRadius)
            {
                CurrentState = EnemyState.Chase;
            }
            else if (Vector2.Distance(transform.position, startPosition) > 12f)
            {
                CurrentState = EnemyState.Return;
            }
            else if (CurrentState != EnemyState.Attack)
            {
                CurrentState = EnemyState.Patrol;
            }
        }

        protected virtual void ExecuteStateLogic()
        {
            switch (CurrentState)
            {
                case EnemyState.Patrol:
                    PatrolBehavior();
                    break;
                case EnemyState.Chase:
                    ChaseBehavior();
                    break;
                case EnemyState.Attack:
                    if (Time.time >= nextAttackTime)
                    {
                        AttackBehavior();
                        nextAttackTime = Time.time + attackCooldown;
                    }
                    break;
                case EnemyState.Return:
                    ReturnBehavior();
                    break;
            }
        }

        protected virtual void PatrolBehavior()
        {
            float leftX = leftPoint != null ? leftPoint.position.x : startPosition.x - 4f;
            float rightX = rightPoint != null ? rightPoint.position.x : startPosition.x + 4f;

            if (isFacingRight)
            {
                rb.linearVelocity = new Vector2(moveSpeed, rb.linearVelocity.y);
                if (transform.position.x >= rightX) Flip();
            }
            else
            {
                rb.linearVelocity = new Vector2(-moveSpeed, rb.linearVelocity.y);
                if (transform.position.x <= leftX) Flip();
            }
        }

        protected virtual void ChaseBehavior()
        {
            if (playerTransform == null) return;

            float dirX = playerTransform.position.x - transform.position.x;
            rb.linearVelocity = new Vector2(Mathf.Sign(dirX) * chaseSpeed, rb.linearVelocity.y);

            if (dirX > 0 && !isFacingRight) Flip();
            else if (dirX < 0 && isFacingRight) Flip();
        }

        protected abstract void AttackBehavior();

        protected virtual void ReturnBehavior()
        {
            float dirX = startPosition.x - transform.position.x;
            rb.linearVelocity = new Vector2(Mathf.Sign(dirX) * moveSpeed, rb.linearVelocity.y);

            if (Mathf.Abs(dirX) < 0.5f)
            {
                CurrentState = EnemyState.Patrol;
            }
        }

        public virtual void TakeDamage(int amount, Vector3 attackerPos)
        {
            if (CurrentState == EnemyState.Die) return;

            CurrentHealth -= amount;
            OnEnemyHealthChanged?.Invoke(CurrentHealth, maxHealth);

            // Knockback
            float kbDir = transform.position.x > attackerPos.x ? 1f : -1f;
            rb.linearVelocity = new Vector2(kbDir * 4f, 3f);

            if (CurrentHealth <= 0)
            {
                Die();
            }
        }

        protected virtual void Die()
        {
            CurrentState = EnemyState.Die;
            rb.linearVelocity = Vector2.zero;
            GetComponent<Collider2D>().enabled = false;
            Destroy(gameObject, 1.5f);
        }

        protected void Flip()
        {
            isFacingRight = !isFacingRight;
            Vector3 scale = transform.localScale;
            scale.x *= -1;
            transform.localScale = scale;
        }

        protected virtual void OnCollisionEnter2D(Collision2D collision)
        {
            if (collision.gameObject.CompareTag("Player"))
            {
                if (collision.gameObject.TryGetComponent(out Player.ArloController player))
                {
                    player.TakeDamage(contactDamage);
                }
            }
        }
    }
}
