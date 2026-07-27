using UnityEngine;

namespace Platformer2D.Effects
{
    public enum ParticleEffectType
    {
        JumpDust,
        RunDust,
        EnemyHitSparks,
        CoinSparkle,
        Explosion,
        WaterSplash,
        DustEffect
    }

    /// <summary>
    /// Pengelola Efek Partikel Game.
    /// Melakukan instansiasi partikel melompat, berlari, serangan, ledakan, cipratan air, dan efek debu.
    /// </summary>
    public class ParticleManager : MonoBehaviour
    {
        public static ParticleManager Instance { get; private set; }

        [Header("Particle Prefabs")]
        [SerializeField] private GameObject jumpDustPrefab;
        [SerializeField] private GameObject runDustPrefab;
        [SerializeField] private GameObject hitSparksPrefab;
        [SerializeField] private GameObject coinSparklePrefab;
        [SerializeField] private GameObject explosionPrefab;
        [SerializeField] private GameObject waterSplashPrefab;

        private void Awake()
        {
            if (Instance == null) Instance = this;
            else Destroy(gameObject);
        }

        public void SpawnParticle(ParticleEffectType type, Vector3 position, Quaternion rotation = default)
        {
            GameObject prefab = GetPrefab(type);
            if (prefab != null)
            {
                GameObject obj = Instantiate(prefab, position, rotation == default ? Quaternion.identity : rotation);
                Destroy(obj, 2f);
            }
        }

        private GameObject GetPrefab(ParticleEffectType type)
        {
            switch (type)
            {
                case ParticleEffectType.JumpDust: return jumpDustPrefab;
                case ParticleEffectType.RunDust: return runDustPrefab;
                case ParticleEffectType.EnemyHitSparks: return hitSparksPrefab;
                case ParticleEffectType.CoinSparkle: return coinSparklePrefab;
                case ParticleEffectType.Explosion: return explosionPrefab;
                case ParticleEffectType.WaterSplash: return waterSplashPrefab;
                default: return jumpDustPrefab;
            }
        }
    }
}
