// --- Three.js Background Implementation ---
function initThreeJS() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070e, 0.0025);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 100;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lights
  const ambientLight = new THREE.AmbientLight(0x404040, 2.0); // Soft white light
  scene.add(ambientLight);

  const redLight = new THREE.PointLight(0xff4444, 3, 300);
  redLight.position.set(-60, 30, 20);
  scene.add(redLight);

  const blueLight = new THREE.PointLight(0x4444ff, 3, 300);
  blueLight.position.set(60, -30, 20);
  scene.add(blueLight);

  const goldLight = new THREE.PointLight(0xffd700, 1.5, 200);
  goldLight.position.set(0, 50, 60);
  scene.add(goldLight);

  // Particles (Stars)
  const starsGeometry = new THREE.BufferGeometry();
  const starsCount = 1200;
  const posArray = new Float32Array(starsCount * 3);
  for(let i = 0; i < starsCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 500;
  }
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const starsMaterial = new THREE.PointsMaterial({
    size: 1.2,
    color: 0xffeebb,
    transparent: true,
    opacity: 0.8
  });
  const starMesh = new THREE.Points(starsGeometry, starsMaterial);
  scene.add(starMesh);

  // Floating Geometries
  const shapes = [];
  const geoMaterial = new THREE.MeshStandardMaterial({
    color: 0x5577aa,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
    metalness: 0.8,
    roughness: 0.1
  });

  const geo1 = new THREE.Mesh(new THREE.IcosahedronGeometry(18, 0), geoMaterial);
  geo1.position.set(-50, 30, -40);
  scene.add(geo1);
  shapes.push(geo1);

  const geo2 = new THREE.Mesh(new THREE.DodecahedronGeometry(25, 0), geoMaterial);
  geo2.position.set(60, -20, -50);
  scene.add(geo2);
  shapes.push(geo2);

  const geo3 = new THREE.Mesh(new THREE.OctahedronGeometry(15, 0), geoMaterial);
  geo3.position.set(0, -40, -60);
  scene.add(geo3);
  shapes.push(geo3);

  // 3D Missiles
  const missiles = [];
  const missileMaterial = new THREE.MeshStandardMaterial({
    color: 0xcdd9ef,
    metalness: 0.85,
    roughness: 0.3
  });
  const noseMaterial = new THREE.MeshStandardMaterial({
    color: 0x8b1f1f, // Dark red
    metalness: 0.6,
    roughness: 0.4
  });

  function createMissile() {
    const group = new THREE.Group();

    // Body
    const bodyGeo = new THREE.CylinderGeometry(1.8, 1.8, 18, 24);
    const body = new THREE.Mesh(bodyGeo, missileMaterial);
    group.add(body);

    // Nose
    const noseGeo = new THREE.ConeGeometry(1.8, 6, 24);
    const nose = new THREE.Mesh(noseGeo, noseMaterial);
    nose.position.y = 12;
    group.add(nose);

    // Fins
    const finGeo = new THREE.BoxGeometry(0.4, 5, 5);
    for(let i=0; i<4; i++) {
      const fin = new THREE.Mesh(finGeo, noseMaterial);
      fin.position.y = -6.5;
      fin.rotation.y = (Math.PI / 2) * i;
      fin.position.x = Math.cos(fin.rotation.y) * 1.8;
      fin.position.z = Math.sin(fin.rotation.y) * 1.8;
      group.add(fin);
    }

    // Engine glow
    const flameLight = new THREE.PointLight(0xff8800, 2, 40);
    flameLight.position.y = -10;
    group.add(flameLight);

    // Flame Core
    const flameGeo = new THREE.ConeGeometry(1.2, 5, 12);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.9 });
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.y = -11.5;
    flame.rotation.x = Math.PI;
    group.add(flame);
    group.userData.flame = flame;

    return group;
  }

  for(let i = 0; i < 4; i++) {
    const m = createMissile();
    m.position.set((Math.random() - 0.5) * 160, -80 - Math.random() * 40, (Math.random() - 0.5) * 80 - 20);
    m.rotation.z = Math.PI / 4 + (Math.random() - 0.5) * 0.4;
    m.rotation.x = (Math.random() - 0.5) * 0.4;
    
    // Scale slightly differently
    const s = 0.8 + Math.random() * 0.4;
    m.scale.set(s, s, s);

    m.userData = {
      speed: 0.15 + Math.random() * 0.1,
      rotSpeedZ: (Math.random() - 0.5) * 0.01
    };
    
    scene.add(m);
    missiles.push(m);
  }

  // Animation Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const time = clock.getElapsedTime();

    // Rotate Stars gently
    starMesh.rotation.y = time * 0.015;
    starMesh.rotation.x = time * 0.005;

    // Rotate Shapes
    shapes.forEach((s, i) => {
      s.rotation.x += 0.003 * (i + 1);
      s.rotation.y += 0.004 * (i + 1);
      s.position.y += Math.sin(time * 1.5 + i) * 0.03;
    });

    // Move Missiles
    missiles.forEach((m, i) => {
      // Fly forward along their local Y axis
      m.translateY(m.userData.speed);
      m.rotation.y += m.userData.rotSpeedZ;
      
      // Pulse flame
      if (m.userData.flame) {
        m.userData.flame.scale.y = 1 + Math.sin(time * 25 + i) * 0.3;
        m.userData.flame.scale.x = 1 + Math.sin(time * 15 + i) * 0.15;
        m.userData.flame.scale.z = 1 + Math.sin(time * 15 + i) * 0.15;
      }

      // Reset position if they go too far
      if (m.position.y > 100 || m.position.x > 120 || m.position.x < -120 || m.position.z < -150) {
        m.position.set(-80 - Math.random() * 60, -90 - Math.random() * 30, (Math.random() - 0.5) * 60);
        m.rotation.z = Math.PI / 4 + (Math.random() - 0.5) * 0.4;
        m.rotation.x = (Math.random() - 0.5) * 0.4;
      }
    });

    renderer.render(scene, camera);
  }

  animate();

  // Resize Handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

document.addEventListener('DOMContentLoaded', initThreeJS);
