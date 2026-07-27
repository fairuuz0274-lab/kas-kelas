using UnityEngine;

namespace VoxelKingdom.AI
{
    public enum AIState
    {
        Idle,
        Patrol,
        Attack,
        Escape,
        Sleep
    }

    public class EnemyFSM : MonoBehaviour
    {
        [Header("AI Properties")]
        public AIState currentState = AIState.Idle;
        public float detectRange = 15.0f;
        public float attackRange = 2.0f;
        public float moveSpeed = 3.5f;

        private Transform playerTarget;
        private Vector3 patrolTarget;
        private float stateTimer;

        private void Start()
        {
            GameObject p = GameObject.FindWithTag("Player");
            if (p != null) playerTarget = p.transform;
        }

        private void Update()
        {
            if (playerTarget == null) return;

            float distance = Vector3.Distance(transform.position, playerTarget.position);

            // State Transitions
            switch (currentState)
            {
                case AIState.Idle:
                    stateTimer -= Time.deltaTime;
                    if (distance < detectRange) currentState = AIState.Attack;
                    else if (stateTimer <= 0) SetNewPatrol();
                    break;

                case AIState.Patrol:
                    MoveTowards(patrolTarget);
                    if (Vector3.Distance(transform.position, patrolTarget) < 1.0f)
                    {
                        currentState = AIState.Idle;
                        stateTimer = Random.Range(2f, 5f);
                    }
                    if (distance < detectRange) currentState = AIState.Attack;
                    break;

                case AIState.Attack:
                    MoveTowards(playerTarget.position);
                    if (distance <= attackRange)
                    {
                        PerformAttack();
                    }
                    if (distance > detectRange * 1.5f) currentState = AIState.Patrol;
                    break;
            }
        }

        private void MoveTowards(Vector3 target)
        {
            Vector3 dir = (target - transform.position).normalized;
            dir.y = 0;
            transform.position += dir * moveSpeed * Time.deltaTime;
            if (dir != Vector3.zero)
            {
                transform.rotation = Quaternion.LookRotation(dir);
            }
        }

        private void SetNewPatrol()
        {
            currentState = AIState.Patrol;
            patrolTarget = transform.position + new Vector3(Random.Range(-10f, 10f), 0, Random.Range(-10f, 10f));
        }

        private void PerformAttack()
        {
            Debug.Log(name + " Attacks Player!");
        }
    }
}
