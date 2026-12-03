// import * as THREE from 'three';
// import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
// import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
// import { gsap, reduced } from './motion.js';

// const isMobile = () => window.innerWidth <= 900;

// /** 1. ஸ்டுடியோ லைட்டிங் சூழல் (Studio Reflections) */
// function buildStudioEnvironment(renderer) {
//   const pmrem = new THREE.PMREMGenerator(renderer);
//   const room = new RoomEnvironment();
//   const card = (hex, gain, pos, scale, rotY, rotX = 0) => {
//     const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
//     mat.color.set(hex).multiplyScalar(gain);
//     const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
//     mesh.position.set(...pos);
//     mesh.scale.set(...scale);
//     mesh.rotation.set(rotX, rotY, 0);
//     room.add(mesh);
//   };
//   card('#ffffff', 3.4, [0, 7.5, 5], [4.2, 2.4, 1], 0);
//   card('#e8f2ff', 1.6, [6.5, 1.4, 2.4], [3.2, 4, 1], -0.95);
//   card('#d8efe4', 0.9, [-6, 0.4, -3], [3.2, 3.4, 1], 0.95);
//   card('#fdfbf7', 1.0, [0, -5, 3.5], [8, 3, 1], 0, -Math.PI / 2.4);

//   const target = pmrem.fromScene(room, 0.04);
//   room.traverse((o) => {
//     o.geometry?.dispose?.();
//     o.material?.dispose?.();
//   });
//   pmrem.dispose();
//   return { texture: target.texture, dispose: () => target.dispose() };
// }

// /** 2. மாத்திரைக்கு கீழே விழும் மென்மையான நிழல் (Contact Shadow) */
// function buildContactTexture() {
//   const size = 128;
//   const canvas = document.createElement('canvas');
//   canvas.width = canvas.height = size;
//   const ctx = canvas.getContext('2d');
//   const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
//   g.addColorStop(0, 'rgba(22,52,42,0.20)');
//   g.addColorStop(0.45, 'rgba(22,52,42,0.08)');
//   g.addColorStop(1, 'rgba(22,52,42,0)');
//   ctx.fillStyle = g;
//   ctx.fillRect(0, 0, size, size);
//   const tex = new THREE.CanvasTexture(canvas);
//   tex.colorSpace = THREE.SRGBColorSpace;
//   return tex;
// }

// /** 3. மாத்திரையின் மாவு போன்ற நுண்ணிய சொரசொரப்பு (Pressed Powder Micro-Grain) */
// function createPowderGrainTexture() {
//   const size = 256;
//   const c = document.createElement('canvas');
//   c.width = c.height = size;
//   const ctx = c.getContext('2d');
//   ctx.fillStyle = '#dcdcdc';
//   ctx.fillRect(0, 0, size, size);
//   for (let i = 0; i < 6500; i++) {
//     const v = 195 + Math.floor(Math.random() * 60);
//     ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
//     ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
//   }
//   const tex = new THREE.CanvasTexture(c);
//   tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
//   tex.repeat.set(3, 3);
//   return tex;
// }

// /** 4. உள்ளே இருக்கும் துகள்களுக்கான ஷேடர் (Molecule Shader) */
// function enhanceMolecules(material) {
//   const uniforms = {
//     uGrainSSS: { value: 0.42 },
//     uGrainGlint: { value: 0.09 },
//   };
//   material.onBeforeCompile = (shader) => {
//     Object.assign(shader.uniforms, uniforms);
//     shader.vertexShader = shader.vertexShader
//       .replace('#include <common>', '#include <common>\nattribute float aGrainSeed;\nvarying float vGrainSeed;')
//       .replace(
//         '#include <begin_vertex>',
//         `
//         #include <begin_vertex>
//         vGrainSeed = aGrainSeed;
//         transformed *= 0.92 + 0.16 * fract(sin(aGrainSeed * 57.3) * 43758.5453);
//       `
//       );
//     shader.fragmentShader = shader.fragmentShader
//       .replace('#include <common>', '#include <common>\nuniform float uGrainSSS;\nuniform float uGrainGlint;\nvarying float vGrainSeed;')
//       .replace(
//         '#include <color_fragment>',
//         `
//         #include <color_fragment>
//         diffuseColor.rgb *= 0.88 + 0.24 * fract(sin(vGrainSeed * 91.7) * 43758.5453);
//       `
//       )
//       .replace(
//         '#include <opaque_fragment>',
//         `
//         {
//           vec3 grainV = normalize(vViewPosition);
//           float grainNdV = saturate(dot(normal, grainV));
//           float grainRim = pow(1.0 - grainNdV, 2.0);
//           outgoingLight += diffuseColor.rgb * grainRim * vec3(0.5, 0.38, 0.3) * uGrainSSS;
//           outgoingLight += vec3(1.0) * pow(1.0 - grainNdV, 7.0) * uGrainGlint * (0.5 + vGrainSeed);
//         }
//         #include <opaque_fragment>`
//       );
//   };
//   material.customProgramCacheKey = () => 'ozora-molecule-v1';
//   return uniforms;
// }

// /** 5. பின்னணி நிறம் (Studio Backdrop Gradient) */
// function buildBackdropTexture() {
//   const size = 256;
//   const canvas = document.createElement('canvas');
//   canvas.width = canvas.height = size;
//   const ctx = canvas.getContext('2d');
//   const g = ctx.createRadialGradient(size / 2, size * 0.42, size * 0.05, size / 2, size * 0.5, size * 0.78);
//   g.addColorStop(0, '#ffffff');
//   g.addColorStop(0.55, '#f6f9f7');
//   g.addColorStop(1, '#e7eeea');
//   ctx.fillStyle = g;
//   ctx.fillRect(0, 0, size, size);
//   const tex = new THREE.CanvasTexture(canvas);
//   tex.colorSpace = THREE.SRGBColorSpace;
//   return tex;
// }

// /** சின்ன வட்ட மாத்திரை துகள்கள் (Micro-Tablet Geometry) */
// function tabletGeometry(rad = 0.056, h = 0.034, seg = 20) {
//   const rim = h * 0.5;
//   const flat = rad - rim;
//   const pts = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(flat, -h / 2)];
//   for (let i = 1; i < 10; i++) {
//     const a = -Math.PI / 2 + (i / 10) * Math.PI;
//     pts.push(new THREE.Vector2(flat + Math.cos(a) * rim, Math.sin(a) * rim));
//   }
//   pts.push(new THREE.Vector2(flat, h / 2), new THREE.Vector2(0, h / 2));
//   return new THREE.LatheGeometry(pts, seg);
// }

// const makeHeroState = () => ({
//   rotZ: -0.45,
//   spin: 0,
//   open: 0,
//   burst: 0,
//   helix: 0,
//   ispin: 0,
//   hz: 0,
//   shiftY: 0,
//   hide: 0,
//   camZ: 10,
//   shiftX: 0,
//   intro: reduced ? 1 : 0,
// });

