import * as THREE from 'three';
import { SceneManager } from '../SceneManager';
import { PhysicsManager } from '../PhysicsManager';
import RAPIER from '@dimforge/rapier3d-compat';

export interface BallLandResult {
   multiplier: string;
   payout: number;
   slotIndex: number;
}

// Easy-difficulty multiplier tables (symmetric, left→right) per row count
// N rows → N+1 slots
const MULTIPLIER_TABLES: Record<number, { value: string; multiplier: number }[]> = {
   8: [
      { value: '5.6x', multiplier: 5.6 }, { value: '2.1x', multiplier: 2.1 },
      { value: '1.1x', multiplier: 1.1 }, { value: '1x',   multiplier: 1   },
      { value: '0.5x', multiplier: 0.5 },
      { value: '1x',   multiplier: 1   }, { value: '1.1x', multiplier: 1.1 },
      { value: '2.1x', multiplier: 2.1 }, { value: '5.6x', multiplier: 5.6 },
   ],
   10: [
      { value: '8.9x', multiplier: 8.9 }, { value: '3x',   multiplier: 3   },
      { value: '1.4x', multiplier: 1.4 }, { value: '1.1x', multiplier: 1.1 },
      { value: '1x',   multiplier: 1   }, { value: '0.5x', multiplier: 0.5 },
      { value: '1x',   multiplier: 1   }, { value: '1.1x', multiplier: 1.1 },
      { value: '1.4x', multiplier: 1.4 }, { value: '3x',   multiplier: 3   },
      { value: '8.9x', multiplier: 8.9 },
   ],
   12: [
      { value: '10x',  multiplier: 10  }, { value: '3x',   multiplier: 3   },
      { value: '1.6x', multiplier: 1.6 }, { value: '1.4x', multiplier: 1.4 },
      { value: '1.1x', multiplier: 1.1 }, { value: '1x',   multiplier: 1   },
      { value: '0.5x', multiplier: 0.5 },
      { value: '1x',   multiplier: 1   }, { value: '1.1x', multiplier: 1.1 },
      { value: '1.4x', multiplier: 1.4 }, { value: '1.6x', multiplier: 1.6 },
      { value: '3x',   multiplier: 3   }, { value: '10x',  multiplier: 10  },
   ],
   14: [
      { value: '7.1x', multiplier: 7.1 }, { value: '4x',   multiplier: 4   },
      { value: '1.9x', multiplier: 1.9 }, { value: '1.4x', multiplier: 1.4 },
      { value: '1.3x', multiplier: 1.3 }, { value: '1.1x', multiplier: 1.1 },
      { value: '1x',   multiplier: 1   }, { value: '0.5x', multiplier: 0.5 },
      { value: '1x',   multiplier: 1   }, { value: '1.1x', multiplier: 1.1 },
      { value: '1.3x', multiplier: 1.3 }, { value: '1.4x', multiplier: 1.4 },
      { value: '1.9x', multiplier: 1.9 }, { value: '4x',   multiplier: 4   },
      { value: '7.1x', multiplier: 7.1 },
   ],
   16: [
      { value: '16x',  multiplier: 16  }, { value: '9x',   multiplier: 9   },
      { value: '2x',   multiplier: 2   }, { value: '1.4x', multiplier: 1.4 },
      { value: '1.4x', multiplier: 1.4 }, { value: '1.2x', multiplier: 1.2 },
      { value: '1.1x', multiplier: 1.1 }, { value: '1x',   multiplier: 1   },
      { value: '0.5x', multiplier: 0.5 },
      { value: '1x',   multiplier: 1   }, { value: '1.1x', multiplier: 1.1 },
      { value: '1.2x', multiplier: 1.2 }, { value: '1.4x', multiplier: 1.4 },
      { value: '1.4x', multiplier: 1.4 }, { value: '2x',   multiplier: 2   },
      { value: '9x',   multiplier: 9   }, { value: '16x',  multiplier: 16  },
   ],
};

