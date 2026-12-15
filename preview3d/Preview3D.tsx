import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

import { useConfigurator } from '../core/store';
import { renderSection } from '../render/renderSection';
import { previewBridge } from './bridge';

import type {
  SectionConfig,
  SectionGeometry,
} from '../core/types';

// Build Three.js geometry
function buildGeometry(g: SectionGeometry): THREE.BufferGeometry {
  switch (g.kind) {
    case 'cylinder':
      return new THREE.CylinderGeometry(
        ...(g.args as ConstructorParameters<typeof THREE.CylinderGeometry>)
      );

    case 'torus':
      return new THREE.TorusGeometry(
        ...(g.args as ConstructorParameters<typeof THREE.TorusGeometry>)
      );

    case 'box':
      return new THREE.BoxGeometry(
        ...(g.args as ConstructorParameters<typeof THREE.BoxGeometry>)
      );

    default:
      throw new Error(`Unsupported geometry: ${g.kind}`);
  }
}

// Product component
function Product() {
  const product = useConfigurator((s) => s.product);
  const sections = useConfigurator((s) => s.config.sections);
  const selectSection = useConfigurator((s) => s.selectSection);

  const invalidate = useThree((s) => s.invalidate);

  const targets = useMemo(
    () =>
      Object.fromEntries(
        product.sections.map((def) => {
          const canvas = document.createElement('canvas');

          canvas.width = def.printArea.width;
          canvas.height = def.printArea.height;

          const texture = new THREE.CanvasTexture(canvas);

          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = 8;

          return [
            def.id,
            {
              canvas,
              texture,
              geometry: buildGeometry(def.geometry),
            },
          ];
        })
      ),
    [product]
  );

  // Cleanup GPU resources
  useEffect(() => {
    return () => {
      Object.values(targets).forEach((t) => {
        t.texture.dispose();
        t.geometry.dispose();
      });
    };
  }, [targets]);

  const lastDrawn = useRef<Record<string, SectionConfig>>({});

  useEffect(() => {
    lastDrawn.current = {};
  }, [targets]);

  // Update section textures
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      await Promise.all(
        product.sections.map(async (def) => {
          const cfg = sections[def.id];

          if (!cfg || lastDrawn.current[def.id] === cfg) {
            return;
          }

          lastDrawn.current[def.id] = cfg;

          const t = targets[def.id];

          await renderSection(t.canvas, def, cfg);

          t.texture.needsUpdate = true;
        })
      );

      if (!cancelled) {
        invalidate();
      }
    }, 40);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sections, product, targets, invalidate]);

  return (
    <group rotation={[0.1, -0.5, 0]}>
      {product.sections.map((def) => (
        <mesh
          key={def.id}
          geometry={targets[def.id].geometry}
          position={def.geometry.position}
          rotation={def.geometry.rotation}
          onClick={(e) => {
            e.stopPropagation();
            selectSection(def.id);
          }}
        >
          <meshStandardMaterial
            map={targets[def.id].texture}
            side={THREE.DoubleSide}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

// Screenshot bridge
function Bridge() {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    previewBridge.capture = () => {
      gl.render(scene, camera);

      return gl.domElement.toDataURL('image/png');
    };

    return () => {
      previewBridge.capture = null;
    };
  }, [gl, scene, camera]);

  return null;
}

// Main 3D Preview
export default function Preview3D() {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{
        position: [0, 0.6, 4.2],
        fov: 40,
      }}
      gl={{
        preserveDrawingBuffer: true,
        antialias: true,
      }}
    >
      <ambientLight intensity={0.9} />

      <directionalLight
        position={[3, 4, 5]}
        intensity={1.6}
      />

      <directionalLight
        position={[-4, 2, -3]}
        intensity={0.6}
      />

      <Product />
      <Bridge />

      <OrbitControls
        enablePan={false}
        minDistance={2.5}
        maxDistance={7}
      />
    </Canvas>
  );
}