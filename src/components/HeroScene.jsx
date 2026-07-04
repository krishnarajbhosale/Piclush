import { Suspense, Component, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Text3D,
  Float,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  useFBO,
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import fontData from "../assets/baloo2-extrabold.typeface.json";

/* ================================================================
   PICLUSH HERO — "LIVING WORDMARK" with letter-by-letter reveal
   A 3D `.piclush` lockup: extruded glass wordmark (real Baloo 2
   ExtraBold, bundled typeface.json — zero runtime font fetch) + the
   brand's pink dot as a glowing energy source emitting a particle
   stream. On load, the letters cascade in left→right out of the dot;
   the assembled word rests at EXACTLY the same place as before
   (centering is computed once from the rest layout and frozen —
   never recomputed per frame, so the word cannot drift).

   TUNING KNOBS (change these, nothing else needed):
   - `variant` prop        : 'glass' | 'chrome' — wordmark material A/B
                             (low-end / touch devices auto-downgrade to chrome)
   - `bloom` prop          : bloom intensity (default 0.9; higher = more neon)
   - `streamDensity` prop  : particle count in the dot's stream (default 400)
   - DOT_POSITION below    : dot position relative to the wordmark origin
                             (origin = baseline-left of the "p")
   - Reveal timing         : DOT_HEAD_START / LETTER_DURATION / STAGGER_*

   Font: src/assets/baloo2-extrabold.typeface.json — regenerate or
   swap via `node scripts/convert-font.mjs <font.ttf> src/assets/baloo2-extrabold.typeface.json piclush`.
   ================================================================ */

const WORD = "piclush";
const SIZE = 1.1;
const GLYPH_SCALE = SIZE / fontData.resolution;
const LETTERS = [...WORD];
/* natural typographic x-advance of each glyph — identical layout to what a
   single <Text3D>piclush</Text3D> produces, so the assembled word's bounds
   match the old single-mesh wordmark exactly */
const LETTER_X = (() => {
  let x = 0;
  return LETTERS.map((ch) => {
    const o = x;
    x += fontData.glyphs[ch].ha * GLYPH_SCALE;
    return o;
  });
})();

const DOT_POSITION = [-0.36, 0.16, 0]; // relative to wordmark origin (baseline-left of "p")
const STREAM_TRAVEL = 5.4; // how far (+x) stream particles fly before recycling
const CENTER_BIAS_X = 0.18; // shifts optical center right so the dot balances the lockup

/* reveal timing (seconds) */
const DOT_HEAD_START = 0.15; // dot pops in first, letters follow
const LETTER_DURATION = 0.45; // each letter's own tween
const STAGGER_DESKTOP = 0.09;
const STAGGER_MOBILE = 0.07;
const ENTER_SCALE = 0.55;
const ENTER_Y = -0.35;
const ENTER_Z = -0.3;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const outCubic = (p) => 1 - Math.pow(1 - p, 3);
const outBack = (p) => {
  const c1 = 1.70158;
  return 1 + (c1 + 1) * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};

/* ================================================================
   PICLUSH HERO — helpers & dot (drop-in replacement)
   Replaces the same block in HeroScene.jsx. Same scope, no new features.

   Assumes these already exist elsewhere in the file (unchanged):
     import * as THREE from "three";
     import { useMemo, useEffect, useState, useRef } from "react";
     import { useFrame, useThree } from "@react-three/fiber";
     const DOT_POSITION, DOT_HEAD_START, outCubic(), clamp01()

   What changed vs previous version:
   1. DotGlow now scales/fades in with the same DOT_HEAD_START ramp as
      PinkDot — halo and dot arrive as one object (was: halo popped in
      at full size before the dot existed).
   2. useViewport only re-renders when wide/mobile actually flip —
      returns the previous object reference otherwise, so window drags
      no longer re-render the scene per pixel.
   3. WebGL capability probe releases its GPU context after testing
      (was: leaked one of the browser's ~8-16 context slots forever).
   4. First-frame values match the driven baselines (dot emissive 2.2,
      halo opacity 0) — no one-frame brightness blip on load.
   5. Soft sprite bumped 64→128px + sRGB color space tagged — smooth
      falloff under additive blending + bloom, no banding.
   6. (hardening) Reduced-motion listener falls back to addListener
      for old Safari.
   7. (hardening) Scales clamped to ≥0.001 so the first frame never
      produces a degenerate zero-scale matrix.
   ================================================================ */

/* ---------- soft round sprite so particles glow instead of reading as squares ---------- */
function useSoftSprite() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.4, "rgba(255,255,255,0.55)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex) tex.colorSpace = THREE.SRGBColorSpace;
    else tex.encoding = THREE.sRGBEncoding; // three < r152
    return tex;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/* ---------- media-query / device-capability hooks ---------- */
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else mq.addListener(onChange); // Safari < 14
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
      else mq.removeListener(onChange);
    };
  }, []);
  return reduced;
}

