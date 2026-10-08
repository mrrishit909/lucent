# Storyboard

| t (wall-clock s) | Frame | Shared element forward |
|---|---|---|
| 0.0 | Pure white, no caption | - |
| 1.4 | Caption: "A single beam enters" - the incident beam fades in | the same `IncidentBeam` mesh used post-intro |
| 3.4 | Caption: "It hits a prism and separates into spectrum" - `state.t` jumps to the dispersion stage | the same `Spectrum` fan used post-intro |
| 6.2 | Caption: "Follow the blue wavelength through a lens" - `state.t` returns to refraction, the lens replaces the prism | the same `OpticalElement` group |
| 7.8-10.4 | `live.focus` animates 0 to 1: the camera dollies toward the lens's focal point | the same camera, same look-at target |
| 10.4-11.4 | Screen fades to black at the focal point | - |
| 11.6 | Light mask expands from the focal point, revealing the HUD at the reflection stage | the same `--mask` mechanism as every blueprint in this volume, here revealing white-on-white rather than a colored glow |

**Reduced motion** replaces the above with three static captioned frames (Beam, Focus, Laboratory).
