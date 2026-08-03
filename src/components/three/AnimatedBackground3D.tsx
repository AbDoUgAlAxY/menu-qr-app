"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface AnimatedBackground3DProps {
  /** Couleur principale (hex), influence la forme centrale */
  primaryColor?: number;
  /** Couleur secondaire (hex), influence les petites formes flottantes */
  accentColor?: number;
  /** Forme centrale : "donut" (clin d'œil gourmand), "sphere" (façon fruit) ou "knot" */
  variant?: "donut" | "sphere" | "knot";
}

/**
 * Fond 3D animé en Three.js, pensé pour être posé en arrière-plan (position absolute)
 * derrière du contenu clair. Matériaux mats (faible métalité) pour un rendu doux et
 * chaleureux façon céramique/poterie, cohérent avec une identité "restaurant".
 * Gère proprement le cycle de vie (dispose au démontage) pour éviter les fuites mémoire.
 */
export default function AnimatedBackground3D({
  primaryColor = 0xe07a5f,
  accentColor = 0x8aa362,
  variant = "donut",
}: AnimatedBackground3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lumière ambiante plus forte : le fond est clair, il faut bien éclairer
    // les formes pour qu'elles restent douces plutôt que sombres/plates.
    const ambientLight = new THREE.AmbientLight(0xfff4e8, 0.75);
    scene.add(ambientLight);

    const lightPrimary = new THREE.PointLight(0xffffff, 1.8, 60);
    lightPrimary.position.set(6, 5, 6);
    scene.add(lightPrimary);

    const lightAccent = new THREE.PointLight(accentColor, 1.2, 60);
    lightAccent.position.set(-6, -3, 4);
    scene.add(lightAccent);

    const group = new THREE.Group();

    // Matériaux mats (faible metalness, forte roughness) : rendu "céramique" doux,
    // plus adapté à une identité restaurant que le style métal brillant.
    let centralGeometry: THREE.BufferGeometry;
    if (variant === "donut") {
      centralGeometry = new THREE.TorusGeometry(1.5, 0.55, 32, 100);
    } else if (variant === "sphere") {
      centralGeometry = new THREE.IcosahedronGeometry(1.8, 2);
    } else {
      centralGeometry = new THREE.TorusKnotGeometry(1.4, 0.4, 160, 20);
    }

    const centralMaterial = new THREE.MeshStandardMaterial({
      color: primaryColor,
      metalness: 0.12,
      roughness: 0.55,
    });
    const centralMesh = new THREE.Mesh(centralGeometry, centralMaterial);
    group.add(centralMesh);

    const satelliteGeometry = new THREE.IcosahedronGeometry(0.4, 1);
    const satellitePositions: [number, number, number][] = [
      [-3.4, 2.1, -2.5],
      [3.6, -1.8, -1.5],
      [2.2, 2.6, -3.2],
      [-2.6, -2.4, -2],
    ];
    const satellites = satellitePositions.map(([x, y, z]) => {
      const material = new THREE.MeshStandardMaterial({
        color: accentColor,
        metalness: 0.1,
        roughness: 0.6,
      });
      const mesh = new THREE.Mesh(satelliteGeometry, material);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    });

    scene.add(group);

    let animationFrameId: number;
    let elapsed = 0;

    const animate = () => {
      if (!prefersReducedMotion) {
        elapsed += 0.005;
        centralMesh.rotation.x += 0.0016;
        centralMesh.rotation.y += 0.0024;
        satellites.forEach((mesh, index) => {
          mesh.rotation.x += 0.006 * (index + 1);
          mesh.rotation.y += 0.005 * (index + 1);
          mesh.position.y += Math.sin(elapsed + index) * 0.0025;
        });
        group.rotation.y = Math.sin(elapsed * 0.3) * 0.15;
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container) {
        return;
      }
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      centralGeometry.dispose();
      centralMaterial.dispose();
      satelliteGeometry.dispose();
      satellites.forEach((mesh) => {
        (mesh.material as THREE.Material).dispose();
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [primaryColor, accentColor, variant]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
