using System.Collections;
using UnityEngine;

namespace Platformer2D.Player
{
    public enum PowerUpType
    {
        DoubleDamage,
        SpeedBoost,
        Shield,
        DoubleJumpUpgrade,
        FireAttack,
        IceAttack,
        MagnetCoin,
        ExtraLife
    }

    /// <summary>
    /// Pengelola Durasi & Aplikasi Efek Power-Up untuk Karakter Arlo.
    /// Mendukung 8 variasi Power-Up original.
    /// </summary>
    public class PowerUpSystem : MonoBehaviour
    {
        [Header("Power-Up Durations")]
        [SerializeField] private float doubleDamageDuration = 10f;
        [SerializeField] private float speedBoostDuration = 8f;
        [SerializeField] private float magnetCoinDuration = 12f;

        private ArloController controller;
        private PlayerCombat combat;

        public bool IsMagnetActive { get; private set; }

        private void Awake()
        {
            controller = GetComponent<ArloController>();
            combat = GetComponent<PlayerCombat>();
        }

        public void ApplyPowerUp(PowerUpType type)
        {
            switch (type)
            {
                case PowerUpType.DoubleDamage:
                    StartCoroutine(DoubleDamageRoutine());
                    break;
                case PowerUpType.SpeedBoost:
                    StartCoroutine(SpeedBoostRoutine());
                    break;
                case PowerUpType.Shield:
                    if (combat != null) combat.HasShield = true;
                    break;
                case PowerUpType.DoubleJumpUpgrade:
                    if (controller != null) controller.HasDoubleJumpUpgrade = true;
                    break;
                case PowerUpType.FireAttack:
                    if (combat != null) combat.CurrentAttackType = AttackType.Fire;
                    break;
                case PowerUpType.IceAttack:
                    if (combat != null) combat.CurrentAttackType = AttackType.Ice;
                    break;
                case PowerUpType.MagnetCoin:
                    StartCoroutine(MagnetRoutine());
                    break;
                case PowerUpType.ExtraLife:
                    Managers.ScoreManager.Instance?.AddExtraLife();
                    break;
            }
        }

        private IEnumerator DoubleDamageRoutine()
        {
            if (combat != null) combat.HasDoubleDamage = true;
            yield return new WaitForSeconds(doubleDamageDuration);
            if (combat != null) combat.HasDoubleDamage = false;
        }

        private IEnumerator SpeedBoostRoutine()
        {
            if (controller != null) controller.SpeedMultiplier = 1.5f;
            yield return new WaitForSeconds(speedBoostDuration);
            if (controller != null) controller.SpeedMultiplier = 1.0f;
        }

        private IEnumerator MagnetRoutine()
        {
            IsMagnetActive = true;
            yield return new WaitForSeconds(magnetCoinDuration);
            IsMagnetActive = false;
        }
    }
}
