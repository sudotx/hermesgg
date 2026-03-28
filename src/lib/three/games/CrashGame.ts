import * as THREE from 'three';
import { SceneManager } from '../SceneManager';

export type CrashGameState = 'idle' | 'running' | 'crashed';

export interface CrashGameConfig {
    houseEdge?: number;
    maxMultiplier?: number;
    growthSpeed?: number;
}

export class CrashGame {
    private manager: SceneManager;
    private line: THREE.Line;
    private rocket: THREE.Sprite;

    // Buffer geometry for efficient updates
    private maxPoints: number = 2000;
    private positions: Float32Array;
    private pointCount: number = 0;

    // Particles for explosion
    private particles: THREE.Points;
    private particleVelocities: THREE.Vector3[] = [];
    private explosionTime: number = 0;

    // Axes and grid
    private axisLines: THREE.LineSegments | null = null;
    private gridLines: THREE.LineSegments | null = null;
    private readonly gridLevels = [1, 2, 3, 5, 10, 20, 50, 100];

    // Game state
    private state: CrashGameState = 'idle';
    private startTime: number = 0;
    private crashPoint: number = 1.0;
    private currentMultiplier: number = 1.0;
    private growthSpeed: number;
    private houseEdge: number;
    private maxMultiplier: number;

    // Dynamic camera state (1 world unit = 1 second on X, 1 world unit = 1x on Y)
    private visibleTimeMax: number = 10;
    private visibleMultMax: number = 3;
    private containerAspect: number = 16 / 9;

    // Crash anticipation
    private anticipationActive: boolean = false;
    private shakeOffset: THREE.Vector3 = new THREE.Vector3();

    // Callbacks
    public onCrash?: () => void;
    public onMultiplier?: (mult: number) => void;
    public onStateChange?: (state: CrashGameState) => void;
    public onCameraUpdate?: (top: number, bottom: number) => void;

    // Arrow function so the stored reference always has correct `this`
    private resizeCallback = () => { this.applyCamera(); };

