"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { dispersionSpreadDeg, stageAt } from "@lucent/domain";
import type { Data } from "../data";
import { base } from "../data";
import { live, state, useStore } from "../store";

// Palette: Optical White #FBFBF7, Void #070707, Prism Cyan #00D9FF, Spectrum Red #FF3855, Spectrum Gold #FFC942, Spectrum Violet #7B61FF, Glass #DDECF0.
const rad = (d: number) => (d * Math.PI) / 180;
const beamVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const beamFrag = `uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
void main(){ float edge = 1.0 - smoothstep(0.3, 0.5, abs(vUv.y - 0.5)); gl_FragColor = vec4(uColor, edge * uOpacity); }`;

function Beam({ color, from, to, opacity = 1 }: { color: string; from: [number, number, number]; to: [number, number, number]; opacity?: number }) {
  const geo = useMemo(() => {
    const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), len = dir.length();
    const g = new THREE.PlaneGeometry(len, 0.04);
    g.rotateZ(Math.atan2(dir.y, dir.x));
    g.translate((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
    return g;
  }, [from, to]);
  // Normal (not additive) blending: this project's background is Optical White, and additive blending onto white
  // washes every beam color out to white instead of showing it.
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: beamVert, fragmentShader: beamFrag, uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } } }), [color, opacity]);
  return <mesh geometry={geo} material={mat} />;
}

function OpticalElement() {
  const prism = useLoader(GLTFLoader, `${base}/models/prism.glb`);
  const lens = useLoader(GLTFLoader, `${base}/models/lens.glb`);
  const prismScene = useMemo(() => prism.scene.clone(true), [prism]);
  const lensScene = useMemo(() => lens.scene.clone(true), [lens]);
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const stage = stageAt(state.t);
    const isPrism = stage === "dispersion";
    ref.current.children.forEach((c, i) => { c.visible = i === 0 ? isPrism : !isPrism; });
  });
  return (
    <group ref={ref} rotation={[0, 0.3, 0]} scale={1.3}>
      <primitive object={prismScene} />
      <primitive object={lensScene} />
    </group>
  );
}

function Spectrum({ data }: { data: Data }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { if (ref.current) ref.current.visible = stageAt(state.t) === "dispersion"; });
  const spread = dispersionSpreadDeg(60);
  // The true spread (a fraction of a degree) is too small to read visually at this scale; the fan angle below
  // is amplified 60x purely for legibility. The reported measurement (docs/architecture.md) stays the real number.
  const VISUAL_AMPLIFY = 60;
  return (
    <group ref={ref}>
      {data.wavelengths.map((w, i) => {
        const bend = rad(spread * VISUAL_AMPLIFY * (i - (data.wavelengths.length - 1) / 2));
        return <Beam key={w.id} color={w.colorHex} from={[0, 0, 0]} to={[2.2, Math.sin(bend) * 2.2 - 0.4, 0]} opacity={0.9} />;
      })}
    </group>
  );
}

function IncidentBeam() {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { if (ref.current) ref.current.visible = stageAt(state.t) !== "dispersion"; });
  return <group ref={ref}><Beam color="#00D9FF" from={[-3.2, 0.9, 0]} to={[0, 0, 0]} /></group>;
}

function Rig() {
  const { camera } = useThree(), want = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = state;
    if (!s.introDone) want.set(-2 + live.focus * 2, 0.5 - live.focus * 0.5, 4 - live.focus * 2);
    else want.set(0, 0.6, 4.2);
    const k = s.reduced ? 1 : 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(want, k); (camera as THREE.PerspectiveCamera).lookAt(0, 0, 0);
  });
  return null;
}

function Lifecycle() {
  const { setFrameloop, gl } = useThree();
  useEffect(() => {
    const vis = () => setFrameloop(document.hidden ? "never" : "always");
    const lost = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", vis); gl.domElement.addEventListener("webglcontextlost", lost);
    return () => { document.removeEventListener("visibilitychange", vis); gl.domElement.removeEventListener("webglcontextlost", lost); };
  }, [setFrameloop, gl]);
  return null;
}

declare global { interface Window { __lucentData?: Data; __lucentStats?: () => unknown } }
function Stats() {
  const gl = useThree((s) => s.gl);
  useEffect(() => { window.__lucentStats = () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }); }, [gl]);
  return null;
}

export default function Scene({ data }: { data: Data }) {
  useStore();
  window.__lucentData = data;
  return (
    <Canvas className="stage" data-testid="stage" dpr={[1, 1.5]} camera={{ fov: 42, near: 0.1, far: 50, position: [0, 0.6, 4.2] }} gl={{ antialias: false, powerPreference: "high-performance" }} onCreated={({ gl }) => gl.setClearColor("#FBFBF7")}>
      <ambientLight intensity={0.8} color="#DDECF0" /><directionalLight position={[2, 3, 3]} intensity={1} color="#FBFBF7" />
      <Rig /><IncidentBeam /><OpticalElement /><Spectrum data={data} /><Lifecycle /><Stats />
    </Canvas>
  );
}
