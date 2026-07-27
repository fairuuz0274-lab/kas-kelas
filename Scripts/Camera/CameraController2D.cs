using System.Collections;
using UnityEngine;

namespace Platformer2D.Camera
{
    /// <summary>
    /// Kontroler Kamera 2D HD dengan Smooth Follow, Bounding Box Limit, dan Zoom Dinamis saat Boss Fight.
    /// Compatible dengan Cinemachine & Unity 6 URP Camera Stack.
    /// </summary>
    public class CameraController2D : MonoBehaviour
    {
        public static CameraController2D Instance { get; private set; }

        [Header("Target Tracking")]
        [SerializeField] private Transform target;
        [SerializeField] private Vector3 offset = new Vector3(0, 1.5f, -10f);
        [SerializeField] private float smoothSpeed = 0.125f;

        [Header("Zoom Settings")]
        [SerializeField] private float normalOrthographicSize = 7f;
        [SerializeField] private float bossOrthographicSize = 10f;
        [SerializeField] private float zoomSpeed = 2f;

        [Header("Bounds Limit")]
        [SerializeField] private bool useBounds = false;
        [SerializeField] private Vector2 minBounds;
        [SerializeField] private Vector2 maxBounds;

        private UnityEngine.Camera cam;
        private Transform bossTarget;
        private bool isBossMode = false;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);

            cam = GetComponent<UnityEngine.Camera>();
        }

        private void Start()
        {
            if (target == null)
            {
                GameObject player = GameObject.FindGameObjectWithTag("Player");
                if (player != null) target = player.transform;
            }
        }

        private void LateUpdate()
        {
            FollowTarget();
            UpdateZoom();
        }

        private void FollowTarget()
        {
            Transform currentTarget = (isBossMode && bossTarget != null) ? bossTarget : target;
            if (currentTarget == null) return;

            Vector3 desiredPos = currentTarget.position + offset;

            if (useBounds)
            {
                desiredPos.x = Mathf.Clamp(desiredPos.x, minBounds.x, maxBounds.x);
                desiredPos.y = Mathf.Clamp(desiredPos.y, minBounds.y, maxBounds.y);
            }

            Vector3 smoothedPos = Vector3.Lerp(transform.position, desiredPos, smoothSpeed);
            transform.position = smoothedPos;
        }

        private void UpdateZoom()
        {
            if (cam == null) return;

            float targetSize = isBossMode ? bossOrthographicSize : normalOrthographicSize;
            cam.orthographicSize = Mathf.Lerp(cam.orthographicSize, targetSize, Time.deltaTime * zoomSpeed);
        }

        public void TriggerBossZoom(bool inBossFight, Transform boss)
        {
            isBossMode = inBossFight;
            bossTarget = boss;
        }
    }
}