    constructor(manager: SceneManager, config: CrashGameConfig = {}) {
        this.manager = manager;
        this.houseEdge = config.houseEdge ?? 0.01;
        this.maxMultiplier = config.maxMultiplier ?? 100;
        this.growthSpeed = config.growthSpeed ?? 0.08;

        // Exponential curve line with pre-allocated buffer
        this.positions = new Float32Array(this.maxPoints * 3);
        const lineMat = new THREE.LineBasicMaterial({
            color: 0x00ffcc,
            linewidth: 2,
        });
        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        lineGeo.setDrawRange(0, 0);
        this.line = new THREE.Line(lineGeo, lineMat);
        this.line.frustumCulled = false;
        this.manager.scene.add(this.line);

        // Rocket Sprite with procedural texture
        const rocketTexture = this.createRocketTexture();
        const rocketMat = new THREE.SpriteMaterial({
            map: rocketTexture,
            color: 0xffffff,
        });
        this.rocket = new THREE.Sprite(rocketMat);
        this.rocket.scale.set(0.8, 0.8, 1);
        this.rocket.position.set(0, 1, 0);
        this.manager.scene.add(this.rocket);

        // Explosion Particles
        const particleCount = 150;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(particleCount * 3);
        const pColors = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            pPos[i * 3] = 0;
            pPos[i * 3 + 1] = 0;
            pPos[i * 3 + 2] = 0;

            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1.5;
            this.particleVelocities.push(new THREE.Vector3(
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                (Math.random() - 0.5) * 1.5
            ));

            const color = new THREE.Color();
            const r = Math.random();
            if (r > 0.6) color.setHex(0xffaa00);
            else if (r > 0.3) color.setHex(0xff5500);
            else color.setHex(0xff0000);

            pColors[i * 3] = color.r;
            pColors[i * 3 + 1] = color.g;
            pColors[i * 3 + 2] = color.b;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

        const pMat = new THREE.PointsMaterial({
            size: 0.15,
            vertexColors: true,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        this.particles = new THREE.Points(pGeo, pMat);
        this.manager.scene.add(this.particles);

        // Axes: vertical at x=0, horizontal baseline at y=1
        const axisVerts = new Float32Array([
            0, 0.5,  0,   0, 200, 0,   // vertical line at x=0
           -1, 1,    0, 200,   1, 0,   // horizontal baseline at multiplier=1x
        ]);
        const axisGeo = new THREE.BufferGeometry();
        axisGeo.setAttribute('position', new THREE.BufferAttribute(axisVerts, 3));
        this.axisLines = new THREE.LineSegments(
            axisGeo,
            new THREE.LineBasicMaterial({ color: 0x3a3a4a, transparent: true, opacity: 0.7 })
        );
        this.axisLines.frustumCulled = false;
        this.manager.scene.add(this.axisLines);

        // Register update loop and resize callback
        this.manager.addUpdateable(this.update);
        this.manager.addResizeCallback(this.resizeCallback);

        this.reset();
    }

    private createRocketTexture(): THREE.CanvasTexture {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            ctx.translate(32, 32);
            ctx.rotate(-Math.PI / 4);

            // Main body
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            // Nose cone
            ctx.fillStyle = '#ff4444';
            ctx.beginPath();
            ctx.moveTo(15, 0);
            ctx.lineTo(28, 0);
            ctx.lineTo(15, 5);
            ctx.lineTo(15, -5);
            ctx.closePath();
            ctx.fill();

            // Fins
            ctx.fillStyle = '#ff6600';
            ctx.beginPath();
            ctx.moveTo(-10, 5);
            ctx.lineTo(-20, 12);
            ctx.lineTo(-5, 5);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-10, -5);
            ctx.lineTo(-20, -12);
            ctx.lineTo(-5, -5);
            ctx.fill();

            // Engine glow
            ctx.fillStyle = '#ffaa00';
            ctx.beginPath();
            ctx.arc(-18, 0, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // Direct data coordinates: 1 world unit = 1 second, 1 world unit = 1x multiplier
    private timeToWorld(time: number, multiplier: number): THREE.Vector3 {
        return new THREE.Vector3(time, multiplier, 0);
    }

    private applyCamera() {
        const cam = this.manager.camera;
        if (!(cam instanceof THREE.OrthographicCamera)) return;

        const el = this.manager.renderer.domElement.parentElement;
        if (el && el.clientWidth > 0 && el.clientHeight > 0) {
            this.containerAspect = el.clientWidth / el.clientHeight;
        }

        // Base bounds in data space
        let left = -0.5;
        let right = this.visibleTimeMax + 2;
        let bottom = 0.8;
        let top = this.visibleMultMax + 0.5;

        // Expand narrower dimension to match container aspect ratio
        const dataAspect = (right - left) / (top - bottom);
        if (dataAspect < this.containerAspect) {
            const extra = (this.containerAspect * (top - bottom) - (right - left)) / 2;
            left -= extra;
            right += extra;
        } else {
            const extra = ((right - left) / this.containerAspect - (top - bottom)) / 2;
            bottom -= extra;
            top += extra;
        }

        cam.left = left;
        cam.right = right;
        cam.bottom = bottom;
        cam.top = top;
        cam.zoom = 1;
        cam.updateProjectionMatrix();

        const cx = (left + right) / 2;
        const cy = (bottom + top) / 2;
        cam.position.set(cx, cy, 10);
        cam.lookAt(cx, cy, 0);

        this.onCameraUpdate?.(top, bottom);
    }

    private rebuildGrid() {
        if (this.gridLines) {
            this.manager.scene.remove(this.gridLines);
            this.gridLines.geometry.dispose();
            (this.gridLines.material as THREE.Material).dispose();
            this.gridLines = null;
        }

        const levels = this.gridLevels.filter(v => v >= 1 && v <= this.visibleMultMax * 1.1);
        const verts: number[] = [];
        for (const level of levels) {
            verts.push(-1, level, 0,  this.visibleTimeMax + 4, level, 0);
        }
        if (verts.length === 0) return;

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
        this.gridLines = new THREE.LineSegments(
            geo,
            new THREE.LineDashedMaterial({
                color: 0x252535,
                dashSize: 0.3,
                gapSize: 0.2,
                transparent: true,
                opacity: 0.8,
            })
        );
        this.gridLines.computeLineDistances();
        this.gridLines.frustumCulled = false;
        this.manager.scene.add(this.gridLines);
    }

    public reset() {
        this.state = 'idle';
        this.pointCount = 0;
        this.line.geometry.setDrawRange(0, 0);
        this.line.geometry.attributes.position.needsUpdate = true;

        this.rocket.position.set(0, 1, 0);
        this.rocket.visible = true;
        this.rocket.material.color.setHex(0xffffff);
        this.rocket.material.opacity = 1;
        this.rocket.material.rotation = Math.PI / 4;

        // Reset particles
        this.explosionTime = 0;
        (this.particles.material as THREE.PointsMaterial).opacity = 0;

        // Reset line color
        if (this.line.material instanceof THREE.LineBasicMaterial) {
            this.line.material.color.setHex(0x00ffcc);
        }

        this.anticipationActive = false;
        this.shakeOffset.set(0, 0, 0);

        // Reset dynamic camera state
        this.visibleTimeMax = 10;
        this.visibleMultMax = 3;
        this.applyCamera();
        this.rebuildGrid();
    }

    public start() {
        const r = Math.random();
        const instantCrash = Math.random() < this.houseEdge;

        if (instantCrash) {
            this.crashPoint = 1.0;
        } else {
            const rawCrash = 1 / (1 - r);
            this.crashPoint = Math.max(1.01, Math.min(rawCrash * 0.99, this.maxMultiplier));
        }

        this.currentMultiplier = 1.0;
        this.startTime = performance.now();
        this.state = 'running';
        this.pointCount = 0;
        this.anticipationActive = false;

        this.onStateChange?.('running');

        // Add starting point at chart origin
        this.addPoint(0, 1.0);
    }

    // Arrow function to preserve `this` when passed to addUpdateable
    public update = (dt: number) => {
        if (this.state === 'running') {
            const elapsed = (performance.now() - this.startTime) / 1000;

            // Exponential growth: multiplier = e^(k * time)
            this.currentMultiplier = Math.exp(this.growthSpeed * elapsed);

            // Check for crash
            if (this.currentMultiplier >= this.crashPoint) {
                this.currentMultiplier = this.crashPoint;
                this.triggerCrash();
                return;
            }

            // Dynamic camera: always keep rocket visible
            const prevTimeMax = this.visibleTimeMax;
            const prevMultMax = this.visibleMultMax;
            this.visibleTimeMax = Math.max(10, elapsed + 2);
            this.visibleMultMax = Math.max(3, this.currentMultiplier * 1.25);
            if (
                this.visibleTimeMax !== prevTimeMax ||
                Math.abs(this.visibleMultMax - prevMultMax) > 0.05
            ) {
                this.applyCamera();
                const newCount = this.gridLevels.filter(v => v <= this.visibleMultMax * 1.1).length;
                const oldCount = this.gridLevels.filter(v => v <= prevMultMax * 1.1).length;
                if (newCount !== oldCount) this.rebuildGrid();
            }

            // Add point to curve (~60 points per second max)
            const timeStep = 1 / 60;
            if (this.pointCount === 0 || elapsed >= this.pointCount * timeStep) {
                this.addPoint(elapsed, this.currentMultiplier);
            }

            // Crash anticipation at 85% of crash point
            if (!this.anticipationActive && this.currentMultiplier >= this.crashPoint * 0.85) {
                this.anticipationActive = true;
            }

            // Update rocket position with lerp for smoothness
            const targetPos = this.timeToWorld(elapsed, this.currentMultiplier);
            this.rocket.position.lerp(targetPos, 0.2);

            // Update rocket rotation to face direction of travel
            this.updateRocketRotation();

            // Shake during anticipation
            if (this.anticipationActive) {
                const intensity = 0.02 + (this.currentMultiplier / this.crashPoint - 0.85) * 0.15;
                this.shakeOffset.set(
                    (Math.random() - 0.5) * intensity,
                    (Math.random() - 0.5) * intensity,
                    0
                );
                this.rocket.position.add(this.shakeOffset);

                // Flicker line color
                const mat = this.line.material as THREE.LineBasicMaterial;
                mat.color.setHex(Math.random() > 0.7 ? 0xff6600 : 0x00ffcc);
            }

            this.onMultiplier?.(this.currentMultiplier);

        } else if (this.state === 'crashed') {
            this.explosionTime += dt;

            const positions = this.particles.geometry.attributes.position.array as Float32Array;
            for (let i = 0; i < this.particleVelocities.length; i++) {
                positions[i * 3]     += this.particleVelocities[i].x * dt;
                positions[i * 3 + 1] += this.particleVelocities[i].y * dt;
                positions[i * 3 + 2] += this.particleVelocities[i].z * dt;
                this.particleVelocities[i].multiplyScalar(0.97);
            }
            this.particles.geometry.attributes.position.needsUpdate = true;

            const mat = this.particles.material as THREE.PointsMaterial;
            mat.opacity = Math.max(0, 1 - (this.explosionTime / 2.0));
        }
    }

    private addPoint(time: number, multiplier: number) {
        if (this.pointCount >= this.maxPoints) return;

        const worldPos = this.timeToWorld(time, multiplier);
        this.positions[this.pointCount * 3]     = worldPos.x;
        this.positions[this.pointCount * 3 + 1] = worldPos.y;
        this.positions[this.pointCount * 3 + 2] = worldPos.z;

        this.pointCount++;
        this.line.geometry.setDrawRange(0, this.pointCount);
        this.line.geometry.attributes.position.needsUpdate = true;
    }

    private getCurrentWorldPosition(): THREE.Vector3 {
        const elapsed = (performance.now() - this.startTime) / 1000;
        return this.timeToWorld(elapsed, this.currentMultiplier);
    }

    private updateRocketRotation() {
        if (this.pointCount < 2) {
            this.rocket.material.rotation = Math.PI / 4;
            return;
        }

        const i = this.pointCount - 1;
        const dx = this.positions[i * 3]     - this.positions[(i - 1) * 3];
        const dy = this.positions[i * 3 + 1] - this.positions[(i - 1) * 3 + 1];
        const angle = Math.atan2(dy, dx);
        this.rocket.material.rotation = angle - Math.PI / 4;
    }

    private triggerCrash() {
        this.state = 'crashed';
        this.onStateChange?.('crashed');
        this.onMultiplier?.(this.crashPoint);

        this.rocket.visible = false;

        this.explosionTime = 0;
        const positions = this.particles.geometry.attributes.position.array as Float32Array;
        const rocketPos = this.getCurrentWorldPosition();

        for (let i = 0; i < this.particleVelocities.length; i++) {
            positions[i * 3]     = rocketPos.x;
            positions[i * 3 + 1] = rocketPos.y;
            positions[i * 3 + 2] = rocketPos.z;

            const speed = Math.random() * 3 + 1.5;
            this.particleVelocities[i].normalize().multiplyScalar(speed);
        }
        this.particles.geometry.attributes.position.needsUpdate = true;
        (this.particles.material as THREE.PointsMaterial).opacity = 1;

        if (this.line.material instanceof THREE.LineBasicMaterial) {
            this.line.material.color.setHex(0xff0000);
        }

        this.onCrash?.();
    }

    public getState(): CrashGameState { return this.state; }
    public getMultiplier(): number { return this.currentMultiplier; }
    public getCrashPoint(): number { return this.crashPoint; }

    public dispose() {
        this.manager.removeUpdateable(this.update);
        this.manager.removeResizeCallback(this.resizeCallback);

        this.manager.scene.remove(this.line);
        this.manager.scene.remove(this.rocket);
        this.manager.scene.remove(this.particles);

        this.line.geometry.dispose();
        (this.line.material as THREE.Material).dispose();
        (this.rocket.material as THREE.SpriteMaterial).map?.dispose();
        (this.rocket.material as THREE.SpriteMaterial).dispose();
        this.particles.geometry.dispose();
        (this.particles.material as THREE.Material).dispose();

        if (this.axisLines) {
            this.manager.scene.remove(this.axisLines);
            this.axisLines.geometry.dispose();
            (this.axisLines.material as THREE.Material).dispose();
        }
        if (this.gridLines) {
            this.manager.scene.remove(this.gridLines);
            this.gridLines.geometry.dispose();
            (this.gridLines.material as THREE.Material).dispose();
        }
    }
}