// function fallbackHero(extS) {
//   return { S: extS || makeHeroState(), destroy() {} };
// }

// export function createHero(canvas, hero, extS) {
//   const isMob = isMobile();
//   const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

//   let renderer;
//   try {
//     renderer = new THREE.WebGLRenderer({
//       canvas,
//       antialias: !lowEnd,
//       alpha: false,
//       powerPreference: 'high-performance',
//     });
//   } catch (err) {
//     console.warn('[hero3d] WebGL unavailable — hero renders as static layout only.', err);
//     return fallbackHero(extS);
//   }

//   let contextLost = false;
//   const onContextLost = (e) => { e.preventDefault(); contextLost = true; };
//   const onContextRestored = () => { contextLost = false; };
//   canvas.addEventListener('webglcontextlost', onContextLost, false);
//   canvas.addEventListener('webglcontextrestored', onContextRestored, false);

//   renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob || lowEnd ? 1.25 : 2));
//   renderer.toneMapping = THREE.ACESFilmicToneMapping;
//   renderer.toneMappingExposure = 1.05;
//   renderer.outputColorSpace = THREE.SRGBColorSpace;
//   renderer.shadowMap.enabled = !lowEnd;
//   renderer.shadowMap.type = THREE.PCFSoftShadowMap;

//   const scene = new THREE.Scene();
//   const backdropTex = buildBackdropTexture();
//   scene.background = backdropTex;
//   const env = buildStudioEnvironment(renderer);
//   scene.environment = env.texture;
//   scene.environmentIntensity = 0.85;

//   const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
//   camera.position.set(0, 0, 10);

//   const rig = new THREE.Group();
//   const cap = new THREE.Group();
//   cap.rotation.order = 'ZYX';
//   rig.add(cap);
//   const stage = new THREE.Group();
//   scene.add(rig, stage);

//   const GREEN = new THREE.Color('#277161');
//   const ORANGE = new THREE.Color('#f38021');
//   const WHITE = new THREE.Color('#ffffff');

//   /* ---------------- லைட்டிங் (Three-Point Studio Lighting) ---------------- */
//   const key = new THREE.DirectionalLight('#ffffff', 1.6);
//   key.position.set(2.5, 4, 5);
//   key.castShadow = !lowEnd;
//   const shadowRes = lowEnd ? 512 : isMob ? 1024 : 1536;
//   key.shadow.mapSize.set(shadowRes, shadowRes);
//   key.shadow.camera.near = 1;
//   key.shadow.camera.far = 16;
//   key.shadow.camera.left = -2.5;
//   key.shadow.camera.right = 2.5;
//   key.shadow.camera.top = 2.5;
//   key.shadow.camera.bottom = -2.5;
//   key.shadow.bias = -0.0005;
//   key.shadow.normalBias = 0.03;
//   stage.add(key, key.target);

//   const fill = new THREE.DirectionalLight('#dce8ff', 0.45);
//   fill.position.set(-3.5, 0.8, 2.5);
//   scene.add(fill);

//   // மாத்திரையின் வட்டமான ஓரம் தெளிவா தெரிய பின்பக்க லைட் (Rim Light)
//   const rim = new THREE.DirectionalLight('#e4f5ed', 0.85);
//   rim.position.set(-2.5, -3.0, -4.0);
//   scene.add(rim);

//   /* ---------------- தரை நிழல் (Grounding Shadows) ---------------- */
//   const shadowGeo = new THREE.PlaneGeometry(8, 8);
//   const shadowMat = new THREE.ShadowMaterial({ color: 0x162c24, opacity: 0.08, transparent: true, depthWrite: false });
//   const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
//   shadowPlane.position.set(0, -0.15, -1.1);
//   shadowPlane.receiveShadow = true;
//   stage.add(shadowPlane);

//   const contactTex = buildContactTexture();
//   const contactGeo = new THREE.PlaneGeometry(4.2, 4.2);
//   const contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.85 });
//   const contact = new THREE.Mesh(contactGeo, contactMat);
//   contact.position.set(0, -0.25, -1.35);
//   contact.renderOrder = 1;
//   stage.add(contact);

//   /* ---------------- 6. Paracetamol 3D மாடல் & ஸ்டுடியோ பாலிஷ் ---------------- */
//   const tabletWrap = new THREE.Group();
//   cap.add(tabletWrap);

//   let tabletMeshes = [];
//   const powderGrainTex = createPowderGrainTexture();

//   const loader = new GLTFLoader();
//   loader.load(
//     './assets/scene (2).glb',
//     (gltf) => {
//       const model = gltf.scene;
//       const meshBox = new THREE.Box3();
//       const toRemove = [];

//       model.traverse((child) => {
//         if (child.isLight || child.isCamera) {
//           toRemove.push(child);
//         } else if (child.isMesh) {
//           child.castShadow = !lowEnd;
//           child.receiveShadow = !lowEnd;

//           if (child.geometry) {
//             child.geometry.computeVertexNormals();
//           }

//           const oldMat = child.material;
//           const baseColor = oldMat?.color ? oldMat.color.clone() : new THREE.Color('#f7f7f4');
//           const isScoreBar = baseColor.r < 0.75 && baseColor.g < 0.75;

//           // நிஜ மாத்திரை மாதிரி மென்மையான பளபளப்பும் மாவு அமைப்பும் (Studio Polish)
//           child.material = new THREE.MeshPhysicalMaterial({
//             color: isScoreBar ? new THREE.Color('#a3a8a5') : new THREE.Color('#faf9f5'),
//             roughness: isScoreBar ? 0.85 : 0.62,
//             metalness: 0.0,
//             roughnessMap: powderGrainTex,
//             bumpMap: powderGrainTex,
//             bumpScale: 0.008,
//             clearcoat: isScoreBar ? 0.0 : 0.14,
//             clearcoatRoughness: 0.45,
//             sheen: 0.35,
//             sheenRoughness: 0.65,
//             sheenColor: new THREE.Color('#ffffff'),
//             envMapIntensity: 1.15,
//           });

//           oldMat?.dispose?.();

//           child.updateWorldMatrix(true, false);
//           meshBox.expandByObject(child);
//           tabletMeshes.push(child);
//         }
//       });

//       toRemove.forEach((obj) => obj.parent?.remove(obj));

//       const center = meshBox.getCenter(new THREE.Vector3());
//       const size = meshBox.getSize(new THREE.Vector3());
//       const maxDim = Math.max(size.x, size.y, size.z) || 1;
//       const targetScale = 2 / maxDim;

//       const pivot = new THREE.Group();
//       model.position.sub(center);
//       pivot.add(model);

//       pivot.scale.setScalar(targetScale);
//       pivot.rotation.x = Math.PI * 0.36;

//       tabletWrap.add(pivot);
//     },
//     undefined,
//     (err) => console.error('Scene 3D model Failed to load scene (2).glb:', err)
//   );

