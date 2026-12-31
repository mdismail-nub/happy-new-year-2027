import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { ExperienceScene } from '../types/letter';

interface AtmosphereCanvasProps {
  sceneMode: ExperienceScene;
  celebrateBurst?: boolean;
}

/**
 * Lightweight Three.js atmospheric particle layer.
 * - Intro: Subtle 3D starlight & restrained crimson/white embers on pure black.
 * - Envelope / Letter: Soft warm dust motes drifting gently in candlelit depth.
 * Properly disposes all GPU geometries, materials, and renderer on unmount.
 */
export function AtmosphereCanvas({ sceneMode, celebrateBurst = false }: AtmosphereCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<ExperienceScene>(sceneMode);
  const burstRef = useRef<boolean>(celebrateBurst);

  useEffect(() => {
    modeRef.current = sceneMode;
  }, [sceneMode]);

  useEffect(() => {
    burstRef.current = celebrateBurst;
  }, [celebrateBurst]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Create soft circular sprite texture in-memory (no external asset needed)
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const ctx = spriteCanvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const particleTexture = new THREE.CanvasTexture(spriteCanvas);

    // Particle Count kept light for smooth mobile performance
    const count = 135;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    const whiteColor = new THREE.Color('#ffffff');
    const champagneColor = new THREE.Color('#f7e3bd');
    const redColor = new THREE.Color('#d92b2b');
    const warmGoldColor = new THREE.Color('#f5d7a1');
    const roseAmberColor = new THREE.Color('#e6a985');

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 24;
      positions[i3 + 1] = (Math.random() - 0.5) * 16;
      positions[i3 + 2] = (Math.random() - 0.5) * 10;

      velocities[i3] = (Math.random() - 0.5) * 0.004;
      velocities[i3 + 1] = Math.random() * 0.005 + 0.0015;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.002;

      const c = i % 7 === 0 ? redColor : i % 3 === 0 ? champagneColor : whiteColor;
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.16,
      map: particleTexture,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Secondary soft-focus warm bokeh motes for welcoming depth
    const bokehCount = 26;
    const bokehPositions = new Float32Array(bokehCount * 3);
    const bokehColors = new Float32Array(bokehCount * 3);
    const bokehVelocities = new Float32Array(bokehCount * 2);

    for (let i = 0; i < bokehCount; i++) {
      const i3 = i * 3;
      const i2 = i * 2;
      bokehPositions[i3] = (Math.random() - 0.5) * 22;
      bokehPositions[i3 + 1] = (Math.random() - 0.5) * 14;
      bokehPositions[i3 + 2] = -2 - Math.random() * 4;

      bokehVelocities[i2] = (Math.random() - 0.5) * 0.0025;
      bokehVelocities[i2 + 1] = Math.random() * 0.0025 + 0.001;

      const c = i % 2 === 0 ? warmGoldColor : roseAmberColor;
      bokehColors[i3] = c.r;
      bokehColors[i3 + 1] = c.g;
      bokehColors[i3 + 2] = c.b;
    }

    const bokehGeometry = new THREE.BufferGeometry();
    bokehGeometry.setAttribute('position', new THREE.BufferAttribute(bokehPositions, 3));
    bokehGeometry.setAttribute('color', new THREE.BufferAttribute(bokehColors, 3));

    const bokehMaterial = new THREE.PointsMaterial({
      size: 0.62,
      map: particleTexture,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const bokehPoints = new THREE.Points(bokehGeometry, bokehMaterial);
    scene.add(bokehPoints);

    let rafId = 0;
    let time = 0;
    let pointerX = 0;
    let pointerY = 0;
    let burstEnergy = 0;
    let prevBurst = false;

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.6;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.4;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const renderFrame = () => {
      time += 0.016;
      const currentMode = modeRef.current;

      if (burstRef.current && !prevBurst) {
        burstEnergy = 1;
      }
      prevBurst = burstRef.current;
      burstEnergy *= 0.96;

      const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;

      const isIntro = currentMode === 'intro';
      const targetOpacity = isIntro ? 0.6 + burstEnergy * 0.25 : 0.36;
      material.opacity += (targetOpacity - material.opacity) * 0.05;
      material.size += ((isIntro ? 0.15 + burstEnergy * 0.04 : 0.13) - material.size) * 0.05;

      const targetBokehOpacity = isIntro ? 0.11 + burstEnergy * 0.08 : 0.22;
      bokehMaterial.opacity += (targetBokehOpacity - bokehMaterial.opacity) * 0.04;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3] += velocities[i3] + Math.sin(time * 0.4 + i) * 0.0012;
        positions[i3 + 1] += velocities[i3 + 1] * (1 + burstEnergy * 1.8);
        positions[i3 + 2] += velocities[i3 + 2];

        if (positions[i3 + 1] > 8.5) {
          positions[i3 + 1] = -8.5;
          positions[i3] = (Math.random() - 0.5) * 24;
        }
        if (positions[i3] > 12.5) positions[i3] = -12.5;
        if (positions[i3] < -12.5) positions[i3] = 12.5;

        // Smoothly tint particles to warm champagne-gold & rose dust in vintage letter mode
        const targetColor = isIntro
          ? i % 7 === 0
            ? redColor
            : i % 3 === 0
              ? champagneColor
              : whiteColor
          : i % 4 === 0
            ? roseAmberColor
            : warmGoldColor;
        colors[i3] += (targetColor.r - colors[i3]) * 0.04;
        colors[i3 + 1] += (targetColor.g - colors[i3 + 1]) * 0.04;
        colors[i3 + 2] += (targetColor.b - colors[i3 + 2]) * 0.04;
      }

      const bokehPosAttr = bokehGeometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < bokehCount; i++) {
        const i3 = i * 3;
        const i2 = i * 2;
        bokehPositions[i3] += bokehVelocities[i2] + Math.cos(time * 0.25 + i) * 0.0008;
        bokehPositions[i3 + 1] += bokehVelocities[i2 + 1];
        if (bokehPositions[i3 + 1] > 7.5) {
          bokehPositions[i3 + 1] = -7.5;
          bokehPositions[i3] = (Math.random() - 0.5) * 22;
        }
      }
      bokehPosAttr.needsUpdate = true;

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      camera.position.x += (pointerX - camera.position.x) * 0.03;
      camera.position.y += (-pointerY - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      bokehGeometry.dispose();
      bokehMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
