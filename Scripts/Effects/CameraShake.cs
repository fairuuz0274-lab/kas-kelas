using System.Collections;
using UnityEngine;

namespace Platformer2D.Effects
{
    /// <summary>
    /// Efek Getaran Kamera (Camera Shake).
    /// Dipicu saat Arlo terkena serangan, mendarat dari ketinggian, ledakan musuh, atau serangan boss.
    /// </summary>
    public class CameraShake : MonoBehaviour
    {
        public static CameraShake Instance { get; private set; }

        private Transform camTransform;
        private Vector3 initialPosition;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        private void Start()
        {
            camTransform = transform;
            initialPosition = camTransform.localPosition;
        }

        public void Shake(float duration, float magnitude)
        {
            StartCoroutine(ShakeRoutine(duration, magnitude));
        }

        private IEnumerator ShakeRoutine(float duration, float magnitude)
        {
            float elapsed = 0f;
            initialPosition = camTransform.localPosition;

            while (elapsed < duration)
            {
                float x = Random.Range(-1f, 1f) * magnitude;
                float y = Random.Range(-1f, 1f) * magnitude;

                camTransform.localPosition = initialPosition + new Vector3(x, y, 0);

                elapsed += Time.deltaTime;
                yield return null;
            }

            camTransform.localPosition = initialPosition;
        }
    }
}