function useViewport() {
  const read = () => {
    const w = window.innerWidth;
    return { wide: w > 860, mobile: w < 640 };
  };
  const [vp, setVp] = useState(read);
  useEffect(() => {
    const onResize = () => {
      const next = read();
      // keep the previous object reference unless a breakpoint actually
      // flipped — React bails out of the re-render entirely mid-drag
      setVp((prev) =>
        prev.wide === next.wide && prev.mobile === next.mobile ? prev : next
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return vp;
}

function useDeviceCaps() {
  return useMemo(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    // chrome fallback only for genuinely weak hardware — normal phones get
    // the glass look (mobile uses the cheaper no-backside glass variant)
    const lowEnd = cores <= 4 || mem <= 2;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      webgl = !!gl;
      // release the probe context — browsers cap live contexts at ~8-16
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
    return { coarse, lowEnd, webgl };
  }, []);
}

/* ---------- stop the render loop while the hero is scrolled off-screen ---------- */
function PauseOffscreen() {
  const gl = useThree((s) => s.gl);
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => setFrameloop(entry.isIntersecting ? "always" : "never"),
      { rootMargin: "120px" }
    );
    io.observe(gl.domElement);
    return () => io.disconnect();
  }, [gl, setFrameloop]);
  return null;
}

/* ---------- the pink dot — brand anchor, bloom target ---------- */
function PinkDot({ reduced }) {
  const mesh = useRef();
  const mat = useRef();
  const start = useRef(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    // reduced motion: keep only a very slow, faint pulse
    const speed = reduced ? 0.5 : 2;
    const amp = reduced ? 0.15 : 0.5;
    if (mat.current) mat.current.emissiveIntensity = 2.2 + Math.sin(t * speed) * amp;
    // quick scale-in so the dot "arrives" just before the letters do
    const intro = reduced ? 1 : outCubic(clamp01((t - start.current) / DOT_HEAD_START));
    if (mesh.current)
      mesh.current.scale.setScalar(
        Math.max(intro * (1 + (reduced ? 0.01 : Math.sin(t * 2) * 0.04)), 0.001)
      );
  });
  return (
    <mesh ref={mesh} position={DOT_POSITION} scale={0.001}>
      <sphereGeometry args={[0.17, 32, 32]} />
      <meshStandardMaterial
        ref={mat}
        color="#F216A4"
        emissive="#F216A4"
        emissiveIntensity={2.2}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ---------- bloom-independent halo behind the dot ----------
   On phones/low-end GPUs the post-processing bloom can be weak or skipped
   by the driver — this pulsing additive sprite guarantees the dot always
   reads as a living light source, whatever the composer does. */
function DotGlow({ reduced }) {
  const spr = useRef();
  const start = useRef(null);
  const sprite = useSoftSprite();
  useFrame((state) => {
    if (!spr.current) return;
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    // same head-start ramp as PinkDot — halo and dot arrive together
    const intro = reduced ? 1 : outCubic(clamp01((t - start.current) / DOT_HEAD_START));
    const pulse = reduced ? 1 : 1 + Math.sin(t * 2) * 0.1;
    spr.current.scale.setScalar(Math.max(0.7 * pulse * intro, 0.001));
    spr.current.material.opacity =
      intro * (reduced ? 0.35 : 0.45 + Math.sin(t * 2) * 0.12);
  });
  return (
    <sprite ref={spr} position={[DOT_POSITION[0], DOT_POSITION[1], DOT_POSITION[2] - 0.02]}>
      <spriteMaterial
        map={sprite}
        color="#F216A4"
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  );
}
/* ---------- particle stream flowing out of the dot ---------- */
function ParticleStream({ count, reduced }) {
  const sim = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const maxLife = new Float32Array(count);
    const spawn = (i, scatter) => {
      const i3 = i * 3;
      velocities[i3] = 0.4 + Math.random() * 0.5; // rightward, across the letters
      velocities[i3 + 1] = -0.02 + Math.random() * 0.14; // gentle upward drift
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.16; // slight depth spread
      maxLife[i] = 3.5 + Math.random() * 3.5;
      life[i] = scatter ? Math.random() * maxLife[i] : 0;
      positions[i3] = DOT_POSITION[0] + (Math.random() - 0.5) * 0.1 + velocities[i3] * life[i];
      positions[i3 + 1] =
        DOT_POSITION[1] + (Math.random() - 0.5) * 0.1 + velocities[i3 + 1] * life[i];
      positions[i3 + 2] =
        DOT_POSITION[2] + (Math.random() - 0.5) * 0.1 + velocities[i3 + 2] * life[i];
    };
    for (let i = 0; i < count; i++) {
      if (reduced) {
        spawn(i, true); // reduced motion: static, already-scattered trail
      } else {
        // stream grows out of the dot during the reveal: stagger each
        // particle's birth over the first seconds (parked off-screen until born)
        spawn(i, false);
        life[i] = -(i / count) * 2;
        positions[i * 3 + 1] = -9999;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry, positions, velocities, life, maxLife, spawn };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  useEffect(() => () => sim.geometry.dispose(), [sim]);

  useFrame((_, delta) => {
    if (reduced) return; // reduced motion: static, no churn
    // clamp only against pause-resume jumps; at low fps the sim must still
    // advance at wall-clock speed or the stream visibly slows down
    const dt = Math.min(delta, 0.1);
    const { positions, velocities, life, maxLife, spawn } = sim;
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const wasUnborn = life[i] < 0;
      life[i] += dt;
      if (life[i] < 0) continue; // not born yet — still parked
      if (wasUnborn) {
        spawn(i, false); // birth: place at the dot
        continue;
      }
      positions[i3] += velocities[i3] * dt;
      positions[i3 + 1] += velocities[i3 + 1] * dt;
      positions[i3 + 2] += velocities[i3 + 2] * dt;
      if (life[i] > maxLife[i] || positions[i3] > DOT_POSITION[0] + STREAM_TRAVEL)
        spawn(i, false); // recycle back to the dot
    }
    sim.geometry.attributes.position.needsUpdate = true;
  });

  const sprite = useSoftSprite();
  return (
    <points geometry={sim.geometry}>
      <pointsMaterial
        map={sprite}
        size={0.045}
        color="#FF6BCB"
        transparent
        opacity={reduced ? 0.35 : 0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

/* ---------- sparse ambient dust for depth ---------- */
function AmbientDust({ count, reduced }) {
  const pts = useRef();
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi) - 2.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (reduced || !pts.current) return;
    pts.current.rotation.y += Math.min(delta, 0.05) * 0.012;
  });

  const sprite = useSoftSprite();
  return (
    <points ref={pts} geometry={geometry}>
      <pointsMaterial
        map={sprite}
        size={0.03}
        color="#9A9AB5"
        transparent
        opacity={0.45}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* ---------- mouse parallax + slow drift ---------- */
function ParallaxRig({ reduced, children }) {
  const group = useRef();
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (reduced) return;
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduced]);
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    if (reduced) {
      g.rotation.set(0, 0, 0);
      return;
    }
    const t = state.clock.elapsedTime;
    // lerp toward pointer + a slow constant drift so it's never static
    const targetY = mouse.current.x * 0.25 + Math.sin(t * 0.1) * 0.05;
    const targetX = -mouse.current.y * 0.15 + Math.cos(t * 0.13) * 0.03;
    g.rotation.y += (targetY - g.rotation.y) * 0.05;
    g.rotation.x += (targetX - g.rotation.x) * 0.05;
  });
  return <group ref={group}>{children}</group>;
}

