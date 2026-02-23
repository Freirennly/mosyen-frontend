"use client";

import React from "react";
import { useGLTF } from "@react-three/drei";

// Tentukan path untuk model studio default Anda
// Pastikan file ini ada di folder public Anda (misal: public/models/default_studio.glb)
const DEFAULT_STUDIO_URL = "/models/studio.glb"; 

interface BackgroundModelProps {
  modelUrl?: string | null; // Dibuat opsional
}

export function BackgroundModel({ modelUrl }: BackgroundModelProps) {
  // Gunakan modelUrl jika ada, jika tidak gunakan DEFAULT_STUDIO_URL
  const finalUrl = modelUrl || DEFAULT_STUDIO_URL;
  const { scene } = useGLTF(finalUrl);

  return (
    // Atur posisi, rotasi, atau scale default background di sini jika perlu
    <group position={[0, -1, 0]}> 
      <primitive object={scene} />
    </group>
  );
}

// Preload model default agar performa lebih baik
useGLTF.preload(DEFAULT_STUDIO_URL);