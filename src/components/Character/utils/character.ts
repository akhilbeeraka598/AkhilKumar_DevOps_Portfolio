import * as THREE from "three";
import { DRACOLoader, GLTF, GLTFLoader } from "three-stdlib";
import { setCharTimeline, setAllTimeline } from "../../utils/GsapScroll";
import { decryptFile } from "./decrypt";

/** Create a subtle 6-panel seam texture for the white cap crown. */
function createCapPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f2f2f4";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical panel seam lines (6 panels around circumference)
  ctx.strokeStyle = "#a2a2aa";
  ctx.lineWidth = 4;
  const panelCount = 6;
  for (let i = 0; i < panelCount; i++) {
    const x = (i / panelCount) * canvas.width + 85;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Subtle horizontal stitch line near bottom rim
  ctx.strokeStyle = "#b8b8c0";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height - 24);
  ctx.lineTo(canvas.width, canvas.height - 24);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Build a curved baseball cap visor/bill geometry in cap-local coordinates. */
function createCurvedVisorGeometry(thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const steps = 28;
  // Back edge hugging the front forehead rim (from left -0.98 to right +0.98)
  for (let i = 0; i <= steps; i++) {
    const t = -1 + (2 * i) / steps;
    const x = t * 0.98;
    const z = Math.sqrt(Math.max(0, 1.08 * 1.08 - x * x)) * 1.1;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  // Front rounded visor curve extending forward (+Z)
  for (let i = steps; i >= 0; i--) {
    const t = -1 + (2 * i) / steps;
    const x = t * 0.98;
    const zFront = 1.1 + 0.66 * Math.pow(Math.cos((t * Math.PI) / 2), 0.72);
    shape.lineTo(x, zFront);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 4,
    curveSegments: 24,
  });
  // Map extruded XY -> XZ (shape Y becomes +Z forward, extrude Z becomes -Y thickness)
  geom.rotateX(Math.PI / 2);

  // Anchor the back edge flush at y=0 inside the cap rim; only curve the extending front bill
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const zBack = Math.sqrt(Math.max(0, 1.08 * 1.08 - x * x)) * 1.1;
    const progress = Math.max(0, Math.min(1, (z - zBack) / 0.65));
    const archDrop = -0.11 * x * x * progress;
    const frontLift = 0.09 * progress;
    pos.setY(i, y + archDrop + frontLift);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/** Build a low-profile white 6-panel baseball cap with curved front visor. */
function createWhiteCap(): THREE.Group {
  const capGroup = new THREE.Group();
  capGroup.name = "CharacterCap";

  const capTexture = createCapPanelTexture();
  const whiteCapMat = new THREE.MeshStandardMaterial({
    color: 0xf4f4f6,
    map: capTexture,
    roughness: 0.42,
    metalness: 0.02,
  });

  const whiteSolidMat = new THREE.MeshStandardMaterial({
    color: 0xf2f2f5,
    roughness: 0.38,
    metalness: 0.02,
  });

  const blackTrimMat = new THREE.MeshStandardMaterial({
    color: 0x111114,
    roughness: 0.35,
    metalness: 0.05,
  });

  // Low-profile 6-panel baseball cap crown clearing the forehead skull cleanly
  const crownGeo = new THREE.SphereGeometry(
    1,
    48,
    32,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.5
  );
  const crown = new THREE.Mesh(crownGeo, whiteCapMat);
  crown.scale.set(1.11, 0.94, 1.18);
  crown.castShadow = true;
  crown.receiveShadow = true;
  capGroup.add(crown);

  // Sleek thin black sweatband/piping tucked flush at the cap base
  const bandGeo = new THREE.TorusGeometry(1.1, 0.022, 16, 64);
  const band = new THREE.Mesh(bandGeo, blackTrimMat);
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.005, 1.07, 1.0);
  band.position.y = 0.006;
  band.castShadow = false;
  capGroup.add(band);

  // Top crown button
  const buttonGeo = new THREE.SphereGeometry(0.082, 24, 16);
  const button = new THREE.Mesh(buttonGeo, whiteSolidMat);
  button.scale.set(1, 0.55, 1);
  button.position.set(0, 0.94, 0);
  button.castShadow = true;
  capGroup.add(button);

  // Curved front baseball cap visor anchored seamlessly into the cap rim (no gap)
  const visorTop = new THREE.Mesh(createCurvedVisorGeometry(0.03), whiteSolidMat);
  visorTop.position.y = 0.015;
  visorTop.castShadow = false;
  visorTop.receiveShadow = true;
  capGroup.add(visorTop);

  const visorUnder = new THREE.Mesh(createCurvedVisorGeometry(0.016), blackTrimMat);
  visorUnder.scale.set(0.985, 1, 0.99);
  visorUnder.position.y = -0.002;
  visorUnder.castShadow = false;
  capGroup.add(visorUnder);

  return capGroup;
}