/* ---------- shared material configs: reveal letters + resting word ---------- */
function ChromeMaterial() {
  // original chrome variant — no extra rest emissive
  return (
    <meshPhysicalMaterial
      color="#15151F"
      metalness={0.9}
      roughness={0.15}
      emissive="#16030F"
      clearcoat={1}
      clearcoatRoughness={0.25}
      envMapIntensity={1.3}
    />
  );
}

/* ---------- the wordmark lockup: reveal letters → original resting word ----------
   During the cascade, `piclush` is 7 individual glyph meshes placed at their
   natural typographic advances (LETTER_X), so the assembling word occupies
   exactly the bounds a single <Text3D>piclush</Text3D> produces. The moment
   the reveal completes, the letters are swapped for that ORIGINAL single
   mesh with the ORIGINAL MeshTransmissionMaterial (backside, full-res
   internal buffer) — the rest state is the original pipeline, verbatim.
   The centering offset is measured once and frozen — never per-frame. */
function Wordmark({ chrome, mobile, reduced, streamCount }) {
  const letterRefs = useRef([]);
  const sparkRefs = useRef([]);
  const lettersGroup = useRef();
  const wordRef = useRef();
  const [offset, setOffset] = useState(null);
  const [settled, setSettled] = useState(reduced); // reduced skips the cascade entirely
  const start = useRef(null); // survives re-renders → reveal never restarts
  const done = useRef(false);
  const measured = useRef(false);
  const sprite = useSoftSprite();
  const stagger = mobile ? STAGGER_MOBILE : STAGGER_DESKTOP;

  useEffect(() => {
    if (reduced) setSettled(true);
  }, [reduced]);

  /* ONE shared transmission buffer for the glass: rendered each frame with
     the wordmark hidden (same trick drei's MTM does for a single mesh).
     Crucially it is rendered WITH ACES tone mapping: the dot/stream are
     un-tonemapped HDR, and without the backside pass to occlude them the
     glass would transmit their raw values and blow out white (the old
     mobile bug). Tone-mapping the buffer keeps their pink glow visible
     through the letters — like the laptop's backside look — but bounded.
     Used by the reveal letters on all devices, and by the resting word on
     mobile (where the backside pipeline is too expensive) — reveal and
     rest share the same pipeline there, so settling has no lighting jump. */
  const hotGroup = useRef();
  const glassFbo = useFBO(256);
  useFrame((state) => {
    if (chrome || (settled && !mobile)) return; // desktop rest: drei's own backside pass
    const toHide = settled ? wordRef.current : lettersGroup.current;
    if (!toHide) return;
    const hot = hotGroup.current;
    const { gl, scene, camera } = state;
    const oldTone = gl.toneMapping;
    toHide.visible = false;
    // desktop reveal letters must land looking like the dark backside rest
    // state — keep the hot glow out of their buffer so settling is seamless
    if (!mobile && hot) hot.visible = false;
    gl.toneMapping = THREE.ACESFilmicToneMapping; // compress HDR into the buffer
    gl.setRenderTarget(glassFbo);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.toneMapping = oldTone;
    toHide.visible = true;
    if (!mobile && hot) hot.visible = true;
  }, 0.5); // after animation updates (0), before the EffectComposer render (1)

  /* freeze the lockup centering ONCE, from whichever rest layout is mounted:
     the letter union and the single word have identical bounds by design */
  useLayoutEffect(() => {
    if (measured.current) return;
    if (wordRef.current) {
      const geo = wordRef.current.geometry;
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      setOffset([-(bb.min.x + bb.max.x) / 2 + CENTER_BIAS_X, -(bb.min.y + bb.max.y) / 2, 0]);
      measured.current = true;
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < LETTERS.length; i++) {
      const m = letterRefs.current[i];
      if (!m) return;
      m.geometry.computeBoundingBox();
      const bb = m.geometry.boundingBox;
      minX = Math.min(minX, LETTER_X[i] + bb.min.x);
      maxX = Math.max(maxX, LETTER_X[i] + bb.max.x);
      minY = Math.min(minY, bb.min.y);
      maxY = Math.max(maxY, bb.max.y);
    }
    setOffset([-(minX + maxX) / 2 + CENTER_BIAS_X, -(minY + maxY) / 2, 0]);
    measured.current = true;
  });

  useFrame((state) => {
    if (reduced || done.current) return;
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    const e = t - start.current;
    let allDone = true;
    for (let i = 0; i < LETTERS.length; i++) {
      const m = letterRefs.current[i];
      const sk = sparkRefs.current[i];
      const tIn = DOT_HEAD_START + i * stagger;
      const p = clamp01((e - tIn) / LETTER_DURATION);
      if (m) {
        m.visible = e >= tIn;
        const move = outCubic(p);
        m.position.y = ENTER_Y * (1 - move);
        m.position.z = ENTER_Z * (1 - move);
        m.scale.setScalar(ENTER_SCALE + (1 - ENTER_SCALE) * outBack(p));
      }
      if (p < 1) allDone = false;
      if (sk) {
        // brief pink flash as the letter locks in (transient sprite,
        // never the letter material — nothing can stay stuck bright)
        const sp = (e - tIn - LETTER_DURATION * 0.55) / 0.4;
        if (sp > 0 && sp < 1) {
          sk.visible = true;
          sk.material.opacity = Math.sin(Math.PI * sp) * 0.85;
          const ss = 0.35 + 0.55 * sp;
          sk.scale.set(ss, ss, 1);
          allDone = false;
        } else {
          sk.visible = false;
        }
      }
    }
    if (allDone && e > DOT_HEAD_START + (LETTERS.length - 1) * stagger + LETTER_DURATION) {
      done.current = true;
      setSettled(true); // swap to the original single-mesh resting word
    }
  });

  return (
    <group position={offset ?? [0, 0, 0]} visible={!!offset}>
      {settled ? (
        /* REST STATE — the original wordmark, exactly as first shipped */
        <Text3D
          ref={wordRef}
          font={fontData}
          size={SIZE}
          height={0.32}
          bevelEnabled
          bevelThickness={0.03}
          bevelSize={0.02}
          bevelSegments={4}
          curveSegments={12}
        >
          {WORD}
          {chrome ? (
            <ChromeMaterial />
          ) : mobile ? (
            /* mobile rest: SAME shared-buffer glass as the reveal letters —
               identical material and shader, so settling has no visible jump,
               and no per-material passes on the phone GPU */
            <MeshTransmissionMaterial
              buffer={glassFbo.texture}
              resolution={32}
              backsideResolution={32}
              transmission={1}
              thickness={0.6}
              roughness={0.08}
              ior={1.4}
              chromaticAberration={0.04}
              anisotropicBlur={0.1}
              samples={5}
              color="#bfb4bf"
              attenuationColor="#FF6BCB"
              attenuationDistance={1.2}
            />
          ) : (
            /* desktop rest: the original backside pipeline — untouched */
            <MeshTransmissionMaterial
              transmission={1}
              thickness={0.6}
              roughness={0.08}
              ior={1.4}
              chromaticAberration={0.04}
              anisotropicBlur={0.1}
              backside
              samples={5}
              resolution={256}
              backsideResolution={128}
              color="#bfb4bf"
              attenuationColor="#FF6BCB"
              attenuationDistance={2.5}
            />
          )}
        </Text3D>
      ) : (
        <group ref={lettersGroup}>
          {LETTERS.map((ch, i) => (
            <group key={`${ch}${i}`} position={[LETTER_X[i], 0, 0]}>
              <Text3D
                ref={(el) => (letterRefs.current[i] = el)}
                font={fontData}
                size={SIZE}
                height={0.32}
                bevelEnabled
                bevelThickness={0.03}
                bevelSize={0.02}
                bevelSegments={4}
                curveSegments={12}
              >
                {ch}
                {chrome ? (
                  <ChromeMaterial />
                ) : (
                  /* external `buffer` disables this material's internal FBO
                     passes — all letters sample the one shared glassFbo.
                     resolution={32} keeps the dormant internal FBOs tiny. */
                  <MeshTransmissionMaterial
                    buffer={glassFbo.texture}
                    resolution={32}
                    backsideResolution={32}
                    transmission={1}
                    thickness={0.6}
                    roughness={0.08}
                    ior={1.4}
                    chromaticAberration={0.04}
                    anisotropicBlur={0.1}
                    samples={5}
                    color="#bfb4bf"
                    attenuationColor="#FF6BCB"
                    attenuationDistance={1.2}
                  />
                )}
              </Text3D>
              <sprite
                ref={(el) => (sparkRefs.current[i] = el)}
                visible={false}
                position={[(fontData.glyphs[ch].ha * GLYPH_SCALE) / 2, 0.38, 0.35]}
              >
                <spriteMaterial
                  map={sprite}
                  color="#FF6BCB"
                  transparent
                  opacity={0}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </sprite>
            </group>
          ))}
        </group>
      )}
      <group ref={hotGroup}>
        <PinkDot reduced={reduced} />
        {(mobile || chrome) && <DotGlow reduced={reduced} />}
        <ParticleStream count={streamCount} reduced={reduced} />
      </group>
    </group>
  );
}

