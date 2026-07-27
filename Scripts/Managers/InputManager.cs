using UnityEngine;

namespace Platformer2D.Managers
{
    /// <summary>
    /// Pengelola Terpusat untuk Input Keyboard & Gamepad/Controller Support.
    /// Memetakan WASD, Arrow Keys, Space, Shift, X, dan ESC.
    /// </summary>
    public class InputManager : MonoBehaviour
    {
        public static InputManager Instance { get; private set; }

        public float HorizontalInput { get; private set; }
        public bool JumpPressed { get; private set; }
        public bool JumpReleased { get; private set; }
        public bool RunHeld { get; private set; }
        public bool AttackPressed { get; private set; }
        public bool PausePressed { get; private set; }

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Update()
        {
            // Keyboard & Gamepad Axis mapping
            HorizontalInput = Input.GetAxisRaw("Horizontal");

            JumpPressed = Input.GetButtonDown("Jump") || Input.GetKeyDown(KeyCode.Space);
            JumpReleased = Input.GetButtonUp("Jump") || Input.GetKeyUp(KeyCode.Space);

            RunHeld = Input.GetKey(KeyCode.LeftShift) || Input.GetKey(KeyCode.RightShift) || Input.GetButton("Fire3");
            AttackPressed = Input.GetKeyDown(KeyCode.X) || Input.GetButtonDown("Fire1");

            PausePressed = Input.GetKeyDown(KeyCode.Escape) || Input.GetButtonDown("Start");
        }
    }
}