/** Create a soft pearly-white teeth texture with subtle vertical tooth shading. */
function createTeethTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#e2e5ee");
  grad.addColorStop(0.25, "#f7f8fb");
  grad.addColorStop(0.75, "#f7f8fb");
  grad.addColorStop(1, "#e5e8f0");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Very subtle soft tooth-division shading (6 visible front teeth)
  const dividers = [0.16, 0.31, 0.5, 0.69, 0.84];
  dividers.forEach((pos) => {
    const cx = pos * canvas.width;
    const divGrad = ctx.createLinearGradient(cx - 10, 0, cx + 10, 0);
    divGrad.addColorStop(0, "rgba(180, 185, 200, 0)");
    divGrad.addColorStop(0.5, "rgba(165, 170, 188, 0.32)");
    divGrad.addColorStop(1, "rgba(180, 185, 200, 0)");
    ctx.fillStyle = divGrad;
    ctx.fillRect(cx - 10, 0, 20, canvas.height);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Approximate front surface Z of the character face around the mouth. */
function getFaceSurfaceZ(x: number, y: number): number {
  return 0.96 - 0.54 * x * x - 0.36 * Math.max(0, 12.66 - y);
}

/** Smooth crescent smile outline parameterized by theta in [0, 2*PI). */
function getSmilePoint(theta: number, scale = 1.0): { x: number; y: number } {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const x = 0.395 * scale * c;
  const cornerY = 12.64;
  let y: number;
  if (s >= 0) {
    // Cheerful upturned smile top edge (higher toward corners/cheeks, smooth rounded ends)
    y =
      cornerY +
      (0.032 * c * c * Math.pow(s, 0.35) + 0.015 * Math.pow(s, 0.7)) * scale;
  } else {
    // Deep, smooth U-shaped lower smile curve
    y = cornerY - 0.185 * Math.pow(-s, 0.72) * scale;
  }
  return { x, y };
}

/** Smile upper & lower Y bounds for X in [-0.395, 0.395]. */
function getSmileBounds(x: number): { top: number; bot: number } {
  const ratio = Math.max(-1, Math.min(1, x / 0.395));
  const thetaTop = Math.acos(ratio);
  const thetaBot = Math.PI * 2 - thetaTop;
  return {
    top: getSmilePoint(thetaTop).y,
    bot: getSmilePoint(thetaBot).y,
  };
}

/** Curved horizontal separation between upper and lower teeth that smiles upward. */
function getTeethGapY(x: number): number {
  const norm = Math.min(1, Math.abs(x) / 0.395);
  return 12.555 + 0.055 * Math.pow(norm, 1.8);
}

/** Bend a flat XY mesh onto the curved face surface. */
function bendGeometryToFace(geom: THREE.BufferGeometry, zOffset: number) {
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, getFaceSurfaceZ(x, y) + zOffset + z);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
}

/** Build smooth flush lip rim, dark mouth cavity, and natural curved upper/lower teeth. */
function createSmileGroup(): THREE.Group {
  const group = new THREE.Group();
  group.name = "SmileTeethGroup";

  const segments = 64;
  const outline2D: THREE.Vector2[] = [];
  const curve3DPoints: THREE.Vector3[] = [];

  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const { x, y } = getSmilePoint(theta, 1.0);
    outline2D.push(new THREE.Vector2(x, y));
    curve3DPoints.push(new THREE.Vector3(x, y, getFaceSurfaceZ(x, y) - 0.004));
  }

  // 1. Smooth flush rounded skin lip rim
  const rimCurve = new THREE.CatmullRomCurve3(curve3DPoints, true, "centripetal");
  const rimGeo = new THREE.TubeGeometry(rimCurve, 96, 0.022, 20, true);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xb67556,
    roughness: 0.48,
    metalness: 0.02,
  });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.castShadow = false;
  rimMesh.receiveShadow = true;
  group.add(rimMesh);

  // 2. Dark inner mouth cavity behind teeth
  const cavityShape = new THREE.Shape(outline2D);
  const cavityGeo = new THREE.ShapeGeometry(cavityShape, 40);
  bendGeometryToFace(cavityGeo, -0.044);
  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x16070a,
    roughness: 0.95,
    metalness: 0.0,
  });
  const cavityMesh = new THREE.Mesh(cavityGeo, cavityMat);
  cavityMesh.castShadow = false;
  cavityMesh.receiveShadow = false;
  group.add(cavityMesh);

  // 3. Single smooth pearly-white rounded teeth mesh (no diagonal bevel artifacts)
  const teethTex = createTeethTexture();
  const teethMat = new THREE.MeshStandardMaterial({
    color: 0xf7f8fb,
    map: teethTex,
    emissive: 0x1a1b22,
    roughness: 0.2,
    metalness: 0.02,
  });

  const teethOutline: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const pt = getSmilePoint(theta, 0.91);
    teethOutline.push(new THREE.Vector2(pt.x, pt.y));
  }
  const teethGeo = new THREE.ExtrudeGeometry(new THREE.Shape(teethOutline), {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.004,
    bevelSegments: 5,
    curveSegments: 32,
  });
  const tUV = teethGeo.attributes.uv as THREE.BufferAttribute;
  const tPos = teethGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < tPos.count; i++) {
    tUV.setXY(
      i,
      (tPos.getX(i) + 0.36) / 0.72,
      (tPos.getY(i) - 12.46) / 0.22
    );
  }
  tUV.needsUpdate = true;
  bendGeometryToFace(teethGeo, -0.014);
  const teethMesh = new THREE.Mesh(teethGeo, teethMat);
  teethMesh.castShadow = false;
  teethMesh.receiveShadow = false;
  group.add(teethMesh);

  // 4. Clean symmetrical curved smile line dividing upper & lower teeth
  const gapPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 28; i++) {
    const x = -0.355 + (0.71 * i) / 28;
    const y = getTeethGapY(x);
    gapPoints.push(new THREE.Vector3(x, y, getFaceSurfaceZ(x, y) + 0.008));
  }
  const gapCurve = new THREE.CatmullRomCurve3(gapPoints);
  const gapGeo = new THREE.TubeGeometry(gapCurve, 48, 0.0065, 10, false);
  const gapMat = new THREE.MeshStandardMaterial({
    color: 0x1e0b0f,
    roughness: 0.85,
    metalness: 0.0,
  });
  const gapMesh = new THREE.Mesh(gapGeo, gapMat);
  gapMesh.castShadow = false;
  gapMesh.receiveShadow = false;
  group.add(gapMesh);

  return group;
}

