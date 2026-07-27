// PlayerController: First-Person FPS Movement, Controls, Voxel Raycast, Block Break/Place
class PlayerController {
    constructor(camera, domElement, worldManager, inventoryManager, stats, soundManager, THREE) {
        this.camera = camera;
        this.domElement = domElement;
        this.world = worldManager;
        this.inventory = inventoryManager;
        this.stats = stats;
        this.sound = soundManager;
        this.THREE = THREE;

        this.position = new THREE.Vector3(0, 48, 0);
        this.velocity = new THREE.Vector3();
        this.pitch = 0;
        this.yaw = 0;

        this.isGrounded = false;
        this.isFlying = false;
        this.isSprinting = false;
        this.isSneaking = false;

        this.keys = {};
        this.mouseLocked = false;

        this.miningProgress = 0;
        this.targetBlock = null;

        this.initControls();
        this.createSelectionBox();
    }

    initControls() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            if (e.code === 'KeyF' && this.stats.mode === 'CREATIVE') {
                this.isFlying = !this.isFlying;
                this.velocity.set(0, 0, 0);
            }

            // Hotbar selection numbers (1-9)
            if (e.code.startsWith('Digit') && e.code !== 'Digit0') {
                let num = parseInt(e.code.replace('Digit', '')) - 1;
                if (num >= 0 && num < 9) {
                    this.inventory.selectedHotbarIndex = num;
                    if (window.updateUI) window.updateUI();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        this.domElement.addEventListener('click', () => {
            if (!this.mouseLocked && !window.isUIOpen) {
                this.domElement.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.mouseLocked = (document.pointerLockElement === this.domElement);
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.mouseLocked) return;
            const sensitivity = 0.0022;
            this.yaw -= e.movementX * sensitivity;
            this.pitch -= e.movementY * sensitivity;

            const maxPitch = Math.PI / 2 - 0.01;
            this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
        });

        window.addEventListener('mousedown', (e) => {
            if (!this.mouseLocked) return;

            if (e.button === 0) {
                // Left Click: Break Block / Attack
                this.breakTargetBlock();
            } else if (e.button === 2) {
                // Right Click: Place Block / Eat Food
                this.placeBlockOrInteract();
            }
        });
    }

    createSelectionBox() {
        const THREE = this.THREE;
        const geo = new THREE.BoxGeometry(1.01, 1.01, 1.01);
        const edges = new THREE.EdgesGeometry(geo);
        this.selectionMesh = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 }));
        this.selectionMesh.visible = false;
        this.world.scene.add(this.selectionMesh);
    }

    update(dt) {
        // Rotation
        const THREE = this.THREE;
        const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
        this.camera.quaternion.setFromEuler(euler);

        // Movement Direction
        const moveDir = new THREE.Vector3();
        if (this.keys['KeyW']) moveDir.z -= 1;
        if (this.keys['KeyS']) moveDir.z += 1;
        if (this.keys['KeyA']) moveDir.x -= 1;
        if (this.keys['KeyD']) moveDir.x += 1;
        moveDir.normalize();

        moveDir.applyQuaternion(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw));

        this.isSprinting = !!this.keys['ShiftLeft'];
        this.isSneaking = !!this.keys['ControlLeft'];

        let speed = 7.0;
        if (this.isSprinting) speed = 11.0;
        if (this.isSneaking) speed = 3.5;
        if (this.isFlying) speed = 16.0;

        // Apply Horizontal Velocity
        this.velocity.x = moveDir.x * speed;
        this.velocity.z = moveDir.z * speed;

        // Apply Vertical Velocity / Gravity
        if (this.isFlying) {
            this.velocity.y = 0;
            if (this.keys['Space']) this.velocity.y = speed;
            if (this.keys['ShiftLeft']) this.velocity.y = -speed;
        } else {
            if (this.isGrounded && this.keys['Space']) {
                this.velocity.y = 8.5; // Jump
                this.isGrounded = false;
            }
            this.velocity.y -= 24.0 * dt; // Gravity
        }

        // Apply Movement & Collision
        this.position.x += this.velocity.x * dt;
        this.position.z += this.velocity.z * dt;
        this.position.y += this.velocity.y * dt;

        // Simple Ground Collision
        const bx = Math.floor(this.position.x);
        const bz = Math.floor(this.position.z);
        const groundY = Math.floor(this.position.y - 1.6);
        
        const groundBlock = this.world.getBlock(bx, groundY, bz);
        const groundDef = Blocks[groundBlock];

        if (groundDef && groundDef.solid) {
            if (this.velocity.y < 0) {
                this.position.y = groundY + 1 + 1.6;
                this.velocity.y = 0;
                this.isGrounded = true;
            }
        } else {
            this.isGrounded = false;
        }

        this.camera.position.copy(this.position);

        // Raycast for Block Targeting
        this.raycastTarget();

        // Update Stats
        this.stats.update(dt, this.isSprinting && (moveDir.length() > 0));
    }

    raycastTarget() {
        const THREE = this.THREE;
        const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
        const raycaster = new THREE.Raycaster(this.camera.position, dir, 0, 7.0);

        let hit = null;
        let step = 0.1;
        let pos = this.camera.position.clone();

        for (let d = 0; d < 7.0; d += step) {
            pos.addScaledVector(dir, step);
            let wx = Math.floor(pos.x);
            let wy = Math.floor(pos.y);
            let wz = Math.floor(pos.z);

            let bId = this.world.getBlock(wx, wy, wz);
            let bDef = Blocks[bId];

            if (bId !== BlockType.AIR && bDef && bDef.solid) {
                hit = { wx, wy, wz, blockId: bId, point: pos.clone() };
                break;
            }
        }

        if (hit) {
            this.targetBlock = hit;
            this.selectionMesh.position.set(hit.wx + 0.5, hit.wy + 0.5, hit.wz + 0.5);
            this.selectionMesh.visible = true;
        } else {
            this.targetBlock = null;
            this.selectionMesh.visible = false;
        }
    }

    breakTargetBlock() {
        if (!this.targetBlock) return;

        const { wx, wy, wz, blockId } = this.targetBlock;
        const blockDef = Blocks[blockId];

        this.world.setBlock(wx, wy, wz, BlockType.AIR);
        this.sound.playMiningSound(blockDef ? blockDef.sound : 'stone');

        // Drop & Inventory
        if (blockDef && blockDef.drop) {
            this.inventory.addItem({
                id: blockDef.drop,
                name: blockDef.name,
                category: "Block",
                blockId: blockId,
                icon: "📦",
                count: 1
            });
            this.stats.addExp(5, 'mining');
            if (window.updateUI) window.updateUI();
        }
    }

    placeBlockOrInteract() {
        const item = this.inventory.getSelectedItem();

        if (item && item.category === "Food") {
            this.stats.eat(item.heal || 20);
            this.inventory.useSelectedItem();
            if (window.updateUI) window.updateUI();
            return;
        }

        if (!this.targetBlock || !item || item.category !== "Block") return;

        // Place on face normal
        const { wx, wy, wz } = this.targetBlock;
        let pPos = this.camera.position;

        let px = wx;
        let py = wy;
        let pz = wz;

        let dx = pPos.x - (wx + 0.5);
        let dy = pPos.y - (wy + 0.5);
        let dz = pPos.z - (wz + 0.5);

        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > Math.abs(dz)) px += Math.sign(dx);
        else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > Math.abs(dz)) py += Math.sign(dy);
        else pz += Math.sign(dz);

        if (this.world.getBlock(px, py, pz) === BlockType.AIR) {
            this.world.setBlock(px, py, pz, item.blockId || BlockType.DIRT);
            this.sound.playPlaceSound();
            this.inventory.useSelectedItem();
            if (window.updateUI) window.updateUI();
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlayerController;
}