export class PlinkoGame {
   private manager: SceneManager;
   private physics: PhysicsManager;
   private pegs: THREE.Mesh[] = [];
   private staticBodies: RAPIER.RigidBody[] = [];
   private balls: THREE.Mesh[] = [];
   private currentRows: number = 8;

   // Stored camera bounds so resize can re-apply them
   private cameraBounds: { left: number; right: number; top: number; bottom: number } | null = null;
   private resizeCallback = () => { this.applyCamera(); };

   // Callbacks
   public onBallLand?: (result: BallLandResult) => void;

   constructor(manager: SceneManager, physics: PhysicsManager) {
      this.manager = manager;
      this.physics = physics;

      // Plinko specific lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.3);
      this.manager.scene.add(ambient);

      const spot = new THREE.SpotLight(0x00ffff, 10);
      spot.position.set(0, 20, 10);
      spot.lookAt(0, 0, 0);
      this.manager.scene.add(spot);

      const spot2 = new THREE.SpotLight(0xff00ff, 10);
      spot2.position.set(0, -10, 15);
      spot2.lookAt(0, 0, 0);
      this.manager.scene.add(spot2);

      this.manager.addUpdateable(this.update);
      this.manager.addResizeCallback(this.resizeCallback);
   }

   private applyCamera() {
      if (!this.cameraBounds) return;
      const cam = this.manager.camera;
      if (!(cam instanceof THREE.OrthographicCamera)) return;

      const { left, right, top, bottom } = this.cameraBounds;
      cam.left = left;
      cam.right = right;
      cam.top = top;
      cam.bottom = bottom;
      cam.zoom = 1;
      cam.updateProjectionMatrix();
      cam.position.set(0, (top + bottom) / 2, 10);
      cam.lookAt(0, 0, 0);
   }

   public async buildBoard(rows: number) {
      if (!this.physics.world) await this.physics.init();

      this.currentRows = rows;

      // Cleanup old pegs (dispose geometry and material)
      this.pegs.forEach(peg => {
         this.manager.scene.remove(peg);
         peg.geometry.dispose();
         (peg.material as THREE.Material).dispose();
      });
      this.pegs = [];

      if (this.physics.world) {
         this.staticBodies.forEach(body => {
            if (this.physics.world) this.physics.world.removeRigidBody(body);
         });
      }
      this.staticBodies = [];

      // Add pegs (triangular grid)
      const pegGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.5, 16);
      const pegMat = new THREE.MeshStandardMaterial({
         color: 0xcccccc,
         emissive: 0x222222,
         metalness: 0.8,
         roughness: 0.2,
      });

