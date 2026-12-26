# THE FORGOTTEN ISLAND — Asset Manifest

Every "asset" in this build is **original and generated at runtime by code**
— procedural geometry, procedural canvas textures, and synthesized audio.
Nothing was downloaded from an external model/texture/audio library (this
sandbox's network allowlist does not include any asset CDN, and no
pre-existing licensed art was available), so rather than fake placeholders
or broken links, every system below has a real, working, honestly-labelled
procedural implementation. This file tracks exactly what is procedural vs.
what a production pass should replace.

## Characters

| Asset | Status | Notes |
|---|---|---|
| Alex Carter (player) | **Procedural placeholder** | Built in `src/player/PlayerAnimationRig.ts` from primitive meshes arranged into a real hierarchical "bone" structure (TransformNodes), driven by code-only procedural animation (idle/walk/run/sprint/crouch/swim/jump/fall/chop/mine/attack). The two reference images supplied by the user were commercial/licensed character renders (not reproduced); this rig is an original low-poly design only loosely inspired by "athletic survivor" / "practical tactical outfit" archetypes. **Production replacement**: a licensed or commissioned rigged/skinned humanoid (e.g. Mixamo-rigged GLB) dropped in via `@babylonjs/loaders`, keeping the same state-machine API in `PlayerController`. |
| Sarah (companion) | **Not yet built** | Planned for the Chapter 4 content milestone. |
| Enemies / Guardian | **Not yet built** | Planned for the combat/endgame milestones. |

## Environment art

| Asset | Status | Notes |
|---|---|---|
| Island terrain mesh | **Procedural** | `IslandHeightmap` (seeded value/fbm noise) + custom `VertexData` mesh in `TerrainSystem`. |
| Terrain textures (sand/grass/rock/peak-rock/wet-sand/mud/bark) | **Procedural canvas textures** | `ProceduralTextures.ts` draws multi-layer speckled patterns at runtime (no repeating single-colour tiles). Production pass: replace with licensed/authored PBR texture sets (albedo+normal+roughness+AO) per `PART 3` of the brief. |
| Ocean | **Babylon built-in `WaterMaterial`** | Real engine feature (reflections, waves, Fresnel colour blend), not a placeholder — this is a legitimate production-quality technique already. |
| Sky | **Babylon built-in `SkyMaterial`** | Procedural atmospheric scattering, likewise a real production technique. |
| Trees / bushes / grass | **Procedural geometry** | Built from primitives (cylinders, spheres, planes) in `VegetationSystem.ts` / `ResourceNodeSystem.ts`, textured with a custom bark/leaf atlas canvas texture. Production pass: authored/licensed tree models with proper LOD billboards. |
| Buildings (foundation/wall/campfire) | **Procedural geometry** | Simple primitive boxes/cylinder with solid colour materials in `BuildingManager.ts` / `Campfire.ts`. Production pass: authored modular building kit meshes. |

## Audio

**No licensed recorded SFX or composed music tracks are included.** Every
sound in the game — footsteps per surface, chopping, mining, breaking,
crafting, pickups, UI clicks, splashes, thunder, looping ocean/wind/insect
ambience, and the adaptive music pad — is synthesized at runtime from
oscillators and filtered noise in `src/audio/AudioManager.ts`. This keeps
the game fully playable with real audio feedback for every interaction
instead of silence or fake asset references, but it is explicitly a
placeholder layer pending a production audio pass (licensed one-shot SFX
library + a composed adaptive score per `PART 9` of the brief).

## Icons / UI art

Item and UI icons currently use Unicode emoji glyphs as lightweight,
always-available stand-ins (`ItemDatabase.ts`, `RecipeDatabase.ts`,
`BuildingManager.ts`). Production pass: a licensed/commissioned icon set.

## Licensing note on the two user-supplied reference images

The images attached to the original request appear to depict existing
commercial characters/products (one resembling Nathan Drake from
*Uncharted*, the other a licensed collectible figure). Per the user's
explicit direction, they were used only as very general mood/archetype
references (athletic male survivor; practical tactical-survivor female) and
were **not** reproduced, traced, or used as direct generation input for any
asset in this project.
