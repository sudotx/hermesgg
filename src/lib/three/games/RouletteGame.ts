import * as THREE from 'three';
import { SceneManager } from '../SceneManager';

export type SpinState = 'idle' | 'spinning' | 'locked';

export interface SpinResult {
  number: number;
  index: number;
}

export class RouletteGame {
  private manager: SceneManager;
  private wheel: THREE.Group;
  private ball: THREE.Mesh;

  private state: SpinState = 'idle';
  private targetIndex = 0;

  // Animation
  private spinStartTime = 0;
  private readonly spinDuration = 6.0; // seconds
  private oscillationTime = 0;

  // Ball position
  private ballAngle = 0;
  private ballRadius = 4.0;

  // Computed at spin() time — the time-based lerp start and end
  private baseBallAngle = 0;
  private targetBallAngle = 0;

  // Wheel rotation
  private wheelTargetRotation = 0;

  public onSpinEnd?: (result: SpinResult) => void;

  public readonly ROULETTE_NUMBERS = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5,
    24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
  ];

  private readonly RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];

  constructor(manager: SceneManager) {
    this.manager = manager;

    this.wheel = new THREE.Group();

    // Base cylinder
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5, 0.4, 64),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.6, roughness: 0.4 })
    );
    this.wheel.add(base);

    // Inner cone (silver center)
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(3, 0.6, 32),
      new THREE.MeshStandardMaterial({ color: 0xaaaaaa, metalness: 0.9, roughness: 0.2 })
    );
    cone.position.y = 0.2;
    this.wheel.add(cone);

    // Outer gold ring
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(4.5, 0.15, 16, 64),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.2 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    this.wheel.add(ring);

    // 37 colored slot wedges + number sprites
    const slotAngle = (Math.PI * 2) / 37;
    const innerRadius = 3.6;
    const outerRadius = 4.4;

    for (let i = 0; i < 37; i++) {
      const num = this.ROULETTE_NUMBERS[i];
      let color = 0x111111;
      if (num === 0) color = 0x00aa00;
      else if (this.RED_NUMBERS.includes(num)) color = 0xcc1111;

      const slotGeo = new THREE.RingGeometry(innerRadius, outerRadius, 64, 1, i * slotAngle, slotAngle);
      const slotMat = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.3,
        roughness: 0.7,
        side: THREE.DoubleSide,
      });
      const slot = new THREE.Mesh(slotGeo, slotMat);
      slot.position.y = 0.22;
      slot.rotation.x = -Math.PI / 2;
      this.wheel.add(slot);

      // Number sprite
      const numberMat = new THREE.SpriteMaterial({ map: this.createNumberTexture(num.toString(), color) });
      const numberSprite = new THREE.Sprite(numberMat);
      const midAngle = i * slotAngle + slotAngle / 2;
      const midRadius = (innerRadius + outerRadius) / 2;
      numberSprite.position.set(Math.cos(midAngle) * midRadius, 0.26, Math.sin(midAngle) * midRadius);
      numberSprite.scale.set(0.4, 0.4, 1);
      this.wheel.add(numberSprite);
    }

    this.wheel.rotation.x = Math.PI / 6;
    this.manager.scene.add(this.wheel);

    // Ball
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 24, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.3,
        roughness: 0.1,
        emissive: 0xffffff,
        emissiveIntensity: 0.15,
      })
    );
    this.ball.position.set(4.0, 0.3, 0);
    this.manager.scene.add(this.ball);

    // Lighting
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
    dirLight.position.set(5, 8, 5);
    dirLight.lookAt(0, 0, 0);
    this.manager.scene.add(dirLight);

    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.manager.scene.add(ambient);

    // Camera
    if (this.manager.camera instanceof THREE.PerspectiveCamera) {
      this.manager.camera.position.set(0, 7, 10);
      this.manager.camera.lookAt(0, 0, 0);
    }

    this.manager.addUpdateable(this.update);
    this.reset();
  }

  private createNumberTexture(text: string, bgColor: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#' + new THREE.Color(bgColor).getHexString();
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 32, 32);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }

  public reset() {
    this.state = 'idle';
    this.ballAngle = 0;
    this.ballRadius = 4.0;
    this.wheel.rotation.y = 0;
    this.wheelTargetRotation = 0;
    this.updateBallPosition();
  }

  public spin(targetIndex: number) {
    if (this.state === 'spinning') return;
    this.targetIndex = targetIndex;
    this.state = 'spinning';
    this.spinStartTime = performance.now();
    this.oscillationTime = 0;
    this.baseBallAngle = this.ballAngle;
    this.ballRadius = 4.5;

    const TAU = Math.PI * 2;
    const slotAngle = TAU / 37;

    // Ball spins CCW (angle decreases) for 4–5 full rotations
    const ballSpins = 4 + Math.random();

    // After ballSpins CCW rotations from baseBallAngle:
    const ballAngleAfterSpins = this.baseBallAngle - ballSpins * TAU;

    // Wheel will lerp to wheelTargetRotation = -0.5 by the time we finish.
    // The target slot's world angle at that point:
    this.wheelTargetRotation = -0.5;
    const targetWorldAngle = this.wheelTargetRotation + targetIndex * slotAngle;

    // Normalize targetWorldAngle to [0, TAU)
    const normalizedTarget = ((targetWorldAngle % TAU) + TAU) % TAU;

    // Find targetBallAngle: equivalent of targetWorldAngle that is
    // ≤ ballAngleAfterSpins (so the ball continues CCW, never reverses)
    const turnsCompleted = Math.floor(-ballAngleAfterSpins / TAU);
    let T = normalizedTarget - turnsCompleted * TAU;
    if (T > ballAngleAfterSpins) T -= TAU;

    this.targetBallAngle = T;
  }

  /** Ease-out cubic: fast start, smooth deceleration to stop */
  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  private updateBallPosition() {
    const bx = Math.cos(this.ballAngle) * this.ballRadius;
    const bz = Math.sin(this.ballAngle) * this.ballRadius;
    const v = new THREE.Vector3(bx, 0.35, bz);
    v.applyEuler(new THREE.Euler(this.wheel.rotation.x, 0, 0));
    this.ball.position.copy(v);
  }

  private update = (dt: number) => {
    this.oscillationTime += dt;

    if (this.state === 'spinning') {
      const elapsed = (performance.now() - this.spinStartTime) / 1000;
      const progress = Math.min(elapsed / this.spinDuration, 1);
      const eased = this.easeOutCubic(progress);

      // Ball angle: smooth time-based lerp from start to target (always CCW)
      this.ballAngle = this.baseBallAngle + (this.targetBallAngle - this.baseBallAngle) * eased;

      // Ball radius: holds at outer track, then drops into pocket in final 20%
      const radiusProgress = Math.max(0, (progress - 0.8) / 0.2);
      const baseRadius = THREE.MathUtils.lerp(4.5, 3.8, this.easeOutCubic(radiusProgress));
      // Small track oscillation that fades out as ball slows
      const oscillation = Math.sin(this.oscillationTime * 20) * 0.025 * (1 - progress);
      this.ballRadius = baseRadius + oscillation;

      // Wheel slowly drifts (faster lerp so it converges well before ball lands)
      this.wheel.rotation.y = THREE.MathUtils.lerp(
        this.wheel.rotation.y,
        this.wheelTargetRotation,
        dt * 1.5
      );

      if (progress >= 1) {
        // Snap both to exact target to eliminate any lerp residual
        this.wheel.rotation.y = this.wheelTargetRotation;
        const slotAngle = (Math.PI * 2) / 37;
        this.ballAngle = this.wheelTargetRotation + this.targetIndex * slotAngle;
        this.ballRadius = 3.8;
        this.state = 'locked';

        this.onSpinEnd?.({
          number: this.ROULETTE_NUMBERS[this.targetIndex],
          index: this.targetIndex,
        });
      }

    } else if (this.state === 'locked') {
      // Ball tracks the wheel slot as it does a slow ambient rotation
      const slotAngle = (Math.PI * 2) / 37;
      this.wheel.rotation.y += dt * 0.04;
      this.ballAngle = this.wheel.rotation.y + this.targetIndex * slotAngle;
      this.ballRadius = 3.8;
    }

    this.updateBallPosition();
  };

  public getState(): SpinState { return this.state; }

  public getResult(): SpinResult | null {
    if (this.state === 'locked') {
      return { number: this.ROULETTE_NUMBERS[this.targetIndex], index: this.targetIndex };
    }
    return null;
  }

  public dispose() {
    this.manager.removeUpdateable(this.update);
    this.manager.scene.remove(this.wheel);
    this.manager.scene.remove(this.ball);

    this.wheel.children.forEach(child => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material.dispose();
      } else if (child instanceof THREE.Sprite) {
        child.material.map?.dispose();
        child.material.dispose();
      }
    });
    this.ball.geometry.dispose();
    (this.ball.material as THREE.Material).dispose();
  }
}
