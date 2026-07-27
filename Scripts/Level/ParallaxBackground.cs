using UnityEngine;

namespace Platformer2D.Level
{
    /// <summary>
    /// Efek Parallax Background Multi-Lapis.
    /// Menggerakkan layer latar belakang secara halus berdasarkan pergerakan kamera untuk menciptakan ilusi kedalaman 2D HD.
    /// </summary>
    public class ParallaxBackground : MonoBehaviour
    {
        [System.Serializable]
        public struct ParallaxLayer
        {
            public Transform transform;
            public float parallaxFactor; // 0 = static sky, 1 = foreground speed
        }

        [SerializeField] private ParallaxLayer[] layers;
        [SerializeField] private Transform cameraTransform;

        private Vector3 lastCameraPosition;

        private void Start()
        {
            if (cameraTransform == null && Camera.main != null)
            {
                cameraTransform = Camera.main.transform;
            }

            if (cameraTransform != null)
            {
                lastCameraPosition = cameraTransform.position;
            }
        }

        private void LateUpdate()
        {
            if (cameraTransform == null) return;

            Vector3 deltaMovement = cameraTransform.position - lastCameraPosition;

            for (int i = 0; i < layers.Length; i++)
            {
                if (layers[i].transform != null)
                {
                    Vector3 newPos = layers[i].transform.position;
                    newPos.x += deltaMovement.x * layers[i].parallaxFactor;
                    newPos.y += deltaMovement.y * (layers[i].parallaxFactor * 0.3f); // Subtle vertical movement
                    layers[i].transform.position = newPos;
                }
            }

            lastCameraPosition = cameraTransform.position;
        }
    }
}
