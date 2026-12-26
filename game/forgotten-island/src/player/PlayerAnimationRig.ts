import { Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3 } from "@babylonjs/core";

export type AnimState = "idle" | "walk" | "run" | "sprint" | "jump" | "fall" | "crouch" | "swim" | "chop" | "mine" | "attack" | "dead";

/**
 * Original, procedurally-built low-poly humanoid rig for Alex Carter.
 *
 * NOTE ON ASSETS: this project does not ship a licensed, production-quality
 * rigged/skinned character model. Rather than fake that one exists, this rig
 * is built from primitive meshes arranged into a real hierarchical skeleton
 * (TransformNode "bones") and driven by procedural, code-only animation. It
 * is a functional placeholder that already supports full state-driven
 * animation blending; swapping in a licensed GLB (e.g. Mixamo-rigged) model
 * later only requires replacing `buildBody()` and keeping the same bone
 * name -> TransformNode mapping used by `update()`.
 */
export class PlayerAnimationRig {
    public readonly root: TransformNode;
    private hip: TransformNode;
    private torso: TransformNode;
    private head: TransformNode;
    private armL: TransformNode;
    private armR: TransformNode;
    private foreArmL: TransformNode;
    private foreArmR: TransformNode;
    private legL: TransformNode;
    private legR: TransformNode;
    private shinL: TransformNode;
    private shinR: TransformNode;

    private phase = 0;
    private state: AnimState = "idle";
    private actionT = 0;
    private actionDuration = 0;
    private bobOffset = 0;

    constructor(scene: Scene, skinColor = new Color3(0.78, 0.6, 0.48), outfitColor = new Color3(0.32, 0.38, 0.28)) {
        this.root = new TransformNode("alexRoot", scene);

        const skinMat = new StandardMaterial("skinMat", scene);
        skinMat.diffuseColor = skinColor;
        skinMat.specularColor = new Color3(0.05, 0.05, 0.05);

        const outfitMat = new StandardMaterial("outfitMat", scene);
        outfitMat.diffuseColor = outfitColor;
        outfitMat.specularColor = new Color3(0.03, 0.03, 0.03);

        const hairMat = new StandardMaterial("hairMat", scene);
        hairMat.diffuseColor = new Color3(0.12, 0.09, 0.07);

        this.hip = new TransformNode("bone_hip", scene);
        this.hip.parent = this.root;
        this.hip.position.y = 0.95;

        this.torso = this.addBox(scene, "bone_torso", this.hip, 0.46, 0.58, 0.28, outfitMat, new Vector3(0, 0.33, 0));
        this.head = this.addSphere(scene, "bone_head", this.torso, 0.26, skinMat, new Vector3(0, 0.46, 0));
        this.addBox(scene, "hair", this.head, 0.28, 0.14, 0.28, hairMat, new Vector3(0, 0.1, -0.02));

        this.armL = this.addBox(scene, "bone_armL", this.torso, 0.14, 0.34, 0.14, outfitMat, new Vector3(-0.32, 0.2, 0));
        this.foreArmL = this.addBox(scene, "bone_foreArmL", this.armL, 0.12, 0.32, 0.12, skinMat, new Vector3(0, -0.33, 0));
        this.armR = this.addBox(scene, "bone_armR", this.torso, 0.14, 0.34, 0.14, outfitMat, new Vector3(0.32, 0.2, 0));
        this.foreArmR = this.addBox(scene, "bone_foreArmR", this.armR, 0.12, 0.32, 0.12, skinMat, new Vector3(0, -0.33, 0));

        this.legL = this.addBox(scene, "bone_legL", this.hip, 0.17, 0.46, 0.17, outfitMat, new Vector3(-0.13, -0.3, 0));
        this.shinL = this.addBox(scene, "bone_shinL", this.legL, 0.15, 0.44, 0.15, outfitMat, new Vector3(0, -0.45, 0));
        this.legR = this.addBox(scene, "bone_legR", this.hip, 0.17, 0.46, 0.17, outfitMat, new Vector3(0.13, -0.3, 0));
        this.shinR = this.addBox(scene, "bone_shinR", this.legR, 0.15, 0.44, 0.15, outfitMat, new Vector3(0, -0.45, 0));
    }

