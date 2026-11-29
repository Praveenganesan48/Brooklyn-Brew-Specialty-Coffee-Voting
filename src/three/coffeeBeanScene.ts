import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface CoffeeBeanSceneOptions {
  container: HTMLElement;
  reducedMotion: boolean;
}

interface BeanState {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  driftSpeedX: number;
  driftSpeedY: number;
  bobAmpX: number;
  bobAmpY: number;
  bobFreq: number;
  phase: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  scale: number;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Procedurally sculpts an authentic 3D Arabica roasted coffee bean:
 * - Rounded convex dome on the dorsal face
 * - Slightly flattened ventral face with a natural S-curved center crease
 * - Subtle twin-lobe ridge flanking the crease
 */
function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Proportions of a real roasted coffee bean
    let nx = x * 0.68;
    const ny = y * 1.0;
    let nz = z * 0.48;

    // Slight organic taper near top and bottom poles
    const poleFactor = 1 - 0.14 * y * y;
    nx *= poleFactor;

    // Flatten the ventral side (z > 0 faces camera by default, or z < 0)
    // Put the iconic crease on +Z side so tumbling reveals both dorsal dome and cleft
    if (nz > 0) {
      nz *= 0.62;

      // S-shaped center crease running vertically along Y
      const sCurveX = Math.sin(ny * 2.65) * 0.085;
      const distToCrease = Math.abs(nx - sCurveX);

      // Narrow cleft indentation along the S-curve
      const creaseMask = Math.exp(-(distToCrease * distToCrease) / 0.011);
      const endFade = Math.max(0, 1 - Math.pow(Math.abs(ny), 2.4));

      // Carve inward crease & raise gentle twin ridges beside it
      const ridgeMask =
        Math.exp(-Math.pow(distToCrease - 0.15, 2) / 0.018) * endFade;

      nz -= creaseMask * endFade * 0.22;
      nz += ridgeMask * 0.045;
    } else {
      // Smooth rounded dorsal curve with slight plumpness
      nz *= 1.06;
    }

    pos.setXYZ(i, nx, ny, nz);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates procedural high-res roasted coffee bean albedo & bump/roughness maps
 * so every bean exhibits rich dark-chocolate mottling, roasted striations,
 * and warm caramel highlights along the center seam.
 */
function createRoastedBeanTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;

  // Color / Albedo canvas
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;

  const baseGrad = cctx.createLinearGradient(0, 0, size, size);
  baseGrad.addColorStop(0, '#4A2B18');
  baseGrad.addColorStop(0.5, '#381E11');
  baseGrad.addColorStop(1, '#26140B');
  cctx.fillStyle = baseGrad;
  cctx.fillRect(0, 0, size, size);

  // Subtle roasted organic grain & caramelized oil mottling
  for (let i = 0; i < 420; i++) {
    const rx = ((i * 73) % size);
    const ry = ((i * 139) % size);
    const radius = 3 + (i % 14);
    const g = cctx.createRadialGradient(rx, ry, 0, rx, ry, radius);
    if (i % 3 === 0) {
      g.addColorStop(0, 'rgba(92, 54, 30, 0.22)');
      g.addColorStop(1, 'rgba(92, 54, 30, 0)');
    } else {
      g.addColorStop(0, 'rgba(28, 13, 6, 0.28)');
      g.addColorStop(1, 'rgba(28, 13, 6, 0)');
    }
    cctx.fillStyle = g;
    cctx.fillRect(rx - radius, ry - radius, radius * 2, radius * 2);
  }

  // Subtle vertical roasted fiber striations
  cctx.strokeStyle = 'rgba(22, 10, 5, 0.16)';
  cctx.lineWidth = 1;
  for (let x = 0; x < size; x += 6) {
    cctx.beginPath();
    cctx.moveTo(x, 0);
    cctx.bezierCurveTo(
      x + Math.sin(x * 0.2) * 5,
      size * 0.35,
      x - Math.cos(x * 0.15) * 5,
      size * 0.7,
      x,
      size
    );
    cctx.stroke();
  }

