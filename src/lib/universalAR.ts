import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface UniversalARTexts {
  detecting: string;
  tapToPlace: string;
  placeBtn: string;
  repositionBtn: string;
  rotateHint: string;
  photoBtn: string;
  photoSuccess: string;
  close: string;
  cameraError: string;
}

export interface UniversalARSession {
  canvas: HTMLCanvasElement;
  video: HTMLVideoElement;
  container: HTMLDivElement;
  placeDish: () => void;
  repositionDish: () => void;
  takeSnapshot: () => Promise<string | null>;
  destroy: () => void;
  isPlaced: () => boolean;
}

/**
 * Creates a soft radial shadow texture for the dish contact shadow.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48,
  );
  gradient.addColorStop(0, 'rgba(10, 10, 10, 0.75)');
  gradient.addColorStop(0.3, 'rgba(15, 15, 15, 0.45)');
  gradient.addColorStop(0.7, 'rgba(20, 20, 20, 0.15)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Initializes the Universal Camera-based AR Engine.
 * Runs on 100% of mobile browsers with camera access (iOS Safari, iOS Chrome,
 * Android Chrome, Samsung Internet, Firefox, WhatsApp WebView, Instagram WebView).
 */
export async function startUniversalAR(
  container: HTMLDivElement,
  modelUrl: string,
  onStateChange: (state: { placed: boolean; loading: boolean; error?: string }) => void,
): Promise<UniversalARSession> {
  // 1. Request rear camera stream
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
      audio: false,
    });
  } catch (err) {
    onStateChange({ placed: false, loading: false, error: 'camera_permission_denied' });
    throw err;
  }

  // 2. Setup background video element
  const video = document.createElement('video');
  video.autoplay = true;
  video.muted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', 'true');
  video.setAttribute('webkit-playsinline', 'true');
  video.srcObject = stream;
  video.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none;';
  container.appendChild(video);

  await video.play().catch(() => {});

  // 3. Setup Three.js WebGL Renderer
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.05, 50);

  // Position camera looking down towards table (~38 degrees down)
  const cameraHeight = 1.0;
  const tableDistance = 1.1;
  camera.position.set(0, cameraHeight, tableDistance);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const canvas = renderer.domElement;
  canvas.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;z-index:1;touch-action:none;';
  container.appendChild(canvas);

  // 4. Lighting setup
  const hemiLight = new THREE.HemisphereLight(0xfff8ee, 0x444455, 1.8);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffaed, 2.2);
  sunLight.position.set(1.5, 3.5, 1.8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 0.1;
  sunLight.shadow.camera.far = 10;
  sunLight.shadow.camera.left = -1;
  sunLight.shadow.camera.right = 1;
  sunLight.shadow.camera.top = 1;
  sunLight.shadow.camera.bottom = -1;
  sunLight.shadow.bias = -0.001;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xddeeff, 0.8);
  fillLight.position.set(-1.8, 2, -1.2);
  scene.add(fillLight);

  // 5. Reticle (Table Surface Placement Ring)
  const reticleGroup = new THREE.Group();
  reticleGroup.position.set(0, 0, 0);

  // Outer glowing ring
  const ringGeom = new THREE.RingGeometry(0.18, 0.20, 64);
  ringGeom.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const ringMesh = new THREE.Mesh(ringGeom, ringMat);
  reticleGroup.add(ringMesh);

  // Inner subtle disk
  const diskGeom = new THREE.CircleGeometry(0.17, 64);
  diskGeom.rotateX(-Math.PI / 2);
  const diskMat = new THREE.MeshBasicMaterial({
    color: 0x1b2f19,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.25,
  });
  const diskMesh = new THREE.Mesh(diskGeom, diskMat);
  reticleGroup.add(diskMesh);

  // Center crosshair / dot
  const dotGeom = new THREE.CircleGeometry(0.02, 32);
  dotGeom.rotateX(-Math.PI / 2);
  const dotMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
  });
  const dotMesh = new THREE.Mesh(dotGeom, dotMat);
  reticleGroup.add(dotMesh);

  scene.add(reticleGroup);

  // 6. Contact Shadow Plane for the Dish
  const shadowGeom = new THREE.PlaneGeometry(0.55, 0.55);
  shadowGeom.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(shadowGeom, shadowMat);
  contactShadow.position.set(0, 0.002, 0);
  contactShadow.visible = false;
  scene.add(contactShadow);

  // 7. Dish Anchor Group
  const dishAnchor = new THREE.Group();
  dishAnchor.visible = false;
  scene.add(dishAnchor);

  // Virtual horizontal table plane for raycasting
  const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const raycaster = new THREE.Raycaster();

  let placed = false;
  let modelLoaded = false;
  let initialScale = 1;
  let currentScale = 1;

  // Load the 3D GLTF/GLB model
  onStateChange({ placed: false, loading: true });
  new GLTFLoader().load(
    modelUrl,
    (gltf) => {
      const model = gltf.scene;

      // Center model bounding box & calculate realistic tabletop scale (~26cm plate)
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z);

      // Target size roughly 0.26m - 0.30m (standard restaurant dish)
      const targetSize = 0.28;
      initialScale = maxDim > 0 ? targetSize / maxDim : 1;
      currentScale = initialScale;
      model.scale.setScalar(initialScale);

      // Recalculate box after scaling
      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = scaledBox.getCenter(new THREE.Vector3());

      // Center horizontally and rest bottom flush with table (y=0)
      model.position.set(-center.x, -scaledBox.min.y, -center.z);

      // Enable shadows for all meshes
      model.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      dishAnchor.add(model);
      modelLoaded = true;
      onStateChange({ placed: false, loading: false });
    },
    undefined,
    (err) => {
      console.error('Failed to load 3D model in Universal AR', err);
      onStateChange({ placed: false, loading: false, error: 'model_load_failed' });
    },
  );

  // Resize handler
  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // Device orientation / Gyro tilt adaptation
  const onOrientation = (e: DeviceOrientationEvent) => {
    if (e.beta !== null && e.gamma !== null) {
      // Beta: tilt front/back (-180 to 180 deg)
      // Clamped around typical table-viewing angles (20 to 65 deg)
      const pitchDeg = Math.min(Math.max(e.beta, 15), 75);
      const pitchRad = THREE.MathUtils.degToRad(pitchDeg);

      // Keep camera distance ~1.3m looking at the table origin
      const dist = 1.35;
      camera.position.y = Math.sin(pitchRad) * dist;
      camera.position.z = Math.cos(pitchRad) * dist;
      camera.lookAt(0, 0, 0);
    }
  };
  if (window.DeviceOrientationEvent) {
    window.addEventListener('deviceorientation', onOrientation);
  }

  // Animation Loop
  let animationId: number;
  let clock = new THREE.Clock();

  const animate = () => {
    animationId = requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Animate reticle pulse when not yet placed
    if (!placed) {
      const pulse = 1.0 + Math.sin(elapsedTime * 3.5) * 0.04;
      reticleGroup.scale.set(pulse, pulse, pulse);
    }

    renderer.render(scene, camera);
  };
  animate();

  // Placement function
  const placeDish = () => {
    if (!modelLoaded) return;
    placed = true;
    reticleGroup.visible = false;
    dishAnchor.position.copy(reticleGroup.position);
    contactShadow.position.set(
      dishAnchor.position.x,
      0.002,
      dishAnchor.position.z,
    );
    contactShadow.visible = true;
    dishAnchor.visible = true;

    // Gentle drop-in animation from 8cm above table
    const startY = 0.08;
    dishAnchor.position.y = startY;
    const dropStart = performance.now();
    const duration = 280;

    const animateDrop = (now: number) => {
      const progress = Math.min((now - dropStart) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      dishAnchor.position.y = (1 - easeOut) * startY;
      if (progress < 1) {
        requestAnimationFrame(animateDrop);
      } else {
        dishAnchor.position.y = 0;
      }
    };
    requestAnimationFrame(animateDrop);

    onStateChange({ placed: true, loading: false });
  };

  // Reposition / pick up dish function
  const repositionDish = () => {
    placed = false;
    reticleGroup.visible = true;
    dishAnchor.visible = false;
    contactShadow.visible = false;
    onStateChange({ placed: false, loading: false });
  };

  // Touch & Pointer Gesture Handling (Drag, Rotate, Pinch)
  let activePointers: Map<number, { x: number; y: number }> = new Map();
  let prevDistance: number | null = null;
  let prevCenter: { x: number; y: number } | null = null;
  let prevAngle: number | null = null;
  let isDraggingOnTable = false;

  const getPointerPos = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((e.clientY - rect.top) / rect.height) * 2 + 1,
      clientX: e.clientX,
      clientY: e.clientY,
    };
  };

  const getTableIntersection = (ndcX: number, ndcY: number): THREE.Vector3 | null => {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const target = new THREE.Vector3();
    const hit = raycaster.ray.intersectPlane(tablePlane, target);
    return hit ? target : null;
  };

  const onPointerDown = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      if (!placed) {
        // Update reticle position on tap
        const pos = getPointerPos(e);
        const hit = getTableIntersection(pos.x, pos.y);
        if (hit) {
          reticleGroup.position.set(hit.x, 0, hit.z);
        }
      } else {
        // Start dragging placed dish
        isDraggingOnTable = true;
      }
    } else if (activePointers.size === 2) {
      isDraggingOnTable = false;
      const pts = Array.from(activePointers.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      prevDistance = Math.hypot(dx, dy);
      prevCenter = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      prevAngle = Math.atan2(dy, dx);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Single touch: Drag on table or move reticle
    if (activePointers.size === 1) {
      const pos = getPointerPos(e);
      const hit = getTableIntersection(pos.x, pos.y);
      if (hit) {
        if (!placed) {
          reticleGroup.position.set(hit.x, 0, hit.z);
        } else if (isDraggingOnTable) {
          dishAnchor.position.set(hit.x, 0, hit.z);
          contactShadow.position.set(hit.x, 0.002, hit.z);
        }
      }
    } else if (activePointers.size === 2 && prevDistance !== null) {
      // Two touches: Pinch to scale + twist to rotate
      const pts = Array.from(activePointers.values());
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const newDistance = Math.hypot(dx, dy);
      const newAngle = Math.atan2(dy, dx);

      // Scale
      const scaleDelta = newDistance / prevDistance;
      currentScale = Math.min(Math.max(currentScale * scaleDelta, initialScale * 0.5), initialScale * 2.6);
      dishAnchor.children[0]?.scale.setScalar(currentScale);
      contactShadow.scale.setScalar(currentScale / initialScale);

      // Rotate
      if (prevAngle !== null) {
        const angleDelta = newAngle - prevAngle;
        dishAnchor.rotation.y -= angleDelta;
      }

      prevDistance = newDistance;
      prevAngle = newAngle;
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      prevDistance = null;
      prevCenter = null;
      prevAngle = null;
    }
    if (activePointers.size === 0) {
      isDraggingOnTable = false;
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  // Take photo / snapshot feature
  const takeSnapshot = async (): Promise<string | null> => {
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = video.videoWidth || renderer.domElement.width;
      offscreen.height = video.videoHeight || renderer.domElement.height;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return null;

      // Draw camera video frame
      ctx.drawImage(video, 0, 0, offscreen.width, offscreen.height);

      // Draw WebGL dish overlay on top
      ctx.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);

      return offscreen.toDataURL('image/jpeg', 0.92);
    } catch {
      return null;
    }
  };

  // Cleanup function
  const destroy = () => {
    cancelAnimationFrame(animationId);
    window.removeEventListener('resize', handleResize);
    if (window.DeviceOrientationEvent) {
      window.removeEventListener('deviceorientation', onOrientation);
    }
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);

    stream.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    video.remove();
    canvas.remove();

    renderer.dispose();
    ringGeom.dispose();
    ringMat.dispose();
    diskGeom.dispose();
    diskMat.dispose();
    dotGeom.dispose();
    dotMat.dispose();
    shadowGeom.dispose();
    shadowMat.dispose();
  };

  return {
    canvas,
    video,
    container,
    placeDish,
    repositionDish,
    takeSnapshot,
    destroy,
    isPlaced: () => placed,
  };
}