//   /* ---------------- உள்ளே இருக்கும் துகள்கள் (Granules & Micro-Tablets) ---------------- */
//   const N = lowEnd ? 280 : isMob ? 380 : 600;
//   const hash = (x) => {
//     const s = Math.sin(x * 127.1) * 43758.5453;
//     return s - Math.floor(s);
//   };
//   const gGeo = new THREE.SphereGeometry(0.042, lowEnd ? 8 : 12, lowEnd ? 8 : 12);
//   const tGeo = tabletGeometry(0.056, 0.034, lowEnd ? 10 : 18);

//   const isTab = new Uint8Array(N);
//   const slotS = new Int32Array(N);
//   const slotT = new Int32Array(N);
//   let nS = 0;
//   let nT = 0;

//   for (let i = 0; i < N; i++) {
//     if (hash(i * 3.7 + 0.11) > 0.7) {
//       isTab[i] = 1;
//       slotT[i] = nT++;
//     } else {
//       slotS[i] = nS++;
//     }
//   }

//   const seedsS = new Float32Array(nS);
//   const seedsT = new Float32Array(nT);
//   const tabRot = new Array(N);

//   for (let i = 0; i < N; i++) {
//     const seed = Math.random();
//     if (isTab[i]) {
//       seedsT[slotT[i]] = seed;
//       tabRot[i] = new THREE.Quaternion().setFromEuler(
//         new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
//       );
//     } else {
//       seedsS[slotS[i]] = seed;
//     }
//   }

//   gGeo.setAttribute('aGrainSeed', new THREE.InstancedBufferAttribute(seedsS, 1));
//   tGeo.setAttribute('aGrainSeed', new THREE.InstancedBufferAttribute(seedsT, 1));

//   const gMat = new THREE.MeshPhysicalMaterial({
//     color: '#ffffff',
//     roughness: 0.32,
//     metalness: 0,
//     clearcoat: 0.7,
//     clearcoatRoughness: 0.18,
//     envMapIntensity: 1.2,
//   });
//   enhanceMolecules(gMat);

//   const grains = new THREE.InstancedMesh(gGeo, gMat, nS);
//   const tabs = new THREE.InstancedMesh(tGeo, gMat, nT);
//   grains.visible = false;
//   tabs.visible = false;

//   for (const mesh of [grains, tabs]) {
//     mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
//     mesh.frustumCulled = false;
//     cap.add(mesh);
//   }

//   /* ---------------- DNA வடிவம் (DNA Helix Coordinates) ---------------- */
//   const inside = new Array(N);
//   const burst = new Array(N);
//   const helix = [];
//   const scl = new Float32Array(N);
//   const delay = new Float32Array(N);
//   const helixScl = [];
//   const helixTint = [];

//   const bpCount = 36;
//   const rise = 6.6;
//   const radius = 0.85;
//   const phase = 2.09;
//   const stepAngle = (Math.PI * 2) / 10.5;
//   const perStrand = Math.floor(N * 0.24);
//   const baseTotal = N - perStrand * 2;
//   const perHalf = Math.max(2, Math.floor(baseTotal / (bpCount * 2)));
//   const bpAngle = (j) => j * stepAngle + (hash(j + 1) - 0.5) * 0.07;

//   const strandPoint = (u, s) => {
//     const jf = u * (bpCount - 1);
//     const j0 = Math.min(bpCount - 2, Math.floor(jf));
//     const t = jf - j0;
//     const a0 = bpAngle(j0);
//     const a1 = bpAngle(j0 + 1);
//     const a = a0 + (a1 - a0) * t + s * phase;
//     const wob = (hash(u * 97 + s * 13) - 0.5) * 0.035;
//     return new THREE.Vector3(Math.cos(a) * (radius + wob), (u - 0.5) * rise, Math.sin(a) * (radius + wob));
//   };

//   const addPoint = (p, tint, scale) => {
//     const idx = helix.length;
//     helix.push(p);
//     helixTint.push(tint);
//     helixScl.push(scale * (isTab[idx] ? 0.85 : 1) * (0.88 + 0.24 * hash(idx * 2.7 + 1)));
//   };

//   for (let s = 0; s < 2; s++) {
//     for (let k = 0; k < perStrand; k++) {
//       const u = k / Math.max(1, perStrand - 1);
//       addPoint(strandPoint(u, s), s === 0 ? GREEN : WHITE, 1.55);
//     }
//   }

//   for (let j = 0; j < bpCount && helix.length < N; j++) {
//     const u = j / (bpCount - 1);
//     const y = (u - 0.5) * rise;
//     const p1 = strandPoint(u, 0);
//     const p2 = strandPoint(u, 1);
//     const centre = new THREE.Vector3(0, y, 0);
//     const dir = p2.clone().sub(p1).normalize();
//     const perp = new THREE.Vector3(-dir.z, 0, dir.x);

//     for (let half = 0; half < 2 && helix.length < N; half++) {
//       const start = half === 0 ? p1 : p2;
//       const propeller = (half === 0 ? 1 : -1) * 0.045;
//       for (let m = 0; m < perHalf && helix.length < N; m++) {
//         const f = 0.1 + ((m + 0.5) / perHalf) * 0.42;
//         const p = start
//           .clone()
//           .lerp(centre, f)
//           .addScaledVector(perp, (m % 2 === 0 ? 1 : -1) * 0.03)
//           .add(new THREE.Vector3(0, propeller + (hash(j * 7 + m + half * 31) - 0.5) * 0.02, 0));
//         addPoint(p, j % 3 === 0 || half === 0 ? ORANGE : WHITE, half === 0 ? 1.3 : 1.15);
//       }
//     }
//   }

//   while (helix.length < N) {
//     const i = helix.length;
//     const src = helix[Math.floor(hash(i + 5) * helix.length)];
//     const p = src.clone().add(
//       new THREE.Vector3(
//         (hash(i + 11) - 0.5) * 0.05,
//         (hash(i + 23) - 0.5) * 0.03,
//         (hash(i + 37) - 0.5) * 0.05
//       )
//     );
//     addPoint(p, hash(i + 53) > 0.5 ? ORANGE : WHITE, 1.15);
//   }

//   for (let i = 0; i < N; i++) {
//     const r = Math.sqrt(Math.random()) * 0.55;
//     const a = Math.random() * Math.PI * 2;
//     inside[i] = new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * 0.15, Math.sin(a) * r);

//     const d = new THREE.Vector3().randomDirection().multiplyScalar(1.0 + Math.random() * 1.45);
//     d.y *= 1.2;
//     burst[i] = d;
//     scl[i] = 0.65 + Math.random() * 0.75;
//     delay[i] = Math.random();

//     if (isTab[i]) tabs.setColorAt(slotT[i], helixTint[i]);
//     else grains.setColorAt(slotS[i], helixTint[i]);
//   }
//   if (grains.instanceColor) grains.instanceColor.needsUpdate = true;
//   if (tabs.instanceColor) tabs.instanceColor.needsUpdate = true;

