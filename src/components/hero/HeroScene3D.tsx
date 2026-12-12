import {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function MobileSphereFallback() {
  return (
    <div
      className="relative h-full w-full min-h-[340px] flex items-center justify-center overflow-hidden"
      aria-label="Abstract geometric sphere artwork"
      role="img"
    >
      <div className="absolute h-60 w-60 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(120,87,255,0.35),rgba(0,217,255,0.14)_50%,transparent_75%)] blur-xl" />
      <div className="relative h-48 w-48 rounded-full border border-[#A78BFA]/35 bg-[radial-gradient(circle_at_32%_28%,#2E2559_0%,#151326_48%,#08090D_100%)] shadow-[0_0_60px_rgba(120,87,255,0.3)] flex items-center justify-center">
        <div className="h-56 w-56 rounded-full border border-[#00D9FF]/30 rotate-12 scale-x-125 scale-y-50" />
        <div className="absolute h-3 w-3 -top-2 right-10 rounded-full bg-[#00D9FF] shadow-[0_0_12px_#00D9FF]" />
        <div className="absolute h-2.5 w-2.5 bottom-5 left-2 rounded-full bg-[#A78BFA] shadow-[0_0_10px_#7857FF]" />
      </div>
      <div className="pointer-events-none absolute top-5 left-4 rounded-xl border border-[#A78BFA]/20 bg-[#151326]/90 px-3 py-1.5 text-xs font-mono text-[#A78BFA]">
        &lt;React /&gt;
      </div>
      <div className="pointer-events-none absolute bottom-5 right-4 rounded-xl border border-[#00D9FF]/20 bg-[#151326]/90 px-3 py-1.5 text-xs font-mono text-[#00D9FF]">
        TypeScript
      </div>
    </div>
  );
}

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobileViewport(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport, {passive: true});
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    if (isMobileViewport) return;
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 7.6);

    // Lighting rig: Electric Purple & Neon Cyan atmospheric highlights
    const hemiLight = new THREE.HemisphereLight(0xa78bfa, 0x08090d, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5f3ff, 2.3);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const purpleLight = new THREE.PointLight(0x7857ff, 5.5, 20);
    purpleLight.position.set(-3.6, 2.4, 3.4);
    scene.add(purpleLight);

    const cyanLight = new THREE.PointLight(0x00d9ff, 4.2, 18);
    cyanLight.position.set(3.8, -2.2, 3.0);
    scene.add(cyanLight);

    // Composite floating abstract sphere assembly
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Primary sculpted metallic abstract sphere
    const sphereCoreGeo = new THREE.SphereGeometry(1.36, 48, 48);
    const sphereCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x151326,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.65,
      iridescenceIOR: 1.35,
    });
    const sphereCoreMesh = new THREE.Mesh(sphereCoreGeo, sphereCoreMat);
    rootGroup.add(sphereCoreMesh);

    // 2. Geodesic wireframe lattice around the abstract sphere
    const latticeGeo = new THREE.IcosahedronGeometry(1.62, 2);
    const latticeMat = new THREE.MeshBasicMaterial({
      color: 0x7857ff,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
    rootGroup.add(latticeMesh);

    // 3. Outer cyan halo ring + electric purple gyro rings
    const ring1Geo = new THREE.TorusGeometry(2.15, 0.022, 16, 120);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      metalness: 0.95,
      roughness: 0.14,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI / 3, 0.35, 0);
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.58, 0.018, 16, 120);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x00d9ff,
      emissive: 0x005266,
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.18,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI / 4, -0.45, 0.4);
    rootGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(2.96, 0.012, 14, 120);
    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0x7857ff,
      metalness: 0.88,
      roughness: 0.22,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.set(0.28, Math.PI / 3, -0.22);
    rootGroup.add(ring3);

    // 4. Orbiting metallic & luminous satellite spheres
    const sphereConfigs = [
      {radius: 0.22, orbit: 2.15, speed: 0.62, offset: 0.4, color: 0xf5f3ff, metal: 0.98, rough: 0.08, tilt: 0.45},
      {radius: 0.16, orbit: 2.58, speed: -0.5, offset: 2.1, color: 0x00d9ff, metal: 0.85, rough: 0.15, tilt: -0.6},
      {radius: 0.15, orbit: 2.58, speed: -0.5, offset: 5.2, color: 0x7857ff, metal: 0.9, rough: 0.14, tilt: -0.6},
      {radius: 0.19, orbit: 2.96, speed: 0.36, offset: 1.2, color: 0xa78bfa, metal: 0.92, rough: 0.15, tilt: 0.72},
    ];

    const orbitalGeo = new THREE.SphereGeometry(1, 24, 24);
    const orbitalMeshes: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      orbit: number;
      speed: number;
      offset: number;
      tilt: number;
    }> = [];

    for (const cfg of sphereConfigs) {
      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        metalness: cfg.metal,
        roughness: cfg.rough,
      });
      const mesh = new THREE.Mesh(orbitalGeo, mat);
      mesh.scale.setScalar(cfg.radius);
      rootGroup.add(mesh);
      orbitalMeshes.push({
        mesh,
        mat,
        orbit: cfg.orbit,
        speed: cfg.speed,
        offset: cfg.offset,
        tilt: cfg.tilt,
      });
    }

    // 5. Lightweight ambient particle field (96 points)
    const particleCount = 96;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color(0x7857ff),
      new THREE.Color(0x00d9ff),
      new THREE.Color(0xa78bfa),
      new THREE.Color(0xf5f3ff),
    ];

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 3.0 + Math.random() * 2.2;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    });
    const particleCloud = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particleCloud);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    let impulseVel = 0;
    let isInViewport = true;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    const handleClick = () => {
      impulseVel = Math.min(impulseVel + 1.8, 3.2);
    };

    container.addEventListener('pointermove', handlePointerMove, {passive: true});
    container.addEventListener('pointerleave', handlePointerLeave, {passive: true});
    container.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateScene(elapsed: number, delta: number) {
      impulseVel = THREE.MathUtils.damp(impulseVel, 0, 2.4, delta);

      const targetRotX = pointerY * 0.35;
      const targetRotY = pointerX * 0.48 + elapsed * 0.16 + impulseVel * 0.35;

      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 4.5, delta);
      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 4.5, delta);
      rootGroup.position.y = Math.sin(elapsed * 0.9) * 0.12;

      sphereCoreMesh.rotation.y += delta * (0.24 + impulseVel * 0.35);
      latticeMesh.rotation.y -= delta * 0.2;
      latticeMesh.rotation.x += delta * 0.08;

      ring1.rotation.z += delta * 0.25;
      ring2.rotation.x -= delta * 0.2;
      ring3.rotation.y += delta * 0.18;

      for (const orb of orbitalMeshes) {
        const angle = elapsed * orb.speed + orb.offset;
        const x = Math.cos(angle) * orb.orbit;
        const z = Math.sin(angle) * orb.orbit;
        const y = Math.sin(angle * 1.4) * orb.tilt;
        orb.mesh.position.set(x, y, z);
      }

      particleCloud.rotation.y = elapsed * 0.04;
      particleCloud.rotation.x = pointerY * 0.08;
    }

    const tick = () => {
      if (disposed || !isInViewport) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      updateScene(elapsed, delta);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        if (visible && !isInViewport) {
          isInViewport = true;
          clock.getDelta();
          if (!prefersReducedMotion) tick();
        } else if (!visible && isInViewport) {
          isInViewport = false;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      {threshold: 0.05}
    );
    observer.observe(container);

    if (prefersReducedMotion) {
      updateScene(0.8, 0.016);
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      container.removeEventListener('click', handleClick);

      sphereCoreGeo.dispose();
      sphereCoreMat.dispose();
      latticeGeo.dispose();
      latticeMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      ring3Geo.dispose();
      ring3Mat.dispose();
      orbitalGeo.dispose();
      orbitalMeshes.forEach((o) => o.mat.dispose());
      particlesGeo.dispose();
      particlesMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isMobileViewport]);

  if (isMobileViewport || !webglReady) {
    return <MobileSphereFallback />;
  }

  return (
    <div className="relative h-full w-full min-h-[420px] lg:min-h-[540px] select-none">
      {/* Purple & Cyan ambient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle_at_45%_45%,rgba(120,87,255,0.22),rgba(0,217,255,0.12)_45%,transparent_72%)] blur-2xl"
      />

      <div
        ref={mountRef}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D abstract sphere — move cursor or click to spin"
        role="img"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-6 left-6 rounded-xl border border-[#A78BFA]/20 bg-[#151326]/90 px-3 py-1.5 text-xs font-mono text-[#A78BFA]"
      >
        &lt;React /&gt;
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-6 rounded-xl border border-[#00D9FF]/25 bg-[#151326]/90 px-3 py-1.5 text-xs font-mono text-[#00D9FF]"
      >
        AI · ML
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 left-6 rounded-xl border border-white/12 bg-[#151326]/90 px-3 py-1.5 text-xs font-mono text-[#F5F3FF]"
      >
        TypeScript
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-5 text-[11px] font-mono text-[#8E89B0]"
      >
        Move cursor or click to spin
      </div>
    </div>
  );
}
