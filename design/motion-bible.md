# Motion bible

## Easing and durations
- Camera: exponential smoothing (`1 - exp(-dt * 2.6)`).
- Intro: `power1.inOut` throughout; no accelerating/decelerating drama, matching the clinical register of an optics lab rather than a cinematic one.

## Camera rules
- The intro's focus-pull and the post-intro static viewpoint share the same look-at target (the optical element at the origin).

## Scroll mapping
- Wheel over the stage steps one optical phenomenon per gesture (rate-limited 700ms).
- The Angle control is the one continuous drag surface; it is not a navigation control; it is itself an input to the physics (incidence angle, field angle, or polarizer angle depending on the active stage).

## Reduced-motion equivalents
- Intro: three static captioned frames.
- Post-intro: camera lerp becomes an instant snap.

## Purpose audit
Every rendered element maps to a real optics formula's input or output: the beam's color, the element's visibility, the fan's angle (amplified for legibility, documented in `docs/asset-contract.md`), and the one floating number. There is no decorative motion anywhere in this product; the book's "negative space is part of the experience" directive rules it out by design.
