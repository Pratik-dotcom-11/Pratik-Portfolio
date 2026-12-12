import {useEffect, useRef, useState} from 'react';
import type * as ThreeTypes from 'three';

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

function createBrushedMetalBumpTexture(
  THREE: typeof ThreeTypes,
  maxAnisotropy: number
): ThreeTypes.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + Math.floor(Math.sin(y * 0.45) * 18 + (Math.random() * 14 - 7));
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function MobileSphereFallback() {
  return (
    <div
      className="relative h-full w-full min-h-[260px] sm:min-h-[300px] flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 50%, rgba(120,87,255,0.22), rgba(0,217,255,0.08) 45%, transparent 72%)',
      }}
      aria-label="Abstract geometric sphere artwork"
      role="img"
    >
      <div className="relative h-36 w-36 sm:h-44 sm:w-44 rounded-full border border-[#A78BFA]/35 bg-[radial-gradient(circle_at_32%_28%,#322863_0%,#151326_52%,#08090D_100%)] shadow-[0_0_50px_rgba(120,87,255,0.26)] flex items-center justify-center">
        <div className="h-44 w-44 sm:h-56 sm:w-56 rounded-full border border-[#00D9FF]/35 rotate-12 scale-x-125 scale-y-50" />
        <div className="absolute h-40 w-40 sm:h-48 sm:w-48 rounded-full border border-[#A78BFA]/25 -rotate-12 scale-x-125 scale-y-45" />
        <div className="absolute h-2.5 w-2.5 sm:h-3 sm:w-3 -top-1.5 right-8 sm:right-10 rounded-full bg-[#00D9FF]" />
        <div className="absolute h-2 w-2 sm:h-2.5 sm:w-2.5 bottom-4 left-2 rounded-full bg-[#A78BFA]" />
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

    let disposed = false;
    let teardown: (() => void) | undefined;

    (async () => {
      const [THREE, {RoomEnvironment}] = await Promise.all([
        import('three'),
        import('three/addons/environments/RoomEnvironment.js'),
      ]);

      if (disposed || !mountRef.current) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isSoftwareGl = detectSoftwareWebGL();

      let renderer: ThreeTypes.WebGLRenderer;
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
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));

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

      const aspect = width / height;
      const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 100);
      camera.position.set(0, 0.12, aspect < 1 ? 9.4 : 8.8);

      const hemiLight = new THREE.HemisphereLight(0xa78bfa, 0x08090d, 1.05);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xf5f3ff, 2.35);
      keyLight.position.set(5, 6, 5);
      scene.add(keyLight);

      const purpleLight = new THREE.PointLight(0x7857ff, 5.2, 20);
      purpleLight.position.set(-3.6, 2.4, 3.4);
      scene.add(purpleLight);

      const cyanLight = new THREE.PointLight(0x00d9ff, 4.2, 18);
      cyanLight.position.set(3.8, -2.2, 3.0);
      scene.add(cyanLight);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // 1. Machined dark-titanium central sphere with procedural brushed metal bump map
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const bumpTex = createBrushedMetalBumpTexture(THREE, maxAniso);

      const sphereCoreGeo = new THREE.SphereGeometry(1.18, 32, 32);
      const sphereCoreMat = new THREE.MeshStandardMaterial({
        color: 0x1a1636,
        metalness: 0.94,
        roughness: 0.22,
        bumpMap: bumpTex,
        bumpScale: 0.015,
      });
      const sphereCoreMesh = new THREE.Mesh(sphereCoreGeo, sphereCoreMat);
      rootGroup.add(sphereCoreMesh);

      // 2. Sculptural twisted torus-knot ribbon orbiting core
      const knotGeo = new THREE.TorusKnotGeometry(1.42, 0.035, 84, 10, 2, 3);
      const knotMat = new THREE.MeshStandardMaterial({
        color: 0x7857ff,
        emissive: 0x3b1f9e,
        emissiveIntensity: 0.45,
        metalness: 0.88,
        roughness: 0.18,
      });
      const knotMesh = new THREE.Mesh(knotGeo, knotMat);
      rootGroup.add(knotMesh);

      // 3. Outer precision geodesic lattice
      const latticeGeo = new THREE.IcosahedronGeometry(1.88, 1);
      const latticeMat = new THREE.MeshBasicMaterial({
        color: 0xa78bfa,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      });
      const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
      rootGroup.add(latticeMesh);

      // 4. Precision gimbal rings (Silver, Neon Cyan, Electric Purple)
      const ring1Geo = new THREE.TorusGeometry(2.22, 0.02, 10, 64);
      const ring1Mat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.96,
        roughness: 0.14,
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.set(Math.PI / 3, 0.35, 0);
      rootGroup.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(2.62, 0.018, 10, 64);
      const ring2Mat = new THREE.MeshStandardMaterial({
        color: 0x00d9ff,
        emissive: 0x004e64,
        emissiveIntensity: 0.45,
        metalness: 0.88,
        roughness: 0.18,
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.set(-Math.PI / 4, -0.45, 0.4);
      rootGroup.add(ring2);

      const ring3Geo = new THREE.TorusGeometry(2.98, 0.014, 8, 56);
      const ring3Mat = new THREE.MeshStandardMaterial({
        color: 0x7857ff,
        metalness: 0.86,
        roughness: 0.2,
      });
      const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
      ring3.rotation.set(0.28, Math.PI / 3, -0.22);
      rootGroup.add(ring3);

      // 5. Orbiting metallic satellite spheres
      const sphereConfigs = [
        {radius: 0.2, orbit: 2.22, speed: 0.58, offset: 0.4, color: 0xf5f3ff, metal: 0.98, rough: 0.08, tilt: 0.45},
        {radius: 0.15, orbit: 2.62, speed: -0.45, offset: 2.1, color: 0x00d9ff, metal: 0.85, rough: 0.15, tilt: -0.6},
        {radius: 0.14, orbit: 2.62, speed: -0.45, offset: 5.2, color: 0x7857ff, metal: 0.9, rough: 0.15, tilt: -0.6},
        {radius: 0.17, orbit: 2.98, speed: 0.34, offset: 1.2, color: 0xa78bfa, metal: 0.92, rough: 0.16, tilt: 0.72},
      ];

      const orbitalGeo = new THREE.SphereGeometry(1, 16, 16);
      const orbitalMeshes: Array<{
        mesh: ThreeTypes.Mesh;
        mat: ThreeTypes.MeshStandardMaterial;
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

      // 6. Lightweight starfield (48 points)
      const particleCount = 48;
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
        const r = 3.1 + Math.random() * 2.1;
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
        size: 0.048,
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
      let isTabVisible = !document.hidden;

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
        impulseVel = Math.min(impulseVel + 1.8, 3.0);
      };

      container.addEventListener('pointermove', handlePointerMove, {passive: true});
      container.addEventListener('pointerleave', handlePointerLeave, {passive: true});
      container.addEventListener('click', handleClick);

      const handleResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === 0 || h === 0) return;
        const nextAspect = w / h;
        camera.aspect = nextAspect;
        camera.position.z = nextAspect < 1 ? 9.4 : 8.8;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      let frameId = 0;
      let lastDrawTime = 0;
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
        const targetRotY = pointerX * 0.45 + elapsed * 0.16 + impulseVel * 0.35;

        rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 4.5, delta);
        rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 4.5, delta);
        rootGroup.position.y = Math.sin(elapsed * 0.9) * 0.1;

        sphereCoreMesh.rotation.y += delta * (0.24 + impulseVel * 0.35);
        knotMesh.rotation.x += delta * 0.18;
        knotMesh.rotation.y -= delta * 0.22;
        latticeMesh.rotation.y -= delta * 0.14;

        ring1.rotation.z += delta * 0.22;
        ring2.rotation.x -= delta * 0.18;
        ring3.rotation.y += delta * 0.15;

        for (const orb of orbitalMeshes) {
          const angle = elapsed * orb.speed + orb.offset;
          const x = Math.cos(angle) * orb.orbit;
          const z = Math.sin(angle) * orb.orbit;
          const y = Math.sin(angle * 1.4) * orb.tilt;
          orb.mesh.position.set(x, y, z);
        }

        particleCloud.rotation.y = elapsed * 0.04;
      }

      const tick = (now = 0) => {
        if (disposed || !isInViewport || !isTabVisible) return;

        if (!isSoftwareGl && now - lastDrawTime < 30) {
          frameId = requestAnimationFrame(tick);
          return;
        }
        lastDrawTime = now;

        const delta = Math.min(clock.getDelta(), 0.08);
        const elapsed = clock.getElapsedTime();
        updateScene(elapsed, delta);
        renderer.render(scene, camera);

        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      const resumeIfActive = () => {
        if (!prefersReducedMotion && isInViewport && isTabVisible && !disposed) {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          clock.getDelta();
          tick(performance.now());
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? true;
          isInViewport = visible;
          if (visible) {
            resumeIfActive();
          } else {
            cancelAnimationFrame(frameId);
            clearTimeout(frameId);
          }
        },
        {threshold: 0.05}
      );
      observer.observe(container);

      const handleVisibility = () => {
        isTabVisible = !document.hidden;
        if (isTabVisible) {
          resumeIfActive();
        } else {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);

      if (prefersReducedMotion) {
        updateScene(0.8, 0.016);
        renderer.render(scene, camera);
      } else {
        tick(performance.now());
      }

      teardown = () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', handleVisibility);
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', handleResize);
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerleave', handlePointerLeave);
        container.removeEventListener('click', handleClick);

        bumpTex.dispose();
        sphereCoreGeo.dispose();
        sphereCoreMat.dispose();
        knotGeo.dispose();
        knotMat.dispose();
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
    })();

    return () => {
      disposed = true;
      teardown?.();
    };
  }, [isMobileViewport]);

  if (isMobileViewport || !webglReady) {
    return <MobileSphereFallback />;
  }

  return (
    <div
      className="relative h-full w-full min-h-[420px] lg:min-h-[540px] select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle at 48% 48%, rgba(120,87,255,0.18), rgba(0,217,255,0.08) 46%, transparent 72%)',
      }}
    >
      <div
        ref={mountRef}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D metallic sculpture — move cursor or click to spin"
        role="img"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-5 text-[11px] font-mono text-[#8E89B0]"
      >
        Interactive · Tap or move to spin
      </div>
    </div>
  );
}
