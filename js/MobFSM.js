// Finite State Machine (FSM) AI for Passive, Hostile, and Boss Mobs
const MobState = {
    IDLE: 'IDLE',
    PATROL: 'PATROL',
    ATTACK: 'ATTACK',
    ESCAPE: 'ESCAPE',
    SLEEP: 'SLEEP'
};

class Mob {
    constructor(id, name, type, maxHealth, damage, speed, mesh) {
        this.id = id;
        this.name = name;
        this.type = type; // 'PASSIVE', 'HOSTILE', 'BOSS'
        this.health = maxHealth;
        this.maxHealth = maxHealth;
        this.damage = damage;
        this.speed = speed;
        this.mesh = mesh;

        this.state = MobState.IDLE;
        this.stateTimer = 0;
        this.targetPos = null;
        this.attackCooldown = 0;
    }

    update(dt, playerPos, onAttackPlayer) {
        this.stateTimer -= dt;
        this.attackCooldown -= dt;

        if (!this.mesh) return;

        const distToPlayer = this.mesh.position.distanceTo(playerPos);

        // FSM Transitions
        if (this.type === 'HOSTILE' || this.type === 'BOSS') {
            if (distToPlayer < 18) {
                this.state = MobState.ATTACK;
            } else if (this.state === MobState.ATTACK && distToPlayer >= 25) {
                this.state = MobState.PATROL;
            }
        } else if (this.type === 'PASSIVE') {
            if (this.health < this.maxHealth && distToPlayer < 10) {
                this.state = MobState.ESCAPE;
            }
        }

        // State Behaviors
        switch (this.state) {
            case MobState.IDLE:
                if (this.stateTimer <= 0) {
                    this.state = MobState.PATROL;
                    this.stateTimer = 4 + Math.random() * 4;
                    this.targetPos = this.mesh.position.clone().add({
                        x: (Math.random() - 0.5) * 16,
                        y: 0,
                        z: (Math.random() - 0.5) * 16
                    });
                }
                break;

            case MobState.PATROL:
                if (this.targetPos) {
                    let dir = this.targetPos.clone().sub(this.mesh.position);
                    dir.y = 0;
                    if (dir.length() > 0.5) {
                        dir.normalize();
                        this.mesh.position.addScaledVector(dir, this.speed * dt);
                        this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
                    } else {
                        this.state = MobState.IDLE;
                        this.stateTimer = 3;
                    }
                }
                break;

            case MobState.ATTACK:
                let attackDir = playerPos.clone().sub(this.mesh.position);
                attackDir.y = 0;
                if (attackDir.length() > 1.8) {
                    attackDir.normalize();
                    this.mesh.position.addScaledVector(attackDir, (this.speed * 1.4) * dt);
                    this.mesh.rotation.y = Math.atan2(attackDir.x, attackDir.z);
                } else {
                    if (this.attackCooldown <= 0) {
                        if (onAttackPlayer) onAttackPlayer(this.damage);
                        this.attackCooldown = 1.2;
                    }
                }
                break;

            case MobState.ESCAPE:
                let fleeDir = this.mesh.position.clone().sub(playerPos);
                fleeDir.y = 0;
                if (fleeDir.length() < 20) {
                    fleeDir.normalize();
                    this.mesh.position.addScaledVector(fleeDir, (this.speed * 1.6) * dt);
                    this.mesh.rotation.y = Math.atan2(fleeDir.x, fleeDir.z);
                } else {
                    this.state = MobState.IDLE;
                }
                break;
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        return this.health <= 0;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MobState, Mob };
}
