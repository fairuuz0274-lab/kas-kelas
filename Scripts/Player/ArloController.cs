using System;
using System.Collections;
using UnityEngine;

namespace Platformer2D.Player
{
    /// <summary>
    /// Kontroler Utama Karakter Arlo
    /// Mengatur pergerakan fisik 2D, melompat, double jump, wall jump, dash, dan interaksi status.
    /// Didesain khusus untuk Unity 6 (URP) 2D Platformer HD.
    /// </summary>
    [RequireComponent(typeof(Rigidbody2D))]
    [RequireComponent(typeof(Collider2D))]
    public class ArloController : MonoBehaviour
    {
        [Header("Movement Settings")]
        [SerializeField] private float walkSpeed = 7f;
        [SerializeField] private float runSpeed = 11f;
        [SerializeField] private float acceleration = 50f;
        [SerializeField] private float deceleration = 40f;

        [Header("Jump Settings")]
        [SerializeField] private float jumpForce = 16f;
        [SerializeField] private float doubleJumpForce = 14f;
        [SerializeField] private float jumpCutMultiplier = 0.5f;
        [SerializeField] private float coyoteTime = 0.15f;
        [SerializeField] private float jumpBufferTime = 0.15f;

        [Header("Wall Mechanics")]
        [SerializeField] private float wallSlideSpeed = 2f;
        [SerializeField] private Vector2 wallJumpForce = new Vector2(10f, 15f);
        [SerializeField] private LayerMask wallLayer;

        [Header("Dash Settings")]
        [SerializeField] private float dashSpeed = 22f;
        [SerializeField] private float dashDuration = 0.2f;
        [SerializeField] private float dashCooldown = 1f;

        [Header("Ground Check")]
        [SerializeField] private Transform groundCheckPoint;
        [SerializeField] private Vector2 groundCheckSize = new Vector2(0.6f, 0.1f);
        [SerializeField] private LayerMask groundLayer;

        [Header("Stats")]
        [SerializeField] private int maxHealth = 100;
        public int CurrentHealth { get; private set; }

        // Component References
        public Rigidbody2D RB { get; private set; }
        public Collider2D Coll { get; private set; }
        public PlayerStateMachine StateMachine { get; private set; }
        public PlayerCombat Combat { get; private set; }

        // State Flags
        public bool IsGrounded { get; private set; }
        public bool IsTouchingWall { get; private set; }
        public bool IsFacingRight { get; private set; } = true;
        public bool CanDoubleJump { get; private set; }
        public bool IsDashing { get; private set; }
        public bool IsInvincible { get; private set; }

        // Dynamic Upgrades / Power-ups
        public bool HasDoubleJumpUpgrade { get; set; } = true;
        public float SpeedMultiplier { get; set; } = 1.0f;

        // Timers
        private float coyoteTimer;
        private float jumpBufferTimer;
        private float dashCooldownTimer;
        private float horizontalInput;
        private bool runInput;

        // Events
        public event Action<int, int> OnHealthChanged; // Current, Max
        public event Action OnDeath;

        private void Awake()
        {
            RB = GetComponent<Rigidbody2D>();
            Coll = GetComponent<Collider2D>();
            StateMachine = GetComponent<PlayerStateMachine>();
            Combat = GetComponent<PlayerCombat>();
            CurrentHealth = maxHealth;
        }

        private void Update()
        {
            HandleInputs();
            CheckSurroundings();
            UpdateTimers();

            // Automatic Facing Direction Flip
            if (horizontalInput > 0 && !IsFacingRight) Flip();
            else if (horizontalInput < 0 && IsFacingRight) Flip();
        }

        private void FixedUpdate()
        {
            if (IsDashing) return;

            ApplyMovement();
            HandleWallSlide();
        }

        private void HandleInputs()
        {
            horizontalInput = Input.GetAxisRaw("Horizontal"); // A/D or Left/Right
            runInput = Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift);

            // Jump Buffering
            if (Input.GetButtonDown("Jump") || Input.GetKeyDown(KeyCode.Space))
            {
                jumpBufferTimer = jumpBufferTime;
            }

            // Variable Jump Height
            if ((Input.GetButtonUp("Jump") || Input.GetKeyUp(KeyCode.Space)) && RB.linearVelocity.y > 0)
            {
                RB.linearVelocity = new Vector2(RB.linearVelocity.x, RB.linearVelocity.y * jumpCutMultiplier);
            }

            // Execute Jump
            if (jumpBufferTimer > 0)
            {
                if (coyoteTimer > 0)
                {
                    ExecuteJump(jumpForce);
                }
                else if (IsTouchingWall && !IsGrounded)
                {
                    ExecuteWallJump();
                }
                else if (CanDoubleJump && HasDoubleJumpUpgrade)
                {
                    ExecuteJump(doubleJumpForce);
                    CanDoubleJump = false;
                    StateMachine?.SetState(PlayerState.DoubleJump);
                }
            }

