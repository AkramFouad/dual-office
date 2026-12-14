# 3D Games & Blender Pipeline

> Optional Domain Pack for **gemini-proof v2.1** by AKRAM-FOUAD

Use Blender as the default 3D modeling and asset-processing tool for 3D games and assets. Do not hand-write mesh geometry arrays or ship placeholder cubes when real assets can be sourced or scripted.

## 3D Stack & Asset Sources

- **Authoring & Exchange:** Blender (`bpy` scripting) with **glTF 2.0 / GLB** as the default exchange format (FBX only if required by a specific target engine).
- **Web Engines:** Three.js (code-first) or Babylon.js + Vite. Recommended web default: **Three.js + Vite**.
- **Native Engines:** Godot, Unity, or Unreal Engine. Recommended native default: **Godot**.
- **Free Asset Libraries:** Poly Haven (CC0 models/textures/HDRIs), Kenney (CC0 game packs), Quaternius (CC0 low-poly), Mixamo (humanoid rigs/animations; requires Adobe account), Sketchfab (verify per-model license).
- **Optimization & Validation:** `npx @gltf-transform/cli` (Draco / Meshopt compression) and **Khronos glTF Validator**.

## Execution Workflow

1. **Pick the target** (ask only if unclear and costly to reverse).
2. **Write an asset brief in `README.md`:** art style, scale (`1 Blender unit = 1 meter`), triangle/texture/material/file-size budgets, and target FPS.
3. **Search before modeling:** Apply `~/.gemini/gemini-proof-references/toolbox-and-github.md` (templates, loaders, shaders) and check CC0 asset libraries first. Record all third-party assets and licenses in `CREDITS.md`. Model only what cannot be reused or must be bespoke.
4. **Script repeatably in Blender (`bpy`):** Keep the Python build script alongside the `.blend` file. Name all objects, apply transforms, set clean origins, UV-unwrap, use PBR materials (`Principled BSDF`), and stay within polygon budgets. Verify `blender --version` and consult matching API docs (`docs.blender.org/api/current`) rather than guessing.
5. **Run headless:**
   ```bash
   blender -b scene.blend --python-exit-code 1 -P tools/build_asset.py -- --out assets/hero.glb
   ```
   Use `--factory-startup` when no `.blend` exists yet. Parse arguments after `--` via `sys.argv`.
6. **Export GLB:**
   ```python
   bpy.ops.export_scene.gltf(filepath="assets/hero.glb", export_format="GLB")
   ```
   glTF uses `+Y` up (Blender converts automatically); verify orientation inside the engine rather than guessing manual rotations.
7. **Optimize & validate:**
   - Inspect: `npx @gltf-transform/cli inspect assets/hero.glb`
   - Compress via `optimize` (verify flags with `--help`) and fix every Khronos glTF Validator error. Compare metrics against the Step 2 budget.
8. **Verify visually in Blender and in-engine:**
   - Background preview render: `blender -b scene.blend -o //preview_#### -F PNG -f 1` to check scale, orientation, textures, normals, and holes.
   - Load in engine (`GLTFLoader` + `DRACOLoader` in Three.js, or native import in Godot), capture desktop and mobile screenshots, read console errors, and measure load time, file size, draw calls, and triangles (`renderer.info`). Return to Step 7 or 4 if over budget.

## Optional: BlenderMCP (Live Sessions)

- `github.com/ahujasid/blender-mcp` (MIT) enables live viewport inspection and small interactive edits via `uvx blender-mcp` + Blender add-on.
- Ask the user to save `.blend` first and keep live scripts small; prefer headless CLI execution for repeatable exports.

## Fallback Without Local Blender

If Blender or shell access is unavailable, do not pretend it ran. Provide the verified `bpy` script and exact CLI commands, tell the user what outputs to return (`.glb`, preview screenshot, console log), and mark the asset under `Not verified` until inspected. If engine primitives are used instead, label them explicitly as placeholders.