  // Warm chaff / silver-skin seam glint along the center UV line (x ~ size * 0.25 & 0.75)
  const seamGlow = cctx.createLinearGradient(size * 0.21, 0, size * 0.29, 0);
  seamGlow.addColorStop(0, 'rgba(218, 185, 145, 0)');
  seamGlow.addColorStop(0.5, 'rgba(218, 185, 145, 0.22)');
  seamGlow.addColorStop(1, 'rgba(218, 185, 145, 0)');
  cctx.fillStyle = seamGlow;
  cctx.fillRect(size * 0.21, 0, size * 0.08, size);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  // Bump / Micro-pore texture (linear space)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 900; i++) {
    const px = (i * 97) % size;
    const py = (i * 53) % size;
    const r = 1 + (i % 3);
    bctx.fillStyle = i % 2 === 0 ? 'rgba(205,205,205,0.22)' : 'rgba(55,55,55,0.26)';
    bctx.beginPath();
    bctx.arc(px, py, r, 0, Math.PI * 2);
    bctx.fill();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

export function mountCoffeeBeanScene({
  container,
  reducedMotion,
}: CoffeeBeanSceneOptions): () => void {
  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.setClearColor(0x000000, 0);

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Warm mocha atmospheric depth fog so distant beans blend seamlessly
  scene.fog = new THREE.FogExp2(0xb58a68, 0.052);

  // Studio environment reflections for natural roasted oil clearcoat highlights
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envTarget.texture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 45);
  camera.position.set(0, 0, 11.5);