/** Sculpt a cheerful crescent smile opening, lifted cheeks/brows, and natural teeth. */
function applySmileExpression(character: THREE.Object3D) {
  const faceMesh = character.getObjectByName("Plane007") as THREE.Mesh | undefined;
  if (faceMesh && faceMesh.geometry) {
    const geom = faceMesh.geometry;
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const count = pos.count;

    const isMouthHole = new Uint8Array(count);

    for (let i = 0; i < count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      const absX = Math.abs(x);

      // Mark vertices strictly inside the smile opening for clean triangle removal (keep Z smooth!)
      if (x >= -0.37 && x <= 0.37 && y > 12.44 && y < 12.69 && z > 0.72) {
        const { top, bot } = getSmileBounds(x);
        if (y <= top - 0.006 && y >= bot + 0.006) {
          isMouthHole[i] = 1;
        }
      }

      // Warm symmetric cheek lift for a genuine happy smile
      if (absX >= 0.28 && absX < 0.84 && y > 12.58 && y < 13.08 && z > 0.56) {
        const cx = Math.sin(((absX - 0.28) / 0.56) * Math.PI);
        const cy = Math.sin(((y - 12.58) / 0.50) * Math.PI);
        const w = Math.max(0, cx * cy);
        y += 0.048 * w;
        z += 0.026 * w;
      }

      // Slightly open upper eyelids for a warm, happy gaze
      if (absX > 0.12 && absX < 0.68 && y > 13.34 && y < 13.52 && z > 0.72) {
        const ex = Math.sin(((absX - 0.12) / 0.56) * Math.PI);
        const ey = Math.sin(((y - 13.34) / 0.18) * Math.PI);
        y += 0.025 * Math.max(0, ex * ey);
      }

      pos.setXYZ(i, x, y, z);
    }

    if (geom.index) {
      const idx = geom.index;
      const kept: number[] = [];
      for (let i = 0; i < idx.count; i += 3) {
        const a = idx.getX(i);
        const b = idx.getX(i + 1);
        const c = idx.getX(i + 2);
        if (isMouthHole[a] && isMouthHole[b] && isMouthHole[c]) {
          continue;
        }
        kept.push(a, b, c);
      }
      geom.setIndex(kept);
    }

    pos.needsUpdate = true;
    geom.computeVertexNormals();
  }

  // Gently lift inner eyebrows so the eyes look cheerful (kept cleanly below the cap visor)
  const eyebrowMesh = character.getObjectByName("Eyebrow") as THREE.Mesh | undefined;
  if (eyebrowMesh && eyebrowMesh.geometry) {
    const pos = eyebrowMesh.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const innerT = Math.max(0, 1 - Math.abs(x) / 0.72);
      pos.setY(i, y + 0.018 * innerT);
    }
    pos.needsUpdate = true;
    eyebrowMesh.geometry.computeVertexNormals();
  }

  // Attach smile group to headBone (spine006)
  const headBone = character.getObjectByName("spine006");
  if (headBone && !headBone.getObjectByName("SmileTeethGroup")) {
    character.updateMatrixWorld(true);
    const originLocal = headBone.worldToLocal(new THREE.Vector3(0, 0, 0));
    const headWorldQuat = new THREE.Quaternion();
    headBone.getWorldQuaternion(headWorldQuat);

    const smileGroup = createSmileGroup();
    smileGroup.position.copy(originLocal);
    smileGroup.quaternion.copy(headWorldQuat).invert();
    headBone.add(smileGroup);
  }
}

