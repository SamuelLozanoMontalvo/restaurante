import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface SurfaceARTexts {
  loading: string;
  detecting: string;
  tapToPlace: string;
  rotateHint: string;
  exit: string;
}

export async function isSurfaceARSupported(): Promise<boolean> {
  const xr = (navigator as any).xr;
  if (!xr) return false;
  try {
    return await xr.isSessionSupported('immersive-ar');
  } catch {
    return false;
  }
}

/**
 * WebXR AR with real surface detection.
 * 1. Shows a reticle on detected surfaces (the object does NOT appear yet).
 * 2. Tap once to place the dish on the surface.
 * 3. After placing, the dish is fixed: it can only be rotated horizontally
 *    (one-finger swipe left/right). No move, no scale.
 */
export async function startSurfaceAR(
  modelUrl: string,
  texts: SurfaceARTexts,
  onEnd: () => void,
): Promise<void> {
  const xr = (navigator as any).xr;

  const anchor = new THREE.Group();
  anchor.visible = false;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8a8a, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(1, 3, 2);
  scene.add(sun);
  scene.add(anchor);

  const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.15, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  reticle.matrixAutoUpdate = false;
  reticle.visible = false;
  scene.add(reticle);

  const camera = new THREE.PerspectiveCamera();
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local');
  renderer.setClearColor(0x000000, 0);

  // DOM overlay (instructions, exit button, rotate gesture).
  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:2147483647;font-family:inherit;touch-action:none;background:transparent;';
  const msg = document.createElement('div');
  msg.style.cssText =
    'position:absolute;left:50%;bottom:32px;transform:translateX(-50%);max-width:88%;text-align:center;' +
    'padding:10px 18px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font-size:14px;';
  msg.textContent = texts.detecting;
  const exit = document.createElement('button');
  exit.textContent = texts.exit;
  exit.style.cssText =
    'position:absolute;top:16px;right:16px;padding:8px 16px;border-radius:999px;border:0;' +
    'background:#ECE8D9;color:#1B2F19;font-weight:600;font-size:13px;';
  overlay.append(msg, exit);
  document.body.appendChild(overlay);
  // Prevent overlay interaction from also being treated as an XR "select".
  exit.addEventListener('beforexrselect', (e) => e.preventDefault());

  const session = await xr.requestSession('immersive-ar', {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay'],
    domOverlay: { root: overlay },
  });
  await renderer.xr.setSession(session);

  msg.textContent = texts.loading;
  try {
    const gltf = await new GLTFLoader().loadAsync(modelUrl);
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    // Center horizontally and sit the bottom on the surface.
    model.position.set(-center.x, -box.min.y, -center.z);
    anchor.add(model);
  } catch (err) {
    msg.textContent = 'Error: ' + String((err as Error)?.message ?? err);
  }
  msg.textContent = texts.detecting;

  const viewerSpace = await session.requestReferenceSpace('viewer');
  const hitTestSource = await session.requestHitTestSource({ space: viewerSpace });

  let placed = false;

  session.addEventListener('select', () => {
    if (placed || !reticle.visible) return;
    const pos = new THREE.Vector3();
    reticle.matrix.decompose(pos, new THREE.Quaternion(), new THREE.Vector3());
    anchor.position.copy(pos);
    anchor.visible = true;
    reticle.visible = false;
    placed = true;
    msg.textContent = texts.rotateHint;
  });

  // Rotation only, left <-> right.
  let lastX: number | null = null;
  overlay.addEventListener('pointerdown', (e) => {
    if (e.target === exit) return;
    lastX = e.clientX;
  });
  overlay.addEventListener('pointermove', (e) => {
    if (!placed || lastX === null) return;
    anchor.rotation.y += (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
  });
  const endDrag = () => {
    lastX = null;
  };
  overlay.addEventListener('pointerup', endDrag);
  overlay.addEventListener('pointercancel', endDrag);

  renderer.setAnimationLoop((_t, frame) => {
    try {
    if (frame && !placed) {
      const results = frame.getHitTestResults(hitTestSource);
      if (results.length) {
        const pose = results[0].getPose(renderer.xr.getReferenceSpace()!);
        if (pose) {
          reticle.visible = true;
          reticle.matrix.fromArray(pose.transform.matrix);
          msg.textContent = texts.tapToPlace;
        }
      } else {
        reticle.visible = false;
        msg.textContent = texts.detecting;
      }
    }
    renderer.render(scene, camera);
    } catch (err) {
      msg.textContent = 'Error: ' + String((err as Error)?.message ?? err);
    }
  });

  exit.addEventListener('click', () => session.end());
  session.addEventListener('end', () => {
    renderer.setAnimationLoop(null);
    hitTestSource.cancel?.();
    renderer.dispose();
    overlay.remove();
    onEnd();
  });
}