  // Studio warm-cool 3-point lighting with warm-white rim highlights
  const hemiLight = new THREE.HemisphereLight(0xfaf4ec, 0x3b2214, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.8);
  keyLight.position.set(6, 7, 8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeed7bd, 1.15);
  fillLight.position.set(-7, -3, 5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 2.2);
  rimLight.position.set(-2, 6, -8);
  scene.add(rimLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const beanGeometry = createCoffeeBeanGeometry();
  const { map: albedoMap, bumpMap } = createRoastedBeanTextures(maxAniso);

  // Three rich roasted coffee shades for authentic natural variation
  const roastTints = [0x4c2c19, 0x3b2113, 0x5c3721];
  const materials = roastTints.map(
    (tint, idx) =>
      new THREE.MeshPhysicalMaterial({
        color: tint,
        map: albedoMap,
        bumpMap,
        bumpScale: 0.018,
        roughness: 0.42 + idx * 0.05,
        metalness: 0.03,
        clearcoat: 0.34,
        clearcoatRoughness: 0.38,
        sheen: 0.22,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color(0xe8d2b8),
        envMapIntensity: 0.9,
      })
  );

  // Curated depth-layered bean distribution across hero width & height
  // Keeps slightly more breathing room in the upper-left text block while framing naturally
  const isMobile = width < 768;
  const totalBeans = isMobile ? 12 : 20;
  const beansGroup = new THREE.Group();
  scene.add(beansGroup);

  const beanStates: BeanState[] = [];

  for (let i = 0; i < totalBeans; i++) {
    const t = i / totalBeans;
    // Depth layers: background (-8.5 to -3.5), midground (-3.5 to 0.5), foreground (0.5 to 3.2)
    const depthLayer = i % 3;
    const baseZ =
      depthLayer === 0
        ? -7.8 + (i % 5) * 0.9
        : depthLayer === 1
          ? -3.0 + (i % 4) * 0.9
          : 0.8 + (i % 3) * 0.85;

    // Distribute horizontally across view frustum at depth
    const spreadX = isMobile ? 6.2 : 11.2;
    const spreadY = isMobile ? 5.2 : 5.8;

    // Deterministic golden-ratio-inspired scatter for balanced framing
    const angle = i * 2.39996;
    let baseX = Math.cos(angle) * spreadX * (0.45 + 0.55 * ((i * 37) % 10) / 10);
    let baseY = Math.sin(angle * 1.15) * spreadY * (0.35 + 0.65 * ((i * 53) % 10) / 10);

    // Keep upper-left headline area gently uncluttered on desktop by nudging close foreground beans outward
    if (!isMobile && depthLayer === 2 && baseX < -1.0 && baseY > -0.4) {
      baseX = Math.abs(baseX) + 1.8;
    }

    const scaleBase =
      depthLayer === 0
        ? 0.42 + (i % 3) * 0.08
        : depthLayer === 1
          ? 0.34 + (i % 4) * 0.07
          : 0.28 + (i % 3) * 0.06;

    const mesh = new THREE.Mesh(beanGeometry, materials[i % materials.length]);
    mesh.position.set(baseX, baseY, baseZ);
    mesh.scale.setScalar(scaleBase);
    mesh.rotation.set(t * Math.PI * 2, i * 1.1, i * 0.7);
    beansGroup.add(mesh);

    const dirSign = i % 2 === 0 ? 1 : -1;
    beanStates.push({
      mesh,
      baseX,
      baseY,
      baseZ,
      driftSpeedX: (0.08 + (i % 4) * 0.035) * dirSign,
      driftSpeedY: 0.09 + (i % 5) * 0.032,
      bobAmpX: 0.35 + (i % 3) * 0.18,
      bobAmpY: 0.38 + (i % 4) * 0.16,
      bobFreq: 0.22 + (i % 5) * 0.05,
      phase: i * 1.37,
      rotSpeedX: (0.14 + (i % 4) * 0.05) * dirSign,
      rotSpeedY: (0.2 + (i % 3) * 0.07) * -dirSign,
      rotSpeedZ: (0.09 + (i % 5) * 0.03) * dirSign,
      scale: scaleBase,
    });
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Pointer parallax state (smoothly damped)
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerCurrentX = 0;
  let pointerCurrentY = 0;

  const onPointerMove = (event: PointerEvent) => {
    if (reducedMotion) return;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
    pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // ResizeObserver for crisp responsiveness on desktop & mobile
  const onResize = () => {
    const nextW = Math.max(container.clientWidth, 1);
    const nextH = Math.max(container.clientHeight, 1);
    camera.aspect = nextW / nextH;
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    if (reducedMotion) {
      renderer.render(scene, camera);
    }
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);

  // Pause rendering when hero section is scrolled out of viewport
  let isVisible = true;
  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nowVisible = entry.isIntersecting;
      if (nowVisible && !isVisible && !reducedMotion && !disposed) {
        isVisible = true;
        clock.getDelta();
        scheduleNextFrame();
      } else {
        isVisible = nowVisible;
      }
    },
    { threshold: 0.02 }
  );
  intersectionObserver.observe(container);

  let disposed = false;
  let frameId = 0;
  const clock = new THREE.Clock();
  let elapsed = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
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
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function scheduleNextFrame() {
    if (disposed || !isVisible || reducedMotion) return;
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function updateScene(delta: number) {
    elapsed += delta;

    // Gentle camera parallax
    pointerCurrentX = THREE.MathUtils.damp(pointerCurrentX, pointerTargetX, 3.2, delta);
    pointerCurrentY = THREE.MathUtils.damp(pointerCurrentY, pointerTargetY, 3.2, delta);

    const scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
    camera.position.x = pointerCurrentX * 0.45;
    camera.position.y = pointerCurrentY * 0.28 - scrollProgress * 0.45;
    camera.lookAt(0, -scrollProgress * 0.15, -1.5);

    // Continuous seamless upward/diagonal floating & 3D tumbling
    const wrapHeight = 13.5;
    const wrapWidth = 22.0;

    for (let i = 0; i < beanStates.length; i++) {
      const b = beanStates[i];
      const t = elapsed + b.phase;

      // Seamless wrapping drift across hero bounds
      const rawY = b.baseY + elapsed * b.driftSpeedY;
      const wrappedY = ((((rawY + wrapHeight * 0.5) % wrapHeight) + wrapHeight) % wrapHeight) - wrapHeight * 0.5;

      const rawX = b.baseX + elapsed * b.driftSpeedX;
      const wrappedX = ((((rawX + wrapWidth * 0.5) % wrapWidth) + wrapWidth) % wrapWidth) - wrapWidth * 0.5;

      b.mesh.position.x = wrappedX + Math.sin(t * b.bobFreq) * b.bobAmpX;
      b.mesh.position.y = wrappedY + Math.cos(t * b.bobFreq * 0.85) * b.bobAmpY;
      b.mesh.position.z = b.baseZ + Math.sin(t * 0.32) * 0.38;

      b.mesh.rotation.x += delta * b.rotSpeedX;
      b.mesh.rotation.y += delta * b.rotSpeedY;
      b.mesh.rotation.z += delta * b.rotSpeedZ;
    }
  }

  function tick() {
    if (disposed || !isVisible) return;
    const rawDelta = clock.getDelta();
    const delta = Math.min(rawDelta, 0.05);
    updateScene(delta);
    renderer.render(scene, camera);
    scheduleNextFrame();
  }

  // Initial draw
  renderer.render(scene, camera);
  if (!reducedMotion) {
    scheduleNextFrame();
  }

  return () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    window.removeEventListener('pointermove', onPointerMove);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();

    beanGeometry.dispose();
    albedoMap.dispose();
    bumpMap.dispose();
    materials.forEach((m) => m.dispose());
    envTarget.dispose();
    renderer.dispose();

    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }
  };
}
