import React from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, ContactShadows, Float } from '@react-three/drei';
import { BookModel } from './BookModel';

interface ExperienceProps {
  setPage: (page: number) => void;
}

export const Experience: React.FC<ExperienceProps> = ({ setPage }) => {
  return (
    <>
      {/* Studio Lighting Setup */}
      <ambientLight intensity={0.4} />
      
      {/* Main Key Light */}
      <spotLight 
        position={[5, 10, 5]} 
        angle={0.5} 
        penumbra={0.5} 
        intensity={2} 
        castShadow 
        shadow-bias={-0.0001}
      />

      {/* Fill Light (Cooler) */}
      <pointLight position={[-10, 0, -5]} intensity={0.5} color="#eef" />

      {/* Rim Light (Warm) to separate object from background */}
      <spotLight position={[0, 5, -10]} intensity={2} color="#fff0dd" angle={0.5} />

      {/* Environment for reflections on the cover */}
      <Environment preset="studio" blur={0.8} />

      {/* Floating Effect wrapper for subtle movement even when static */}
      <Float
        speed={2} 
        rotationIntensity={0.2} 
        floatIntensity={0.2} 
        floatingRange={[-0.1, 0.1]}
      >
        <BookModel setPage={setPage} />
      </Float>

      {/* Ground Shadows */}
      <ContactShadows 
        position={[0, -4.5, 0]} 
        opacity={0.6} 
        scale={30} 
        blur={2.5} 
        far={5} 
        color="#000000"
      />
    </>
  );
};