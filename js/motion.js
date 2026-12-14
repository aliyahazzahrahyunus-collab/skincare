/**
 * Solène Beauty Studio — Scroll-Responsive Ambient Graphic Motion
 * - Detects WebGPU capability & uses Three.js WebGLRenderer where supported.
 * - Falls back gracefully to a lightweight 2D Canvas animation if WebGL/CDN is unavailable.
 * - Strictly respects prefers-reduced-motion.
 */
(function (global) {
  'use strict';

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in global)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  function initHeaderScrollState() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('scrolled', global.scrollY > 12);
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initFallback2DCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = global.innerWidth);
    let height = (canvas.height = global.innerHeight);

    const orbs = [
      { x: 0.15, y: 0.22, r: 140, color: 'rgba(163, 168, 137, 0.16)', speed: 0.18 },
      { x: 0.84, y: 0.32, r: 170, color: 'rgba(217, 140, 121, 0.14)', speed: 0.24 },
      { x: 0.52, y: 0.78, r: 190, color: 'rgba(233, 220, 203, 0.34)', speed: 0.14 }
    ];

    global.addEventListener('resize', () => {
      width = canvas.width = global.innerWidth;
      height = canvas.height = global.innerHeight;
    });

    let t = 0;
    function frame() {
      t += 0.006;
      const scrollRatio = global.scrollY / Math.max(1, document.body.scrollHeight - height);
      ctx.clearRect(0, 0, width, height);

      orbs.forEach((orb, i) => {
        const cx = orb.x * width + Math.sin(t + i * 2) * 28;
        const cy = orb.y * height + Math.cos(t * 0.8 + i) * 22 - scrollRatio * 110 * orb.speed;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(248, 245, 239, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });

      global.requestAnimationFrame(frame);
    }
    global.requestAnimationFrame(frame);
  }

  function initThreeMotion(canvas) {
    const THREE = global.THREE;
    if (!THREE) {
      initFallback2DCanvas(canvas);
      return;
    }

    let renderer;
    try {
      // Feature check for WebGPU presence (logged for diagnostics; Three.js CDN bundle renders via WebGL)
      const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;
      canvas.dataset.graphicsBackend = hasWebGPU ? 'webgpu-capable-webgl' : 'webgl';

      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power'
      });
    } catch (_) {
      canvas.dataset.graphicsBackend = 'canvas-2d-fallback';
      initFallback2DCanvas(canvas);
      return;
    }

    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 1.75));
    renderer.setSize(global.innerWidth, global.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, global.innerWidth / global.innerHeight, 0.1, 100);
    camera.position.z = 12;

    const ambient = new THREE.AmbientLight(0xf8f5ef, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6ec, 1.1);
    keyLight.position.set(6, 8, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd98c79, 0.55);
    rimLight.position.set(-7, -5, 6);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle floating serum droplets, botanical rings & pearl spheres
    const elements = [
      {
        geo: new THREE.IcosahedronGeometry(1.45, 4),
        color: 0xa3a889,
        opacity: 0.24,
        pos: [-5.2, 2.5, -2.5],
        rot: [0.002, 0.003]
      },
      {
        geo: new THREE.TorusGeometry(1.75, 0.14, 18, 64),
        color: 0xd98c79,
        opacity: 0.22,
        pos: [5.4, 1.4, -3.2],
        rot: [0.0025, 0.002]
      },
      {
        geo: new THREE.SphereGeometry(1.15, 32, 32),
        color: 0xe9dccb,
        opacity: 0.42,
        pos: [3.8, -3.1, -1.8],
        rot: [0.001, 0.002]
      },
      {
        geo: new THREE.CapsuleGeometry(0.55, 1.15, 12, 24),
        color: 0xa3a889,
        opacity: 0.19,
        pos: [-4.4, -2.8, -2.4],
        rot: [0.002, 0.0015]
      }
    ];

    const meshes = elements.map((cfg) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
        roughness: 0.35,
        metalness: 0.05,
        clearcoat: 0.5
      });
      const mesh = new THREE.Mesh(cfg.geo, mat);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.userData = { basePos: [...cfg.pos], rot: cfg.rot };
      group.add(mesh);
      return mesh;
    });

    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    global.addEventListener(
      'pointermove',
      (e) => {
        targetMouseX = (e.clientX / global.innerWidth - 0.5) * 0.7;
        targetMouseY = (e.clientY / global.innerHeight - 0.5) * 0.5;
      },
      { passive: true }
    );

    global.addEventListener('resize', () => {
      camera.aspect = global.innerWidth / global.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(global.innerWidth, global.innerHeight);
    });

    let rafId = null;
    const clock = new THREE.Clock();

    function animate() {
      const elapsed = clock.getElapsedTime();
      const maxScroll = Math.max(1, document.body.scrollHeight - global.innerHeight);
      const scrollProgress = Math.min(1, Math.max(0, global.scrollY / maxScroll));

      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;

      group.rotation.y = currentMouseX * 0.45 + scrollProgress * 0.85;
      group.rotation.x = currentMouseY * 0.25;
      group.position.y = scrollProgress * 2.1 - 0.4;

      meshes.forEach((mesh, i) => {
        const { basePos, rot } = mesh.userData;
        mesh.rotation.x += rot[0];
        mesh.rotation.y += rot[1];
        mesh.position.y = basePos[1] + Math.sin(elapsed * 0.65 + i * 1.4) * 0.28;
      });

      renderer.render(scene, camera);
      rafId = global.requestAnimationFrame(animate);
    }

    // Pause when tab hidden for battery efficiency
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = global.requestAnimationFrame(animate);
      }
    });

    rafId = global.requestAnimationFrame(animate);
  }

  function init() {
    initScrollReveal();
    initHeaderScrollState();

    const prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.getElementById('ambient-motion-canvas');
    if (canvas && !prefersReduced) {
      initThreeMotion(canvas);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