      for (let r = 0; r < rows; r++) {
         for (let c = 0; c <= r; c++) {
            const peg = new THREE.Mesh(pegGeo, pegMat);
            peg.rotation.x = Math.PI / 2;

            const x = (c - r / 2) * 1.4;
            const y = 8 - r * 1.4;
            peg.position.set(x, y, 0);
            this.manager.scene.add(peg);

            if (this.physics.world) {
               const bodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, 0);
               const body = this.physics.world.createRigidBody(bodyDesc);
               const colliderDesc = RAPIER.ColliderDesc.ball(0.15);
               this.physics.world.createCollider(colliderDesc, body);
               this.staticBodies.push(body);
            }

            this.pegs.push(peg);
         }
      }

      // Camera bounds: board spans from top peg row (y=8) to bottom peg + multiplier zone
      const boardTop = 10;
      const boardBottom = 8 - (rows - 1) * 1.4 - 3;
      const boardWidth = rows * 1.4 + 4;

      this.cameraBounds = {
         left:   -boardWidth / 2,
         right:   boardWidth / 2,
         top:     boardTop,
         bottom:  boardBottom,
      };
      this.applyCamera();
   }

   public dropBall(path: number[]) {
      if (!this.physics.world) return;

      const ball = new THREE.Mesh(
         new THREE.SphereGeometry(0.25, 32, 32),
         new THREE.MeshStandardMaterial({
            color: 0xffcc00,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0xffaa00,
            emissiveIntensity: 0.5,
         })
      );

      const jitterX = (Math.random() - 0.5) * 0.1;
      ball.position.set(jitterX, 9, 0);
      this.manager.scene.add(ball);
      this.balls.push(ball);

      const bodyDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(jitterX, 9, 0);
      const body = this.physics.world.createRigidBody(bodyDesc);
      const colliderDesc = RAPIER.ColliderDesc.ball(0.25).setRestitution(0.6).setFriction(0.1);
      this.physics.world.createCollider(colliderDesc, body);

      ball.userData = { body, path, currentRow: 0, startX: jitterX };

      body.applyImpulse({ x: 0, y: -0.5, z: 0 }, true);
   }

   private update = (_dt: number) => {
      if (this.physics.world) {
         this.physics.step(this.manager.scene);
      }

      this.balls.forEach(ball => {
         const body = ball.userData.body as RAPIER.RigidBody;
         if (!body) return;

         const pos = body.translation();

         const rowHeight = 1.4;
         const startY = 8.7;
         const dist = startY - pos.y;
         const approximateRow = Math.floor(dist / rowHeight);

         const path = ball.userData.path as number[];
         const currentRow = ball.userData.currentRow as number;

         if (approximateRow > currentRow && approximateRow <= path.length) {
            const direction = path[approximateRow - 1];
            const dirX = direction === 1 ? 1 : -1;
            body.applyImpulse({ x: dirX * 0.3, y: -0.15, z: 0 }, true);
            ball.userData.currentRow = approximateRow;
         }

         // Constrain to 2D plane
         const t = body.translation();
         if (Math.abs(t.z) > 0.01) {
            body.setTranslation({ x: t.x, y: t.y, z: 0 }, true);
            const linvel = body.linvel();
            body.setLinvel({ x: linvel.x, y: linvel.y, z: 0 }, true);
         }

         // Check if ball reached multiplier zone
         const bottomPegY = 8 - (this.currentRows - 1) * 1.4;
         const multiplierZoneY = bottomPegY - 1.5;

         if (pos.y < multiplierZoneY && !ball.userData.landCallbackTriggered) {
            ball.userData.landCallbackTriggered = true;

            const numSlots = this.currentRows + 1;
            const slotWidth = 1.4;
            const maxSlotX = (numSlots - 1) * slotWidth / 2;

            let slotIndex = Math.floor((pos.x + maxSlotX) / slotWidth);
            slotIndex = Math.max(0, Math.min(numSlots - 1, slotIndex));

            const table = MULTIPLIER_TABLES[this.currentRows] ?? MULTIPLIER_TABLES[8];
            const multData = table[slotIndex] ?? { value: '1x', multiplier: 1 };

            this.onBallLand?.({ multiplier: multData.value, payout: multData.multiplier, slotIndex });
         }
      });

      // Remove balls that have fallen off the bottom
      for (let i = this.balls.length - 1; i >= 0; i--) {
         const ball = this.balls[i];
         if (ball.position.y < -20) {
            this.manager.scene.remove(ball);
            ball.geometry.dispose();
            (ball.material as THREE.Material).dispose();
            const body = ball.userData.body as RAPIER.RigidBody;
            if (body && this.physics.world) {
               this.physics.world.removeRigidBody(body);
            }
            this.balls.splice(i, 1);
         }
      }
   }

   public dispose() {
      this.manager.removeUpdateable(this.update);
      this.manager.removeResizeCallback(this.resizeCallback);

      this.pegs.forEach(peg => {
         this.manager.scene.remove(peg);
         peg.geometry.dispose();
         (peg.material as THREE.Material).dispose();
      });

      this.balls.forEach(ball => {
         this.manager.scene.remove(ball);
         ball.geometry.dispose();
         (ball.material as THREE.Material).dispose();
         if (ball.userData.body && this.physics.world) {
            this.physics.world.removeRigidBody(ball.userData.body);
         }
      });

      if (this.physics.world) {
         this.staticBodies.forEach(b => this.physics.world?.removeRigidBody(b));
      }
   }
}
