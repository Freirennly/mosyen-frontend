"use client";

import React, { useEffect, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { multiMocap } from "@/lib/MultiMocapEngine";

// Tambahkan onBonesLoaded ke dalam interface
interface AvatarProps {
  modelUrl: string;
  onBonesLoaded?: (bones: string[]) => void;
}

export function Avatar({ modelUrl, onBonesLoaded }: AvatarProps) {
  const { scene } = useGLTF(modelUrl);
  const avatarRef = useRef<THREE.Group>(null);
  
  const bonesMap = useRef<Map<string, THREE.Bone>>(new Map());
  const { scene: threeScene } = useThree();
  
  const loggedErrors = useRef<Set<string>>(new Set());
  const hasPrintedList = useRef(false);

  useEffect(() => {
    bonesMap.current.clear();
    const allBoneNames: string[] = [];
    hasPrintedList.current = false; 

    // 1. Scan Model dan Simpan Nama Asli
    scene.traverse((child) => {
      if ((child as THREE.Bone).isBone) {
        bonesMap.current.set(child.name, child as THREE.Bone);
        allBoneNames.push(child.name);
      }
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    // Panggil callback agar Parent (AnimationPage) mendapat list tulang dinamis
    if (onBonesLoaded) {
        onBonesLoaded(allBoneNames);
    }

    // 2. TAMPILKAN DAFTAR TULANG (Hanya Sekali per model)
    if (!hasPrintedList.current) {
        console.clear();
        console.log("%c ✅ BERHASIL LOAD MODEL! INI DAFTAR TULANGNYA:", "color: green; font-size: 14px; font-weight: bold;");
        console.log("------------------------------------------------");
        console.table(allBoneNames); 
        console.log("------------------------------------------------");
        console.log("⚠️ Target Bone pada dropdown kini otomatis diisi oleh data ini.");
        hasPrintedList.current = true;
    }

    // Helper Visual
    const helper = new THREE.SkeletonHelper(scene);
    threeScene.add(helper);

    return () => {
        threeScene.remove(helper);
    };
  }, [scene, threeScene, onBonesLoaded]);

  useFrame(() => {
    multiMocap.connections.forEach((conn, targetNameRaw) => {
        if (conn.status === "CONNECTED" && conn.quaternion) {
            
            // --- CARI TULANG ---
            let targetBone = bonesMap.current.get(targetNameRaw);

            // Jika tidak ketemu persis, cari yang mirip (case insensitive)
            if (!targetBone) {
                for (const [name, bone] of Array.from(bonesMap.current.entries())) {
                    if (name.toLowerCase().includes(targetNameRaw.toLowerCase())) {
                        targetBone = bone;
                        break;
                    }
                }
            }

            // --- APPLY ROTATION & OFFSET ---
            if (targetBone) {
                const targetQuat = new THREE.Quaternion().copy(conn.quaternion);
                const offsetQuat = new THREE.Quaternion().setFromEuler(
                    new THREE.Euler(conn.offset.x, conn.offset.y, conn.offset.z, 'XYZ')
                );
                
                targetQuat.multiply(offsetQuat);
                targetBone.quaternion.slerp(targetQuat, 0.5);
            } else {
                if (!loggedErrors.current.has(targetNameRaw)) {
                    console.warn(`[Avatar] Bone '${targetNameRaw}' tidak ditemukan di model ini.`);
                    loggedErrors.current.add(targetNameRaw);
                }
            }
        }
    });
  });

  return <primitive object={scene} ref={avatarRef} dispose={null} />;
}