//   /* ---------------- 7. மவுஸ் இன்டராக்‌ஷன் (Hover, Click-Burst & Drag Spin) ---------------- */
//   const S = extS || makeHeroState();
//   const raycaster = new THREE.Raycaster();
//   const mouseNDC = new THREE.Vector2(-99, -99);
//   const worldCursor = new THREE.Vector3();

//   const interact = {
//     ptrX: 0,
//     ptrY: 0,
//     targetX: 0,
//     targetY: 0,
//     isHovered: false,
//     hoverScale: 1,
//     isDragging: false,
//     dragStartX: 0,
//     dragStartSpin: 0,
//     dragMoved: false,
//     clickBurst: 0,
//   };

//   const updatePointerNDC = (clientX, clientY) => {
//     const rect = canvas.getBoundingClientRect();
//     mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
//     mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
//     interact.targetX = mouseNDC.x * 0.5;
//     interact.targetY = -mouseNDC.y * 0.5;
//   };

//   const onPointerMove = (e) => {
//     updatePointerNDC(e.clientX, e.clientY);

//     if (interact.isDragging) {
//       const deltaX = e.clientX - interact.dragStartX;
//       if (Math.abs(deltaX) > 4) interact.dragMoved = true;
//       S.ispin = interact.dragStartSpin + deltaX * 0.012;
//       return;
//     }

//     if (tabletMeshes.length > 0 && S.hide < 0.5) {
//       raycaster.setFromCamera(mouseNDC, camera);
//       const hits = raycaster.intersectObjects(tabletMeshes, false);
//       const nowHovered = hits.length > 0;
//       if (nowHovered !== interact.isHovered) {
//         interact.isHovered = nowHovered;
//         canvas.style.cursor = nowHovered ? 'pointer' : 'grab';
//       }
//     }
//   };

//   const onPointerDown = (e) => {
//     updatePointerNDC(e.clientX, e.clientY);
//     interact.isDragging = true;
//     interact.dragMoved = false;
//     interact.dragStartX = e.clientX;
//     interact.dragStartSpin = S.ispin;
//   };

//   const onPointerUp = () => {
//     if (!interact.isDragging) return;
//     interact.isDragging = false;
//     canvas.style.cursor = interact.isHovered ? 'pointer' : 'grab';

//     if (!interact.dragMoved && interact.isHovered && S.open < 0.3) {
//       gsap.killTweensOf(interact, 'clickBurst');
//       gsap.timeline()
//         .to(interact, { clickBurst: 0.85, duration: 0.45, ease: 'power3.out' })
//         .to(interact, { clickBurst: 0, duration: 0.95, ease: 'power2.inOut', delay: 0.25 });
//     }
//   };

//   const onPointerLeave = () => {
//     interact.isDragging = false;
//     interact.isHovered = false;
//     interact.targetX = 0;
//     interact.targetY = 0;
//     mouseNDC.set(-99, -99);
//   };

//   canvas.addEventListener('pointermove', onPointerMove);
//   canvas.addEventListener('pointerdown', onPointerDown);
//   window.addEventListener('pointerup', onPointerUp);
//   canvas.addEventListener('pointerleave', onPointerLeave);

//   /* ---------------- 8. அனிமேஷன் லூப் (Frame Loop) ---------------- */
//   const m = new THREE.Matrix4();
//   const q = new THREE.Quaternion();
//   const v = new THREE.Vector3();
//   const sv = new THREE.Vector3();
//   const tmp = new THREE.Vector3();
//   const repelDir = new THREE.Vector3();
//   const clock = new THREE.Clock();

//   let helixSpin = 0;
//   const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
//   const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

//   function frame() {
//     if (contextLost) return;
//     const dt = Math.min(clock.getDelta(), 0.05);
//     const time = clock.elapsedTime;

//     interact.ptrX += (interact.targetX - interact.ptrX) * 0.08;
//     interact.ptrY += (interact.targetY - interact.ptrY) * 0.08;
//     rig.rotation.y = interact.ptrX * 0.45;
//     rig.rotation.x = interact.ptrY * 0.3;

//     const targetHoverScale = interact.isHovered ? 1.08 : 1.0;
//     interact.hoverScale += (targetHoverScale - interact.hoverScale) * 0.12;

//     rig.position.x = S.shiftX;
//     rig.position.y = Math.sin(time * 0.9) * 0.04 * (1 - S.helix) + S.shiftY;
//     stage.position.x = S.shiftX;
//     stage.position.y = S.shiftY * 0.55;
//     camera.position.z = S.camZ;

//     cap.rotation.z = S.rotZ;
//     cap.rotation.y = S.spin + S.ispin;

//     const sIntro = ease(S.intro);
//     cap.scale.setScalar((0.0001 + sIntro) * interact.hoverScale);

//     const activeOpen = Math.min(1, S.open + interact.clickBurst * 0.45);
//     const activeBurst = Math.min(1, S.burst + interact.clickBurst);

//     const openEase = ease(activeOpen);
//     const hideEase = ease(S.hide);
//     tabletWrap.position.y = openEase * 1.4 + hideEase * 1.8;
//     tabletWrap.rotation.x = openEase * 0.6;
//     tabletWrap.scale.setScalar(Math.max(0.0001, 1 - openEase * 0.55 - hideEase * 0.45));

//     const granular = activeBurst > 0.001 || S.helix > 0.001;
//     grains.visible = granular;
//     tabs.visible = granular;

//     if (granular) {
//       helixSpin += dt * (0.18 + S.helix * 0.25);
//       const cs = Math.cos(helixSpin * S.helix);
//       const sn = Math.sin(helixSpin * S.helix);
//       const popScale = clamp01(activeBurst * 3.5);

//       worldCursor.set(mouseNDC.x * 3.2 - S.shiftX, mouseNDC.y * 2.2 - S.shiftY, 0);

//       for (let i = 0; i < N; i++) {
//         const b = ease(clamp01((activeBurst - delay[i] * 0.35) / 0.65));
//         const h = ease(clamp01((S.helix - delay[i] * 0.3) / 0.7));
//         const drift = 0.04 * b * (1 - h);

//         v.copy(inside[i]).lerp(burst[i], b);
//         v.x += Math.sin(time * 0.8 + i) * drift;
//         v.y += Math.cos(time * 0.7 + i * 1.3) * drift;

//         const distToCursor = v.distanceTo(worldCursor);
//         if (distToCursor < 1.35 && b > 0.1) {
//           repelDir.subVectors(v, worldCursor).normalize();
//           const push = (1 - distToCursor / 1.35) * 0.45 * b;
//           v.addScaledVector(repelDir, push);
//         }

//         tmp.copy(helix[i]);
//         const hx = tmp.x * cs - tmp.z * sn;
//         const hz = tmp.x * sn + tmp.z * cs;
//         tmp.x = hx;
//         tmp.z = hz;
//         v.lerp(tmp, h);