            // Dash Trigger
            if (Input.GetKeyDown(KeyCode.LeftShift) && dashCooldownTimer <= 0 && !IsDashing)
            {
                StartCoroutine(PerformDash());
            }
        }

        private void CheckSurroundings()
        {
            Vector3 checkPos = groundCheckPoint != null ? groundCheckPoint.position : transform.position - new Vector3(0, 0.8f, 0);
            IsGrounded = Physics2D.OverlapBox(checkPos, groundCheckSize, 0f, groundLayer);

            if (IsGrounded)
            {
                coyoteTimer = coyoteTime;
                CanDoubleJump = true;
            }

            // Wall Detection
            float wallCheckDist = 0.4f;
            Vector2 wallDir = IsFacingRight ? Vector2.right : Vector2.left;
            IsTouchingWall = Physics2D.Raycast(transform.position, wallDir, wallCheckDist, wallLayer);
        }

        private void UpdateTimers()
        {
            if (coyoteTimer > 0) coyoteTimer -= Time.deltaTime;
            if (jumpBufferTimer > 0) jumpBufferTimer -= Time.deltaTime;
            if (dashCooldownTimer > 0) dashCooldownTimer -= Time.deltaTime;
        }

        private void ApplyMovement()
        {
            float targetSpeed = (runInput ? runSpeed : walkSpeed) * SpeedMultiplier * horizontalInput;
            float speedDiff = targetSpeed - RB.linearVelocity.x;
            float accelRate = (Mathf.Abs(targetSpeed) > 0.01f) ? acceleration : deceleration;

            float movement = speedDiff * accelRate;
            RB.AddForce(movement * Vector2.right, ForceMode2D.Force);
        }

        private void HandleWallSlide()
        {
            if (IsTouchingWall && !IsGrounded && RB.linearVelocity.y < 0 && horizontalInput != 0)
            {
                RB.linearVelocity = new Vector2(RB.linearVelocity.x, -wallSlideSpeed);
                StateMachine?.SetState(PlayerState.Slide);
            }
        }

        private void ExecuteJump(float force)
        {
            RB.linearVelocity = new Vector2(RB.linearVelocity.x, force);
            jumpBufferTimer = 0f;
            coyoteTimer = 0f;
            StateMachine?.SetState(PlayerState.Jump);
        }

        private void ExecuteWallJump()
        {
            float jumpDir = IsFacingRight ? -1f : 1f;
            RB.linearVelocity = new Vector2(jumpDir * wallJumpForce.x, wallJumpForce.y);
            jumpBufferTimer = 0f;
            Flip();
            StateMachine?.SetState(PlayerState.Jump);
        }

        private IEnumerator PerformDash()
        {
            IsDashing = true;
            dashCooldownTimer = dashCooldown;
            float originalGravity = RB.gravityScale;
            RB.gravityScale = 0f;

            float dashDir = horizontalInput != 0 ? Mathf.Sign(horizontalInput) : (IsFacingRight ? 1f : -1f);
            RB.linearVelocity = new Vector2(dashDir * dashSpeed, 0f);

            yield return new WaitForSeconds(dashDuration);

            RB.gravityScale = originalGravity;
            IsDashing = false;
        }

        private void Flip()
        {
            IsFacingRight = !IsFacingRight;
            Vector3 scale = transform.localScale;
            scale.x *= -1;
            transform.localScale = scale;
        }

        public void TakeDamage(int amount)
        {
            if (IsInvincible || CurrentHealth <= 0) return;

            CurrentHealth = Mathf.Max(0, CurrentHealth - amount);
            OnHealthChanged?.Invoke(CurrentHealth, maxHealth);

            if (CurrentHealth <= 0)
            {
                Die();
            }
            else
            {
                StartCoroutine(HitStunRoutine());
            }
        }

        private IEnumerator HitStunRoutine()
        {
            IsInvincible = true;
            StateMachine?.SetState(PlayerState.Hurt);

            // Knockback
            float kbDir = IsFacingRight ? -1f : 1f;
            RB.linearVelocity = new Vector2(kbDir * 6f, 6f);

            yield return new WaitForSeconds(0.4f);
            IsInvincible = false;
        }

        public void Heal(int amount)
        {
            CurrentHealth = Mathf.Min(maxHealth, CurrentHealth + amount);
            OnHealthChanged?.Invoke(CurrentHealth, maxHealth);
        }

        private void Die()
        {
            StateMachine?.SetState(PlayerState.Death);
            RB.linearVelocity = Vector2.zero;
            OnDeath?.Invoke();
        }
    }
}