/** Apply reference character colors across meshes and attach the white cap. */
function styleCharacter(character: THREE.Object3D) {
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xb67556,
    roughness: 0.48,
    metalness: 0.02,
  });

  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0x26262a,
    roughness: 0.72,
    metalness: 0.04,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b0e,
    roughness: 0.58,
    metalness: 0.02,
  });

  const eyebrowMat = new THREE.MeshStandardMaterial({
    color: 0x08080a,
    roughness: 0.65,
    metalness: 0.0,
  });

  const pantMat = new THREE.MeshStandardMaterial({
    color: 0x16181e,
    roughness: 0.78,
    metalness: 0.03,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x19191d,
    roughness: 0.55,
    metalness: 0.05,
  });

  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xe6e6ea,
    roughness: 0.6,
    metalness: 0.02,
  });

  character.traverse((child: THREE.Object3D) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = true;

    const cleanName = mesh.name.replace(/\./g, "");

    if (
      cleanName === "Plane007" ||
      cleanName === "Ear001" ||
      cleanName === "Neck" ||
      cleanName === "Hand"
    ) {
      mesh.material = skinMat;
    } else if (cleanName === "BODYSHIRT") {
      mesh.material = shirtMat;
    } else if (cleanName === "hair") {
      mesh.material = hairMat;
      // Tuck hair cleanly inside the cap crown so no hair protrudes through the cap sides
      mesh.scale.multiply(new THREE.Vector3(0.80, 0.62, 0.68));
      mesh.position.y -= 0.30;
      mesh.position.z -= 0.14;
    } else if (cleanName === "Eyebrow") {
      mesh.material = eyebrowMat;
    } else if (cleanName === "Pant") {
      mesh.material = pantMat;
    } else if (cleanName === "Shoe") {
      mesh.material = shoeMat;
    } else if (cleanName === "Sole") {
      mesh.material = soleMat;
    }
  });

  // Apply cheerful crescent smile with natural teeth & lifted cheeks
  applySmileExpression(character);

  // Attach white cap to head bone (spine006) aligned over the forehead
  const headBone = character.getObjectByName("spine006");
  const hairNode = character.getObjectByName("hair");
  if (headBone && !headBone.getObjectByName("CharacterCap")) {
    const cap = createWhiteCap();
    if (hairNode) {
      cap.position.set(
        hairNode.position.x,
        hairNode.position.y + 0.35,
        hairNode.position.z + 0.30
      );
      cap.rotation.copy(hairNode.rotation);
    } else {
      cap.position.set(0, 1.56, 0.17);
    }
    headBone.add(cap);
  }

  // Add black crewneck collar ring around neck base
  const neckBone = character.getObjectByName("spine005");
  if (neckBone && !neckBone.getObjectByName("ShirtCollar")) {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.49, 0.09, 16, 40),
      new THREE.MeshStandardMaterial({
        color: 0x0d0d10,
        roughness: 0.45,
        metalness: 0.05,
      })
    );
    collar.name = "ShirtCollar";
    collar.rotation.x = Math.PI / 2 + 0.18;
    collar.position.set(0, -0.05, 0.04);
    neckBone.add(collar);
  }
}

const setCharacter = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
) => {
  const loader = new GLTFLoader();
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath("/draco/");
  loader.setDRACOLoader(dracoLoader);

  const loadCharacter = () => {
    return new Promise<GLTF | null>(async (resolve, reject) => {
      try {
        const encryptedBlob = await decryptFile(
          "/models/character.enc",
          "Character3D#@"
        );
        const blobUrl = URL.createObjectURL(new Blob([encryptedBlob]));

        let character: THREE.Object3D;
        loader.load(
          blobUrl,
          async (gltf) => {
            character = gltf.scene;
            styleCharacter(character);
            await renderer.compileAsync(character, camera, scene);
            resolve(gltf);
            setCharTimeline(character, camera);
            setAllTimeline();
            character!.getObjectByName("footR")!.position.y = 3.36;
            character!.getObjectByName("footL")!.position.y = 3.36;
            dracoLoader.dispose();
          },
          undefined,
          (error) => {
            console.error("Error loading GLTF model:", error);
            reject(error);
          }
        );
      } catch (err) {
        reject(err);
        console.error(err);
      }
    });
  };

  return { loadCharacter };
};

export default setCharacter;
