# Asset contract

## prism.glb
Root empty `Prism`. `PrismBody` (glass), `PrismMount` (steel) share one pivot. Shown only at the dispersion stage.

## lens.glb
Root empty `Lens`. `LensGlass`, `LensRing` share one pivot. Shown at every stage except dispersion.

Both assets are procedural primitive composition from `model/build.py`.

## A visual-legibility note
The real spectral spread through a 60-degree prism is a fraction of a degree (`dispersionSpreadDeg(60)` returns about 0.25), far too small to read as a visible fan at this scene scale. The HUD's "Spectral spread" number is the true, unaltered physics value; the rendered fan angle in `Scene.tsx`'s `Spectrum` component is multiplied by a documented `VISUAL_AMPLIFY = 60` constant purely so the fan is visible, never feeding back into the reported measurement. Keeping the two separate (amplify the pixels, never the number) is the rule for any blueprint that needs to dramatize a real but visually tiny effect.
