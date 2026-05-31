<template>
  <div class="model-3d-btn" v-if="modelUrl">
    <button class="btn-3d" @click="open = true">3D预览</button>
    <Teleport to="body">
      <div class="model-overlay" v-if="open" @click.self="closeViewer">
        <div class="model-container">
          <button class="close-btn" @click="closeViewer">✕</button>
          <div ref="container" class="viewer"></div>
          <div v-if="loadError" class="load-error">3D模型加载失败</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onUnmounted } from 'vue';

const props = defineProps({ modelUrl: { type: String, default: '' } });
const open = ref(false);
const loadError = ref(false);
const container = ref(null);

let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let animating = false;

watch(open, async (val) => {
  if (!val || !props.modelUrl) return;
  loadError.value = false;
  await nextTick();
  initThree();
});

onUnmounted(() => cleanupThree());

function initThree() {
  try {
    initThreeAsync().catch(e => {
      console.error('3D init error:', e);
      loadError.value = true;
    });
  } catch (e) {
    console.error('3D init error:', e);
    loadError.value = true;
  }
}

async function initThreeAsync() {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');

  const el = container.value;
  if (!el) return;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);
  camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
  camera.position.set(3, 2, 5);
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(el.clientWidth, el.clientHeight);
  el.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const dir = new THREE.DirectionalLight(0xffffff, 1);
  dir.position.set(5, 10, 7);
  scene.add(dir);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  const loader = new GLTFLoader();
  loader.load(props.modelUrl,
    (gltf) => { if (scene) scene.add(gltf.scene); },
    undefined,
    () => { loadError.value = true; }
  );

  animating = true;
  animate();
}

function animate() {
  if (!animating || !renderer) return;
  requestAnimationFrame(animate);
  if (controls) controls.update();
  if (renderer && scene && camera) renderer.render(scene, camera);
}

function cleanupThree() {
  animating = false;
  if (controls) { controls.dispose(); controls = null; }
  if (renderer) {
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    renderer.dispose();
    renderer = null;
  }
  if (scene) {
    scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => disposeMaterial(m));
        } else {
          disposeMaterial(obj.material);
        }
      }
    });
    scene = null;
  }
  camera = null;
}

function disposeMaterial(mat) {
  for (const key of Object.keys(mat)) {
    if (mat[key] && mat[key].isTexture) mat[key].dispose();
  }
  mat.dispose();
}

function closeViewer() {
  open.value = false;
  cleanupThree();
}
</script>

<style scoped>
.btn-3d { padding: 8px 20px; border: 1px solid var(--primary); border-radius: 20px; background: none; color: var(--primary); font-size: var(--text-sm); cursor: pointer; }
.model-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 200; display: flex; align-items: center; justify-content: center; }
.model-container { position: relative; width: 90vw; height: 80vh; }
.close-btn { position: absolute; top: -36px; right: 0; background: none; border: none; color: #fff; font-size: 24px; cursor: pointer; z-index: 10; }
.viewer { width: 100%; height: 100%; }
.load-error { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); color: var(--text-dim); font-size: var(--text-sm); }
</style>