//         const s = Math.max(0.0001, popScale * (scl[i] * (1 - h) + helixScl[i] * h));
//         sv.setScalar(s);
//         m.compose(v, isTab[i] ? tabRot[i] : q, sv);

//         if (isTab[i]) tabs.setMatrixAt(slotT[i], m);
//         else grains.setMatrixAt(slotS[i], m);
//       }
//       grains.instanceMatrix.needsUpdate = true;
//       tabs.instanceMatrix.needsUpdate = true;
//     }

//     contact.position.y = -0.25 - S.hide * 0.1;
//     contact.scale.setScalar(1 - 0.25 * S.hide);
//     renderer.render(scene, camera);
//   }

//   function resize() {
//     const w = Math.max(1, hero.clientWidth);
//     const h = Math.max(1, hero.clientHeight);
//     renderer.setSize(w, h, false);
//     camera.aspect = w / h;
//     camera.fov = w < h ? 46 : 32;
//     camera.updateProjectionMatrix();
//   }
//   resize();
//   window.addEventListener('resize', resize);

//   try {
//     renderer.compile(scene, camera);
//   } catch (err) {
//     console.warn('[hero3d] warm-up skipped.', err);
//   }

//   let isVisible = true;
//   let observer = null;
//   if ('IntersectionObserver' in window) {
//     observer = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; }, { threshold: 0.05 });
//     observer.observe(hero);
//   }

//   let frameAcc = 0;
//   const tick = (time, deltaTime) => {
//     if (!isVisible || contextLost) return;
//     if (lowEnd) {
//       frameAcc += deltaTime || 16;
//       if (frameAcc < 33) return;
//       frameAcc = 0;
//     }
//     const rect = hero.getBoundingClientRect();
//     if (rect.bottom > 0 && rect.top < window.innerHeight) frame();
//   };
//   gsap.ticker.add(tick);
//   frame();

//   return {
//     S,
//     destroy() {
//       gsap.ticker.remove(tick);
//       observer?.disconnect();
//       window.removeEventListener('resize', resize);
//       canvas.removeEventListener('pointermove', onPointerMove);
//       canvas.removeEventListener('pointerdown', onPointerDown);
//       window.removeEventListener('pointerup', onPointerUp);
//       canvas.removeEventListener('pointerleave', onPointerLeave);
//       canvas.removeEventListener('webglcontextlost', onContextLost, false);
//       canvas.removeEventListener('webglcontextrestored', onContextRestored, false);

//       scene.traverse((o) => {
//         o.geometry?.dispose?.();
//         if (Array.isArray(o.material)) o.material.forEach((mat) => mat.dispose?.());
//         else o.material?.dispose?.();
//       });
//       gGeo.dispose();
//       tGeo.dispose();
//       gMat.dispose();
//       shadowGeo.dispose();
//       shadowMat.dispose();
//       contactGeo.dispose();
//       contactMat.dispose();
//       powderGrainTex.dispose();
//       contactTex.dispose();
//       backdropTex.dispose();
//       scene.environment = null;
//       scene.background = null;
//       env.dispose();
//       renderer.dispose();
//     },
//   };
// }


import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { gsap, reduced } from './constants/motion.js';
import heroModelUrl from './models/HeroModel.glb?url';

const isMobile = () => window.innerWidth <= 900;

/** Procedural studio env: softbox key, cool fill and warm kicker for shaped reflections. */
function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const card = (hex, gain, pos, scale, rotY, rotX = 0) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.color.set(hex).multiplyScalar(gain);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.rotation.set(rotX, rotY, 0);
    room.add(mesh);
  };
  card('#ffffff', 3.4, [0, 7.5, 5], [4.2, 2.4, 1], 0);
  card('#e8f2ff', 1.6, [6.5, 1.4, 2.4], [3.2, 4, 1], -0.95);
  card('#d8efe4', 0.9, [-6, 0.4, -3], [3.2, 3.4, 1], 0.95);
  card('#fdfbf7', 1.0, [0, -5, 3.5], [8, 3, 1], 0, -Math.PI / 2.4);

  const target = pmrem.fromScene(room, 0.04);
  room.traverse((o) => {
    o.geometry?.dispose?.();
    o.material?.dispose?.();
  });
  pmrem.dispose();
  return { texture: target.texture, dispose: () => target.dispose() };
}

/** Soft radial contact darkening, baked once into a canvas texture. */
function buildContactTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
  g.addColorStop(0, 'rgba(22,52,42,0.20)');
  g.addColorStop(0.45, 'rgba(22,52,42,0.08)');
  g.addColorStop(1, 'rgba(22,52,42,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural fine powder grain texture for realistic pharmaceutical surface variation. */
function createPowderGrainTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dcdcdc';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 6500; i++) {
    const v = 195 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Grain shader: irregular surface, per-grain albedo jitter, warm subsurface and crystallike glint. */
function enhanceMolecules(material) {
  const uniforms = {
    uGrainSSS: { value: 0.42 },
    uGrainGlint: { value: 0.09 },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGrainSeed;\nvarying float vGrainSeed;')
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vGrainSeed = aGrainSeed;
        transformed *= 0.92 + 0.16 * fract(sin(aGrainSeed * 57.3) * 43758.5453);
      `
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uGrainSSS;\nuniform float uGrainGlint;\nvarying float vGrainSeed;')
      .replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        diffuseColor.rgb *= 0.88 + 0.24 * fract(sin(vGrainSeed * 91.7) * 43758.5453);
      `
      )
      .replace(
        '#include <opaque_fragment>',
        `
        {
          vec3 grainV = normalize(vViewPosition);
          float grainNdV = saturate(dot(normal, grainV));
          float grainRim = pow(1.0 - grainNdV, 2.0);
          outgoingLight += diffuseColor.rgb * grainRim * vec3(0.5, 0.38, 0.3) * uGrainSSS;
          outgoingLight += vec3(1.0) * pow(1.0 - grainNdV, 7.0) * uGrainGlint * (0.5 + vGrainSeed);
        }
        #include <opaque_fragment>`
      );
  };
  material.customProgramCacheKey = () => 'ozora-molecule-v1';
  return uniforms;
}

/** Soft studio sweep: near-white centre falling to a cool grey vignette. */
function buildBackdropTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size * 0.42, size * 0.05, size / 2, size * 0.5, size * 0.78);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#f6f9f7');
  g.addColorStop(1, '#e7eeea');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Rounded micro-tablet (flat disc, bevelled rim). */
function tabletGeometry(rad = 0.056, h = 0.034, seg = 20) {
  const rim = h * 0.5;
  const flat = rad - rim;
  const pts = [new THREE.Vector2(0, -h / 2), new THREE.Vector2(flat, -h / 2)];
  for (let i = 1; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI;
    pts.push(new THREE.Vector2(flat + Math.cos(a) * rim, Math.sin(a) * rim));
  }
  pts.push(new THREE.Vector2(flat, h / 2), new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, seg);
}