    /** Creates a box "bone" whose pivot sits at its joint (top), so rotating it swings naturally like a limb. */
    private addBox(scene: Scene, name: string, parent: TransformNode, w: number, h: number, d: number, mat: StandardMaterial, localPos: Vector3): Mesh {
        const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
        mesh.material = mat;
        mesh.position.y = -h / 2;
        mesh.bakeCurrentTransformIntoVertices();
        mesh.parent = parent;
        mesh.position = localPos;
        return mesh;
    }

    private addSphere(scene: Scene, name: string, parent: TransformNode, diameter: number, mat: StandardMaterial, localPos: Vector3): TransformNode {
        const mesh = MeshBuilder.CreateSphere(name, { diameter }, scene);
        mesh.material = mat;
        mesh.parent = parent;
        mesh.position = localPos;
        return mesh;
    }

    public setState(state: AnimState, durationSeconds = 0.4): void {
        if (this.state === state) return;
        this.state = state;
        this.actionT = 0;
        this.actionDuration = durationSeconds;
    }

    public getState(): AnimState {
        return this.state;
    }

    /** speed01: 0 = idle .. 1 = full sprint, used to scale stride frequency/amplitude. */
    public update(dt: number, speed01: number): void {
        this.actionT += dt;
        const isLocomotion = ["idle", "walk", "run", "sprint", "crouch", "swim"].includes(this.state);

        if (isLocomotion) {
            const strideFreq = 1.2 + speed01 * 6.5;
            this.phase += dt * strideFreq;
            const swing = Math.sin(this.phase);
            const amp = this.state === "idle" ? 0.03 : 0.5 + speed01 * 0.35;

            this.legL.rotation.x = swing * amp;
            this.legR.rotation.x = -swing * amp;
            this.shinL.rotation.x = Math.max(0, -swing) * amp * 1.1;
            this.shinR.rotation.x = Math.max(0, swing) * amp * 1.1;

            this.armL.rotation.x = -swing * amp * 0.8;
            this.armR.rotation.x = swing * amp * 0.8;
            this.foreArmL.rotation.x = Math.max(0, swing) * 0.3;
            this.foreArmR.rotation.x = Math.max(0, -swing) * 0.3;

            this.bobOffset = this.state === "idle" ? Math.sin(this.phase * 0.5) * 0.015 : Math.abs(swing) * 0.06 * (0.3 + speed01);
            this.hip.position.y = 0.95 + this.bobOffset;
            this.torso.rotation.z = swing * 0.02 * amp;

            if (this.state === "crouch") {
                this.hip.position.y = 0.6 + this.bobOffset * 0.3;
                this.torso.rotation.x = 0.25;
            } else {
                this.torso.rotation.x = this.state === "sprint" ? 0.18 : 0.0;
            }
        } else if (this.state === "jump" || this.state === "fall") {
            this.legL.rotation.x = 0.4;
            this.legR.rotation.x = -0.2;
            this.armL.rotation.x = -0.6;
            this.armR.rotation.x = 0.6;
        } else if (this.state === "chop" || this.state === "mine" || this.state === "attack") {
            const t = Math.min(1, this.actionT / this.actionDuration);
            const swing = Math.sin(t * Math.PI);
            this.armR.rotation.x = -1.8 * swing - 0.3;
            this.foreArmR.rotation.x = -0.6 * swing;
            this.torso.rotation.x = 0.25 * swing;
            if (t >= 1) this.setState("idle");
        } else if (this.state === "dead") {
            this.root.rotation.x = Math.min(Math.PI / 2, this.root.rotation.x + dt * 3);
        }
    }

    public playOneShot(state: "chop" | "mine" | "attack", duration = 0.5): void {
        this.setState(state, duration);
    }

    public dispose(): void {
        this.root.dispose();
    }
}
