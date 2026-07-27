using UnityEngine;

namespace Platformer2D.Player
{
    public enum PlayerState
    {
        Idle,
        Walk,
        Run,
        Jump,
        DoubleJump,
        Fall,
        Slide,
        Attack,
        Hurt,
        Victory,
        Death
    }

    /// <summary>
    /// State Machine untuk animasi dan logika keadaan karakter Arlo.
    /// Mengontrol perpindahan status dari Idle hingga Victory dan Death.
    /// </summary>
    [RequireComponent(typeof(Animator))]
    public class PlayerStateMachine : MonoBehaviour
    {
        [Header("Current State")]
        [SerializeField] private PlayerState currentState = PlayerState.Idle;
        public PlayerState CurrentState => currentState;

        private Animator animator;
        private ArloController controller;

        // Animator Parameter Hashes
        private readonly int stateHash = Animator.StringToHash("State");
        private readonly int attackTriggerHash = Animator.StringToHash("Attack");
        private readonly int hurtTriggerHash = Animator.StringToHash("Hurt");
        private readonly int victoryTriggerHash = Animator.StringToHash("Victory");
        private readonly int deathTriggerHash = Animator.StringToHash("Death");

        private void Awake()
        {
            animator = GetComponent<Animator>();
            controller = GetComponent<ArloController>();
        }

        private void Update()
        {
            EvaluateAutomaticStates();
        }

        public void SetState(PlayerState newState)
        {
            if (currentState == PlayerState.Death && newState != PlayerState.Idle) return; // Locked when dead
            if (currentState == newState) return;

            currentState = newState;
            UpdateAnimator();
        }

        private void EvaluateAutomaticStates()
        {
            if (currentState == PlayerState.Hurt || currentState == PlayerState.Attack ||
                currentState == PlayerState.Victory || currentState == PlayerState.Death)
            {
                return; // Managed manually by timers/events
            }

            if (controller != null)
            {
                float absVelX = Mathf.Abs(controller.RB.linearVelocity.x);
                float velY = controller.RB.linearVelocity.y;

                if (controller.IsGrounded)
                {
                    if (absVelX > 7.5f) SetState(PlayerState.Run);
                    else if (absVelX > 0.1f) SetState(PlayerState.Walk);
                    else SetState(PlayerState.Idle);
                }
                else
                {
                    if (velY < -0.1f && !controller.IsTouchingWall) SetState(PlayerState.Fall);
                }
            }
        }

        private void UpdateAnimator()
        {
            if (animator == null) return;

            animator.SetInteger(stateHash, (int)currentState);

            switch (currentState)
            {
                case PlayerState.Attack:
                    animator.SetTrigger(attackTriggerHash);
                    break;
                case PlayerState.Hurt:
                    animator.SetTrigger(hurtTriggerHash);
                    break;
                case PlayerState.Victory:
                    animator.SetTrigger(victoryTriggerHash);
                    break;
                case PlayerState.Death:
                    animator.SetTrigger(deathTriggerHash);
                    break;
            }
        }
    }
}
