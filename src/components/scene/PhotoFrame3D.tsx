import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { MemoryPhoto } from '../../data/photos';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { getFestivePlaceholder } from '../../utils/placeholderTexture';
import { getGlowSpriteTexture } from '../../utils/proceduralTextures';

interface PhotoFrame3DProps {
  photo: MemoryPhoto;
  position: [number, number, number];
  side: 'left' | 'right';
  walkZRef: React.MutableRefObject<number>;
  onSelect: (photo: MemoryPhoto, resolvedImageUrl: string) => void;
}

/**
 * Glowing 3D Memory Photo Frame.
 * - Attempts to load `photo.src` while preserving its natural aspect ratio.
 * - Seamlessly falls back to a crisp Canvas-generated festive placeholder if missing.
 * - Scales up & glows brighter as Mahima & Mrutyunjay approach.
 */
export const PhotoFrame3D: React.FC<PhotoFrame3DProps> = ({
  photo,
  position,
  side,
  walkZRef,
  onSelect,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const frameMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const glowMeshRef = useRef<THREE.Mesh>(null);
  const loadedTexRef = useRef<THREE.Texture | null>(null);
  const { gl } = useThree();

  const placeholder = useMemo(() => getFestivePlaceholder(photo), [photo]);
  const glowTex = useMemo(() => getGlowSpriteTexture(), []);

  const [texture, setTexture] = useState<THREE.Texture>(placeholder.texture);
  const [aspect, setAspect] = useState<number>(placeholder.aspect);
  const [resolvedUrl, setResolvedUrl] = useState<string>(placeholder.dataUrl);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (cancelled) return;
      const loadedTex = new THREE.Texture(img);
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
      loadedTex.generateMipmaps = true;
      loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
      loadedTex.needsUpdate = true;

      if (loadedTexRef.current) {
        loadedTexRef.current.dispose();
      }
      loadedTexRef.current = loadedTex;

      const naturalAspect =
        img.naturalWidth > 0 && img.naturalHeight > 0
          ? THREE.MathUtils.clamp(img.naturalWidth / img.naturalHeight, 0.48, 2.1)
          : 0.8;

      setTexture(loadedTex);
      setAspect(naturalAspect);
      setResolvedUrl(photo.src);
    };

    img.onerror = () => {
      // Quietly keep the festive Canvas placeholder texture
      if (!cancelled) {
        setTexture(placeholder.texture);
        setAspect(placeholder.aspect);
        setResolvedUrl(placeholder.dataUrl);
      }
    };

    img.src = photo.src;
    return () => {
      cancelled = true;
      if (loadedTexRef.current) {
        loadedTexRef.current.dispose();
        loadedTexRef.current = null;
      }
    };
  }, [photo.src, placeholder, gl]);

  // Compute photo plane dimensions preserving exact natural aspect ratio
  const planeW = aspect >= 1 ? 1.92 : 1.82 * aspect;
  const planeH = aspect >= 1 ? 1.92 / aspect : 1.82;
  const borderPad = 0.14;

  // Dynamic wooden stand post seated flush on snow ground (y = 0)
  const postHeight = Math.max(0.4, position[1] - planeH / 2);
  const postCenterY = -planeH / 2 - postHeight / 2;

  // Angle slightly inward toward the path & approaching camera
  const baseRotY = side === 'left' ? 0.46 : -0.46;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const dist = Math.abs(walkZRef.current - position[2]);
    const proximity = THREE.MathUtils.clamp(
      1 - dist / SCENE_CONFIG.frameHighlightDistance,
      0,
      1,
    );

    if (groupRef.current) {
      const targetScale = 1 + proximity * 0.2;
      const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.1);
      groupRef.current.scale.setScalar(nextScale);
      groupRef.current.position.y =
        position[1] + Math.sin(t * 1.7 + photo.id) * 0.045 + proximity * 0.12;
    }

    if (frameMatRef.current) {
      frameMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        frameMatRef.current.emissiveIntensity,
        0.38 + proximity * 1.05,
        0.12,
      );
    }

    if (glowMeshRef.current) {
      const haloBoost = 1 + proximity * 0.32;
      glowMeshRef.current.scale.set(haloBoost, haloBoost, 1);
      (glowMeshRef.current.material as THREE.MeshBasicMaterial).opacity =
        0.3 + proximity * 0.45;
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, baseRotY, 0]}
      onClick={(e) => {
        if (e.delta > 12) return;
        e.stopPropagation();
        onSelect(photo, resolvedUrl);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Wooden/Gold Stand Post seated flush on snow ground */}
      <mesh position={[0, postCenterY, -0.06]}>
        <cylinderGeometry args={[0.05, 0.065, postHeight, 10]} />
        <meshStandardMaterial color="#3c2a1e" roughness={0.8} />
      </mesh>

      {/* Glowing Gold Frame Backing */}
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[planeW + borderPad, planeH + borderPad, 0.08]} />
        <meshStandardMaterial
          ref={frameMatRef}
          color="#f3c969"
          emissive="#f5a623"
          emissiveIntensity={0.45}
          metalness={0.55}
          roughness={0.32}
        />
      </mesh>

      {/* Photo Plane (preserves natural aspect ratio) */}
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[planeW, planeH]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      {/* Warm Additive Glow Halo aligned parallel behind Frame (never slices photo!) */}
      <mesh ref={glowMeshRef} position={[0, 0, -0.095]}>
        <planeGeometry args={[planeW + 1.15, planeH + 1.15]} />
        <meshBasicMaterial
          map={glowTex}
          color="#ffd780"
          transparent
          opacity={0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
