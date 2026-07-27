using UnityEngine;

namespace ArloAdventure.Enemy
{
    /// <summary>
    /// FSM AI Controller for enemies in Unity 6 2D URP.
    /// Supports Patrol, Chase, Attack, and Die states.
    /// </summary>
    public class EnemyAI : MonoBehaviour
    {
        public enum EnemyState { Patrol, Chase, Attack, Die }

        [Header("AI Settings")]
        [SerializeField] private EnemyState currentState = EnemyState.Patrol;
        [SerializeField] private float speed = 2.5f;
        [SerializeField] private float chaseRange = 6f;
        [SerializeField] private int maxHealth = 3;

        private Transform playerTarget;
        private int currentHealth;

        private void Start()
        {
            currentHealth = maxHealth;
            GameObject playerObj = GameObject.FindWithTag("Player");
            if (playerObj != null) playerTarget = playerObj.transform;
        }

        private void Update()
        {
            if (currentState == EnemyState.Die || playerTarget == null) return;

            float distance = Vector2.Distance(transform.position, playerTarget.position);

            switch (currentState)
            {
                case EnemyState.Patrol:
                    if (distance < chaseRange) currentState = EnemyState.Chase;
                    break;

                case EnemyState.Chase:
                    Vector2 dir = (playerTarget.position - transform.position).normalized;
                    transform.Translate(dir * speed * Time.deltaTime);
                    if (distance > chaseRange * 1.5f) currentState = EnemyState.Patrol;
                    break;
            }
        }

        public void TakeDamage(int amount)
        {
            currentHealth -= amount;
            if (currentHealth <= 0)
            {
                currentState = EnemyState.Die;
                Destroy(gameObject, 0.2f);
            }
        }
    }
}
