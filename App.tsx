import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import Lenis from 'lenis';
import { Experience } from './components/Experience';

const App: React.FC = () => {
  const [page, setPage] = useState(0);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative w-full bg-neutral-900 font-sans">
      
      {/* 3D Canvas Layer (Sticky Background) */}
      <div className="fixed top-0 left-0 w-full h-screen z-10">
        <Canvas
          shadows
          camera={{ position: [0, 0, 8], fov: 45 }}
          dpr={[1, 2]} // Performance optimization for high DPI screens
        >
          <Experience setPage={setPage} />
        </Canvas>
      </div>

      {/* Scroll Trigger Container */}
      {/* Increased height to 700vh to allow time for multiple page turns */}
      <div id="scroll-container" className="relative z-20 w-full h-[700vh]">
        <div className="absolute top-10 left-10 text-white opacity-50 pointer-events-none mix-blend-difference z-50">
           <h1 className="text-xl md:text-2xl font-bold tracking-widest">SCROLL TO READ</h1>
        </div>
      </div>

      {/* Page Number Indicator (Bottom Right) */}
      <div className="fixed bottom-8 right-8 z-50 text-white mix-blend-difference flex flex-col items-end pointer-events-none">
         <div className="text-[8rem] font-black leading-none tracking-tighter tabular-nums opacity-20">
            {page.toString().padStart(2, '0')}
         </div>
         <div className="flex items-center gap-4 mr-2 -mt-4">
             <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">Current Page</span>
             <div className="h-px w-12 bg-white/50"></div>
             <span className="text-lg font-bold">/ 03</span>
         </div>
      </div>

      {/* Overlay UI elements - Scroll Indicator */}
      <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-30 text-white transition-opacity duration-500 pointer-events-none mix-blend-difference ${page > 0 ? 'opacity-0' : 'opacity-100'}`}>
         <div className="flex flex-col items-center gap-2 animate-bounce">
            <span className="text-[10px] uppercase tracking-widest">Start Journey</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
         </div>
      </div>

    </div>
  );
};

export default App;