/* ---------- render-null boundary: WebGL failure → CSS/image fallback ---------- */
class SceneErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroScene({ variant = "glass", bloom = 0.02, streamDensity = 200 }) {
  const reduced = useReducedMotion();
  const { wide, mobile } = useViewport();
  const caps = useDeviceCaps();

  // no WebGL → render nothing; the hero image + CSS glow behind the canvas
  // keep the hero complete, never blank
  if (!caps.webgl) return null;

  const chrome = variant === "chrome" || caps.lowEnd; // auto-downgrade on touch/low-end
  const streamCount = mobile ? Math.min(streamDensity, 180) : streamDensity;
  const dustCount = mobile ? 120 : 250;
  const bloomIntensity = bloom * (mobile ? 0.2 : 1); // mobile keeps bloom, slightly reduced — never zero

  return (
    <SceneErrorBoundary>
      <Canvas
        dpr={caps.coarse ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 6], fov: 42 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = "pan-y"; // keep page scroll working on touch
        }}
      >
        <Suspense fallback={null}>
          <PauseOffscreen />
          <ambientLight intensity={0.4} />
          <pointLight color="#F216A4" intensity={40} position={[4, 3, 4]} distance={20} />
          <pointLight color="#5B1FD1" intensity={30} position={[-4, -2, 3]} distance={20} />
          <directionalLight color="#ffffff" intensity={0.8} position={[0, 5, -5]} />

          {/* branded reflection environment — no network fetch, pure Lightformers */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={5} color="#FF6BCB" position={[5, 4, 3]} scale={[6, 3, 1]} />
            <Lightformer form="rect" intensity={4} color="#5B1FD1" position={[-5, -3, 3]} scale={[6, 3, 1]} />
            <Lightformer form="ring" intensity={1.2} color="#F2EFF4" position={[0, 6, -4]} scale={[8, 8, 1]} />
          </Environment>

          {/* desktop: sculpture right of center so the headline band owns the
              upper-left and the dot clears the copy. compact viewports:
              smaller, centered in the free band above the headline */}
          <group
            position={[wide ? 2.3 : 0, wide ? 0 : mobile ? 1.45 : 1.2, 0]}
            scale={mobile ? 0.46 : wide ? 0.92 : 0.68}
          >
            <Float
              speed={reduced ? 0 : 1.2}
              rotationIntensity={reduced ? 0 : 0.25}
              floatIntensity={reduced ? 0 : 0.6}
            >
              <ParallaxRig reduced={reduced}>
                <Wordmark
                  chrome={chrome}
                  mobile={mobile}
                  reduced={reduced}
                  streamCount={streamCount}
                />
              </ParallaxRig>
            </Float>
          </group>

          <AmbientDust count={dustCount} reduced={reduced} />

          {/* single lean post pass — original bloom values, nothing stacked.
              multisampling 0: MSAA on top of the composer + dpr≥1.5 costs a
              lot of fill rate for near-invisible gain on this dark scene */}
          <EffectComposer multisampling={0}>
            <Bloom
              mipmapBlur
              intensity={bloomIntensity}
              luminanceThreshold={0.6}
              luminanceSmoothing={0.3}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
