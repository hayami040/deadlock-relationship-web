import * as THREE from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
const q = new URLSearchParams(location.search), f = q.get('f'), cols = +(q.get('cols') || 4), W = +(q.get('s') || 320);
const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(W, W); r.setPixelRatio(1);
const dr = new DRACOLoader(); dr.setDecoderPath('/node_modules/three/examples/jsm/libs/draco/gltf/'); const ld = new GLTFLoader(); ld.setDRACOLoader(dr); const g = await ld.loadAsync(f); const o = g.scene; const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()); console.log(f, JSON.stringify(s));
const sc = new THREE.Scene(); const p = new THREE.Group(); o.position.sub(c); p.add(o); sc.add(p); sc.add(new THREE.HemisphereLight(0xffffff, 0x443355, 2.2)); const d = new THREE.DirectionalLight(0xffeedd, 2.6); d.position.set(2, 3, 4); sc.add(d);
const R = Math.max(s.x, s.y, s.z) * .62; const cam = new THREE.OrthographicCamera(-R, R, R, -R, .01, 1000); cam.position.set(0, 0, 100);
document.body.style.cssText = 'margin:0;background:#565060;display:grid;grid-template-columns:repeat(' + cols + ',' + W + 'px)';
for (const [ry, rx] of [[0, 0], [90, 0], [180, 0], [270, 0], [45, 20], [135, 20], [225, 20], [90, 80]]) { p.rotation.set(rx * Math.PI / 180, 0, 0); o.parent.rotation.y = 0; const h = new THREE.Group(); p.rotation.set(0, 0, 0); p.rotation.order = 'XYZ'; p.rotation.x = rx * Math.PI / 180; p.rotation.y = ry * Math.PI / 180; r.render(sc, cam); const i = new Image(); i.src = r.domElement.toDataURL(); i.width = W; document.body.append(i); }
document.title = 'done';