const makeHeroState = () => ({
  rotZ: -0.45,
  spin: 0,
  open: 0,
  burst: 0,
  helix: 0,
  ispin: 0,
  hz: 0,
  shiftY: 0,
  hide: 0,
  camZ: 10,
  shiftX: 0,
  intro: reduced ? 1 : 0,
});

function fallbackHero(extS) {
  return { S: extS || makeHeroState(), destroy() {} };
}

export function createHero(canvas, hero, extS, onReady) {
  const isMob = isMobile();
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowEnd,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('[hero3d] WebGL unavailable — hero renders as static layout only.', err);
    return fallbackHero(extS);
  }

  let contextLost = false;
  const onContextLost = (e) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob || lowEnd ? 1.25 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = !lowEnd;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const backdropTex = buildBackdropTexture();
  scene.background = backdropTex;
  const env = buildStudioEnvironment(renderer);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 10);

  const rig = new THREE.Group();
  const cap = new THREE.Group();
  cap.rotation.order = 'ZYX';
  rig.add(cap);
  const stage = new THREE.Group();
  scene.add(rig, stage);

  const GREEN = new THREE.Color('#277161');
  const ORANGE = new THREE.Color('#f38021');
  const WHITE = new THREE.Color('#ffffff');

  /* ---------------- Three-Point Studio Lighting ---------------- */
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(2.5, 4, 5);
  key.castShadow = !lowEnd;
  const shadowRes = lowEnd ? 512 : isMob ? 1024 : 1536;
  key.shadow.mapSize.set(shadowRes, shadowRes);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.camera.left = -2.5;
  key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5;
  key.shadow.camera.bottom = -2.5;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.03;
  stage.add(key, key.target);

  const fill = new THREE.DirectionalLight('#dce8ff', 0.45);
  fill.position.set(-3.5, 0.8, 2.5);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#e4f5ed', 0.85);
  rim.position.set(-2.5, -3.0, -4.0);
  scene.add(rim);

  /* ---------------- Grounding Shadows ---------------- */
  const shadowGeo = new THREE.PlaneGeometry(8, 8);
  const shadowMat = new THREE.ShadowMaterial({ color: 0x162c24, opacity: 0.08, transparent: true, depthWrite: false });
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.position.set(0, -0.15, -1.1);
  shadowPlane.receiveShadow = true;
  stage.add(shadowPlane);

  const contactTex = buildContactTexture();
  const contactGeo = new THREE.PlaneGeometry(4.2, 4.2);
  const contactMat = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: 0.85 });
  const contact = new THREE.Mesh(contactGeo, contactMat);
  contact.position.set(0, -0.25, -1.35);
  contact.renderOrder = 1;
  stage.add(contact);

  /* ---------------- Custom Paracetamol Model (6-Piece Shatter) ---------------- */
  const tabletWrap = new THREE.Group();
  cap.add(tabletWrap);

  let tabletMeshes = [];
  const pieces = [];
  const PIECE_COUNT = 6;
  const powderGrainTex = createPowderGrainTexture();

  const loader = new GLTFLoader();
  loader.load(
    heroModelUrl,
    (gltf) => {
      const model = gltf.scene;
      const meshBox = new THREE.Box3();
      const rawMeshes = [];

      model.traverse((child) => {
        if (child.isLight || child.isCamera) {
          child.visible = false;
        } else if (child.isMesh) {
          if (child.geometry) child.geometry.computeVertexNormals();
          child.updateWorldMatrix(true, false);
          meshBox.expandByObject(child);
          rawMeshes.push(child);
        }
      });

      if (rawMeshes.length === 0) {
        console.warn('[hero3d] Loaded GLB contains no renderable meshes.');
        return;
      }

      const center = meshBox.getCenter(new THREE.Vector3());
      const size = meshBox.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const targetScale = 2 / maxDim;

      for (let p = 0; p < PIECE_COUNT; p++) {
        const a0 = (p / PIECE_COUNT) * Math.PI * 2;
        const a1 = ((p + 1) / PIECE_COUNT) * Math.PI * 2;
        const midAngle = (a0 + a1) * 0.5;

        const plane1 = new THREE.Plane(new THREE.Vector3(-Math.sin(a0), 0, Math.cos(a0)), 0);
        const plane2 = new THREE.Plane(new THREE.Vector3(Math.sin(a1), 0, -Math.cos(a1)), 0);

        const pieceGroup = new THREE.Group();
        const pivot = new THREE.Group();
        pivot.scale.setScalar(targetScale);
        pivot.rotation.x = Math.PI * 0.36;

        rawMeshes.forEach((origMesh) => {
          const clone = origMesh.clone();
          clone.geometry = origMesh.geometry.clone();
          clone.geometry.applyMatrix4(origMesh.matrixWorld);
          clone.geometry.translate(-center.x, -center.y, -center.z);
          clone.position.set(0, 0, 0);
          clone.quaternion.identity();
          clone.scale.set(1, 1, 1);

          const oldMat = origMesh.material;
          const baseColor = oldMat?.color ? oldMat.color.clone() : new THREE.Color('#f7f7f4');
          const isScoreBar = baseColor.r < 0.75 && baseColor.g < 0.75;

          const pieceMat = new THREE.MeshPhysicalMaterial({
            color: isScoreBar ? new THREE.Color('#e4e5e4') : new THREE.Color('#faf9f5'),
            roughness: isScoreBar ? 0.85 : 0.62,
            metalness: 0.0,
            roughnessMap: powderGrainTex,
            bumpMap: powderGrainTex,
            bumpScale: 0.008,
            clearcoat: isScoreBar ? 0.0 : 0.14,
            clearcoatRoughness: 0.45,
            sheen: 0.35,
            sheenRoughness: 0.65,
            sheenColor: new THREE.Color('#ffffff'),
            envMapIntensity: 1.15,
            side: THREE.DoubleSide,
            clippingPlanes: [plane1, plane2],
            clipShadows: true,
          });

          clone.material = pieceMat;
          clone.castShadow = !lowEnd;
          clone.receiveShadow = !lowEnd;

          pivot.add(clone);
          tabletMeshes.push(clone);
        });

        pieceGroup.add(pivot);
        tabletWrap.add(pieceGroup);

        pieces.push({
          group: pieceGroup,
          planes: [plane1, plane2],
          dir: new THREE.Vector3(
            Math.cos(midAngle) * (1.1 + Math.random() * 0.5),
            (Math.random() - 0.35) * 1.1,
            Math.sin(midAngle) * (1.1 + Math.random() * 0.5)
          ),
          rot: new THREE.Vector3(
            (Math.random() - 0.5) * 3.2,
            (Math.random() - 0.5) * 3.2,
            (Math.random() - 0.5) * 3.2
          ),
        });
      }

      onReady?.();
    },
    undefined,
    (err) => console.error('[hero3d] Failed to load HeroModel.glb:', err)
  );

  /* ---------------- Granules: Pellets + Micro-Tablets ---------------- */
  const N = lowEnd ? 280 : isMob ? 380 : 600;
  const hash = (x) => {
    const s = Math.sin(x * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  const gGeo = new THREE.SphereGeometry(0.042, lowEnd ? 8 : 12, lowEnd ? 8 : 12);
  const tGeo = tabletGeometry(0.056, 0.034, lowEnd ? 10 : 18);

  const isTab = new Uint8Array(N);
  const slotS = new Int32Array(N);
  const slotT = new Int32Array(N);
  let nS = 0;
  let nT = 0;

  for (let i = 0; i < N; i++) {
    if (hash(i * 3.7 + 0.11) > 0.7) {
      isTab[i] = 1;
      slotT[i] = nT++;
    } else {
      slotS[i] = nS++;
    }
  }

  const seedsS = new Float32Array(nS);
  const seedsT = new Float32Array(nT);
  const tabRot = new Array(N);

  for (let i = 0; i < N; i++) {
    const seed = Math.random();
    if (isTab[i]) {
      seedsT[slotT[i]] = seed;
      tabRot[i] = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
      );
    } else {
      seedsS[slotS[i]] = seed;
    }
  }

  gGeo.setAttribute('aGrainSeed', new THREE.InstancedBufferAttribute(seedsS, 1));
  tGeo.setAttribute('aGrainSeed', new THREE.InstancedBufferAttribute(seedsT, 1));

  const gMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.7,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.2,
  });
  enhanceMolecules(gMat);

  const grains = new THREE.InstancedMesh(gGeo, gMat, nS);
  const tabs = new THREE.InstancedMesh(tGeo, gMat, nT);
  grains.visible = false;
  tabs.visible = false;

  for (const mesh of [grains, tabs]) {
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    cap.add(mesh);
  }

  /* ---------------- Three-Ring Atomic Structure Coordinates ---------------- */
  const inside = new Array(N);
  const burst = new Array(N);
  const helix = [];
  const scl = new Float32Array(N);
  const delay = new Float32Array(N);
  const helixScl = [];
  const helixTint = [];

  const coreCount = Math.floor(N * 0.42);
  const ringTotal = N - coreCount;

  // 1. Tight Central Nucleus Sphere
  const goldenRatio = (1 + Math.sqrt(5)) / 2;
  const coreRadius = 0.72;

  for (let i = 0; i < coreCount; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / coreCount);
    const r = coreRadius * (0.65 + 0.35 * hash(i * 3.1));

    const p = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );

    helix.push(p);
    helixTint.push(i % 3 === 0 ? ORANGE : i % 2 === 0 ? GREEN : WHITE);
    helixScl.push(1.15 + 0.35 * hash(i * 1.7));
  }

  // 2. Three Intersecting Orbital Rings (angled at 0°, 60°, and 120°)
  const ringTilts = [
    new THREE.Euler(0.35, 0.0, 0.25),
    new THREE.Euler(0.35, Math.PI / 3, -0.55),
    new THREE.Euler(-0.45, (Math.PI * 2) / 3, 0.5),
  ];
  const ringColors = [GREEN, ORANGE, GREEN];

  for (let i = 0; i < ringTotal; i++) {
    const ringIdx = i % 3;
    const idxInRing = Math.floor(i / 3);
    const countInRing = Math.ceil(ringTotal / 3);

    const angle = (idxInRing / countInRing) * Math.PI * 2;
    const radiusX = 2.05;
    const radiusZ = 1.65;
    const spread = (hash(i * 5.3) - 0.5) * 0.09;

    const p = new THREE.Vector3(
      Math.cos(angle) * (radiusX + spread),
      spread * 0.6,
      Math.sin(angle) * (radiusZ + spread)
    );

    p.applyEuler(ringTilts[ringIdx]);

    helix.push(p);
    helixTint.push(idxInRing % 7 === 0 ? WHITE : ringColors[ringIdx]);
    helixScl.push(idxInRing % 7 === 0 ? 1.55 : 1.15);
  }

  // 3. Initial inside & burst positions
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(Math.random()) * 0.55;
    const a = Math.random() * Math.PI * 2;
    inside[i] = new THREE.Vector3(Math.cos(a) * r, (Math.random() - 0.5) * 0.15, Math.sin(a) * r);

    const d = new THREE.Vector3().randomDirection().multiplyScalar(1.0 + Math.random() * 1.45);
    d.y *= 1.2;
    burst[i] = d;
    scl[i] = 0.65 + Math.random() * 0.75;
    delay[i] = Math.random();

    if (isTab[i]) tabs.setColorAt(slotT[i], helixTint[i]);
    else grains.setColorAt(slotS[i], helixTint[i]);
  }
  if (grains.instanceColor) grains.instanceColor.needsUpdate = true;
  if (tabs.instanceColor) tabs.instanceColor.needsUpdate = true;

  /* ---------------- Interactivity: Hover, Click-Shatter, Drag-Spin & Repulsion ---------------- */
  const S = extS || makeHeroState();
  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2(-99, -99);
  const worldCursor = new THREE.Vector3();

  const interact = {
    ptrX: 0,
    ptrY: 0,
    targetX: 0,
    targetY: 0,
    isHovered: false,
    hoverScale: 1,
    isDragging: false,
    dragStartX: 0,
    dragStartSpin: 0,
    dragMoved: false,
    clickBurst: 0,
  };

  const updatePointerNDC = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    interact.targetX = mouseNDC.x * 0.5;
    interact.targetY = -mouseNDC.y * 0.5;
  };

  const onPointerMove = (e) => {
    updatePointerNDC(e.clientX, e.clientY);

    if (interact.isDragging) {
      const deltaX = e.clientX - interact.dragStartX;
      if (Math.abs(deltaX) > 4) interact.dragMoved = true;
      S.ispin = interact.dragStartSpin + deltaX * 0.012;
      return;
    }

    if (tabletMeshes.length > 0 && S.hide < 0.5) {
      raycaster.setFromCamera(mouseNDC, camera);
      const hits = raycaster.intersectObjects(tabletMeshes, false);
      const nowHovered = hits.length > 0;
      if (nowHovered !== interact.isHovered) {
        interact.isHovered = nowHovered;
        canvas.style.cursor = nowHovered ? 'pointer' : 'grab';
      }
    }
  };

  const onPointerDown = (e) => {
    updatePointerNDC(e.clientX, e.clientY);
    interact.isDragging = true;
    interact.dragMoved = false;
    interact.dragStartX = e.clientX;
    interact.dragStartSpin = S.ispin;
  };

  const onPointerUp = () => {
    if (!interact.isDragging) return;
    interact.isDragging = false;
    canvas.style.cursor = interact.isHovered ? 'pointer' : 'grab';

    if (!interact.dragMoved && interact.isHovered && S.open < 0.3) {
      gsap.killTweensOf(interact, 'clickBurst');
      gsap.timeline()
        .to(interact, { clickBurst: 0.9, duration: 0.5, ease: 'power3.out' })
        .to(interact, { clickBurst: 0, duration: 1.0, ease: 'power2.inOut', delay: 0.3 });
    }
  };

  const onPointerLeave = () => {
    interact.isDragging = false;
    interact.isHovered = false;
    interact.targetX = 0;
    interact.targetY = 0;
    mouseNDC.set(-99, -99);
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);

  /* ---------------- Animation Loop ---------------- */
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const worldQ = new THREE.Quaternion();
  const worldPos = new THREE.Vector3();
  const v = new THREE.Vector3();
  const sv = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const repelDir = new THREE.Vector3();
  const clock = new THREE.Clock();

  let helixSpin = 0;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  function frame() {
    if (contextLost) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    interact.ptrX += (interact.targetX - interact.ptrX) * 0.08;
    interact.ptrY += (interact.targetY - interact.ptrY) * 0.08;
    rig.rotation.y = interact.ptrX * 0.45;
    rig.rotation.x = interact.ptrY * 0.3;

    const targetHoverScale = interact.isHovered ? 1.06 : 1.0;
    interact.hoverScale += (targetHoverScale - interact.hoverScale) * 0.12;

    rig.position.x = S.shiftX;
    rig.position.y = Math.sin(time * 0.9) * 0.04 * (1 - S.helix) + S.shiftY;
    stage.position.x = S.shiftX;
    stage.position.y = S.shiftY * 0.55;
    camera.position.z = S.camZ;

    cap.rotation.z = S.rotZ;
    cap.rotation.y = S.spin + S.ispin;

    const sIntro = ease(S.intro);
    cap.scale.setScalar((0.0001 + sIntro) * interact.hoverScale);

    // Shatter & disperse the 6 tablet pieces with world-space locked clipping planes
    const activeOpen = Math.min(1, S.open + interact.clickBurst * 0.65);
    const activeBurst = Math.min(1, S.burst + interact.clickBurst);

    const openEase = ease(activeOpen);
    const hideEase = ease(S.hide);
    const shatterAmount = openEase * 1.35 + hideEase * 1.8;
    const pieceScale = Math.max(0.0001, 1 - hideEase);

    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      p.group.position.copy(p.dir).multiplyScalar(shatterAmount);
      p.group.rotation.set(
        p.rot.x * openEase,
        p.rot.y * openEase,
        p.rot.z * openEase
      );
      p.group.scale.setScalar(pieceScale);

      p.group.updateWorldMatrix(true, false);
      p.group.getWorldPosition(worldPos);
      p.group.getWorldQuaternion(worldQ);

      p.planes[0].normal
        .set(-Math.sin((i / PIECE_COUNT) * Math.PI * 2), 0, Math.cos((i / PIECE_COUNT) * Math.PI * 2))
        .applyQuaternion(worldQ);
      p.planes[0].constant = -p.planes[0].normal.dot(worldPos);

      p.planes[1].normal
        .set(Math.sin(((i + 1) / PIECE_COUNT) * Math.PI * 2), 0, -Math.cos(((i + 1) / PIECE_COUNT) * Math.PI * 2))
        .applyQuaternion(worldQ);
      p.planes[1].constant = -p.planes[1].normal.dot(worldPos);
    }

    // Particles burst & morph into the Three-Ring Atomic Structure
    const granular = activeBurst > 0.001 || S.helix > 0.001;
    grains.visible = granular;
    tabs.visible = granular;

    if (granular) {
      helixSpin += dt * (0.22 + S.helix * 0.35);
      const cs = Math.cos(helixSpin * S.helix);
      const sn = Math.sin(helixSpin * S.helix);
      const popScale = clamp01(activeBurst * 3.5);
      const pulse = 1 + Math.sin(time * 2.2) * 0.04 * S.helix;

      worldCursor.set(mouseNDC.x * 3.2 - S.shiftX, mouseNDC.y * 2.2 - S.shiftY, 0);

      for (let i = 0; i < N; i++) {
        const b = ease(clamp01((activeBurst - delay[i] * 0.35) / 0.65));
        const h = ease(clamp01((S.helix - delay[i] * 0.3) / 0.7));
        const drift = 0.04 * b * (1 - h);

        v.copy(inside[i]).lerp(burst[i], b);
        v.x += Math.sin(time * 0.8 + i) * drift;
        v.y += Math.cos(time * 0.7 + i * 1.3) * drift;

        const distToCursor = v.distanceTo(worldCursor);
        if (distToCursor < 1.35 && b > 0.1) {
          repelDir.subVectors(v, worldCursor).normalize();
          const push = (1 - distToCursor / 1.35) * 0.45 * b;
          v.addScaledVector(repelDir, push);
        }

        tmp.copy(helix[i]).multiplyScalar(pulse);
        const hx = tmp.x * cs - tmp.z * sn;
        const hz = tmp.x * sn + tmp.z * cs;
        tmp.x = hx;
        tmp.z = hz;
        v.lerp(tmp, h);

        const s = Math.max(0.0001, popScale * (scl[i] * (1 - h) + helixScl[i] * h));
        sv.setScalar(s);
        m.compose(v, isTab[i] ? tabRot[i] : q, sv);

        if (isTab[i]) tabs.setMatrixAt(slotT[i], m);
        else grains.setMatrixAt(slotS[i], m);
      }
      grains.instanceMatrix.needsUpdate = true;
      tabs.instanceMatrix.needsUpdate = true;
    }

    contact.position.y = -0.25 - S.hide * 0.1;
    contact.scale.setScalar(1 - 0.25 * S.hide);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = Math.max(1, hero.clientWidth);
    const h = Math.max(1, hero.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 46 : 32;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  try {
    renderer.compile(scene, camera);
  } catch (err) {
    console.warn('[hero3d] warm-up skipped.', err);
  }

  let isVisible = true;
  let observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; }, { threshold: 0.05 });
    observer.observe(hero);
  }

  let frameAcc = 0;
  const tick = (time, deltaTime) => {
    if (!isVisible || contextLost) return;
    if (lowEnd) {
      frameAcc += deltaTime || 16;
      if (frameAcc < 33) return;
      frameAcc = 0;
    }
    const rect = hero.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) frame();
  };
  gsap.ticker.add(tick);
  frame();

  return {
    S,
    destroy() {
      gsap.ticker.remove(tick);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);

      scene.traverse((o) => {
        o.geometry?.dispose?.();
        if (Array.isArray(o.material)) o.material.forEach((mat) => mat.dispose?.());
        else o.material?.dispose?.();
      });
      gGeo.dispose();
      tGeo.dispose();
      gMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      powderGrainTex.dispose();
      contactTex.dispose();
      backdropTex.dispose();
      scene.environment = null;
      scene.background = null;
      env.dispose();
      renderer.dispose();
    },
  };
}
 