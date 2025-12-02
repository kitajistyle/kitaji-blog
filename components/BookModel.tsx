import React, { useRef, useLayoutEffect } from 'react';
import { useThree, ThreeElements } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BOOK_DIMENSIONS, SOCIAL_LINKS, SKILLS, PROFILE } from '../constants';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

// --- Sub-component: Individual Page ---
interface PageProps {
  index: number; // Higher index = Physically on top (Higher Z)
  frontContent?: React.ReactNode;
  forwardRef: React.RefObject<THREE.Group>;
}

const Page: React.FC<PageProps> = ({ index, frontContent, forwardRef }) => {
  const { width, height } = BOOK_DIMENSIONS;
  
  // Calculate Z position to fit within the book covers
  // Range roughly from -0.05 to +0.05 relative to spine center
  // Adjusted logic: (index * 0.035) - 0.05 centers the block of pages
  const zOffset = (index * 0.035) - 0.05; 

  return (
    <group ref={forwardRef} position={[-width / 2, 0, zOffset]}>
      {/* Pivot point at spine */}
      <group position={[width / 2, 0, 0]}>
        {/* Page Mesh */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width, height, 0.02]} />
          <meshStandardMaterial color="#fcfcfc" roughness={0.6} />
        </mesh>

        {/* Paper Content Area */}
        {frontContent && (
           <group position={[0.08, 0, 0.021]}>
             <Html
                transform
                occlude="blending"
                scale={0.5}
                style={{ width: '320px', height: '440px' }}
                // Strict layering: Higher index gets higher CSS z-index priority
                zIndexRange={[index * 20 + 20, 0]} 
             >
                {/* Inner Page Container */}
                <div 
                  className="w-full h-full bg-[#fafafa] overflow-hidden shadow-inner select-none relative border-4 border-neutral-300"
                  style={{ 
                    backfaceVisibility: 'hidden', 
                    WebkitBackfaceVisibility: 'hidden',
                    transformStyle: 'preserve-3d'
                  }}
                >
                  {/* Decorative Texture/Noise */}
                  <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
                  
                  {/* Content Wrapper */}
                  <div className="w-full h-full p-6 flex flex-col relative z-10">
                    {frontContent}
                  </div>
                </div>
             </Html>
           </group>
        )}
      </group>
    </group>
  );
};

interface BookModelProps {
  setPage: (page: number) => void;
}

export const BookModel: React.FC<BookModelProps> = ({ setPage }) => {
  const groupRef = useRef<THREE.Group>(null);
  const coverRef = useRef<THREE.Group>(null);
  const page1Ref = useRef<THREE.Group>(null); // Intro (Top Page, Index 3)
  const page2Ref = useRef<THREE.Group>(null); // Skills (Middle Page, Index 2)

  const { viewport } = useThree();
  const { width, height, depth, pageColor } = BOOK_DIMENSIONS;
  const coverThickness = 0.15;
  const hingeX = -width / 2;

  const isMobile = viewport.width < 5.5;
  const responsiveScale = isMobile ? 0.55 : 0.95;

  useLayoutEffect(() => {
    if (!groupRef.current) return;

    ScrollTrigger.refresh();

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scroll-container",
        start: "top top",
        end: "bottom bottom",
        scrub: 1, 
      },
    });

    // === PHASE 1: Entrance (0% - 20%) ===
    tl.call(() => setPage(0), [], 0); // Reset to 0 at start

    tl.fromTo(groupRef.current.position, 
      { y: -15, z: -10 }, 
      { y: 0, z: 0, duration: 2, ease: "power3.out" }
    )
    .fromTo(groupRef.current.rotation,
      { x: Math.PI, y: Math.PI / 2, z: Math.PI / 4 },
      { x: 0, y: -Math.PI / 8, z: 0, duration: 2, ease: "power3.out" },
      "<"
    );

    // Re-center and prepare to open
    // Adjusted X to 0.5 (was 1.6) to move book LEFT, creating space on the RIGHT.
    tl.to(groupRef.current.rotation, {
      y: 0,
      x: 0,
      duration: 1,
      ease: "power2.inOut"
    })
    .to(groupRef.current.position, {
       x: isMobile ? 0 : 0.5, 
       z: 1,
       duration: 1,
       ease: "power2.inOut"
    }, "<");


    // === PHASE 2: Open Cover (20% - 40%) ===
    // When cover starts opening, we are effectively showing page 1 (Intro)
    tl.call(() => setPage(1), [], ">-0.5"); 
    
    if(coverRef.current) {
        tl.to(coverRef.current.rotation, {
            y: -Math.PI * 0.95, 
            duration: 2,
            ease: "power2.inOut"
        });
    }

    // === PHASE 3: Intro -> Skills (40% - 65%) ===
    // When intro page starts turning, we are moving to page 2
    tl.call(() => setPage(2), [], ">+0.5");

    if(page1Ref.current) {
        tl.to(page1Ref.current.rotation, {
            y: -Math.PI * 0.92, 
            duration: 2.5,
            ease: "power2.inOut"
        }, "+=0.2"); 
    }

    // === PHASE 4: Skills -> SNS (65% - 90%) ===
    // When skills page starts turning, we are moving to page 3
    tl.call(() => setPage(3), [], ">+0.5");

    if(page2Ref.current) {
        tl.to(page2Ref.current.rotation, {
            y: -Math.PI * 0.90,
            duration: 2.5,
            ease: "power2.inOut"
        }, "+=0.2");
    }

    // === PHASE 5: Presentation View (90% - 100%) ===
    // Reduced Z zoom to prevent clipping on the right side.
    tl.to(groupRef.current.rotation, {
        x: 0.1, // Slight tilt up
        y: -0.1, // Slight tilt left
        duration: 2,
        ease: "power1.out"
    }, "<")
    .to(groupRef.current.position, {
        z: isMobile ? 0 : 2, // Reduced from 4 to 2 for desktop to prevent clipping
        x: isMobile ? 0 : 0.5, // Shifted left to open space on right
        duration: 2,
        ease: "power1.out"
    }, "<");


    return () => {
      tl.kill();
    };

  }, [width, height, depth, isMobile, viewport.width, setPage]);

  // --- CONTENT DESIGNS (Swiss Style / Editorial) ---

  // 1. INTRO
  const IntroContent = (
    <div className="flex flex-col h-full text-neutral-800">
      {/* Header */}
      <div className="flex justify-between items-end border-b-2 border-cyan-500 pb-4 mb-6">
        <h2 className="text-4xl font-serif font-bold leading-none tracking-tight text-neutral-900">Hello.</h2>
        <span className="text-[10px] font-mono tracking-widest bg-cyan-500 text-white px-2 py-1">NO. 01</span>
      </div>

      {/* Body */}
      <div className="flex-grow flex flex-col justify-center">
        <div className="w-24 h-24 mb-6 bg-neutral-100 rounded-full overflow-hidden self-start border-2 border-cyan-400 shadow-sm relative group">
             {/* Tech overlay ring effect */}
             <div className="absolute inset-0 border border-white/50 rounded-full z-10"></div>
            <img src={PROFILE.avatar} className="w-full h-full object-cover" alt="avatar" />
        </div>
        
        <p className="text-xs font-mono uppercase tracking-widest text-cyan-600 mb-2">About Me</p>
        <p className="text-lg font-serif leading-snug mb-4">
          I am <span className="font-bold border-b-2 border-cyan-200">{PROFILE.name}</span>, an {PROFILE.title.toLowerCase()} based in the digital realm.
        </p>
        <p className="text-xs font-sans text-neutral-500 leading-relaxed text-justify">
          {PROFILE.description} I focus on interaction, motion, and clean aesthetics to tell stories through code.
        </p>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-4 border-t border-neutral-200 flex justify-between items-center text-[9px] font-mono text-neutral-400">
         <span>BIOGRAPHY</span>
         <span className="text-cyan-500">2024-2025</span>
      </div>
    </div>
  );

  // 2. SKILLS
  const SkillsContent = (
    <div className="flex flex-col h-full text-neutral-900">
       <div className="flex justify-between items-start mb-8">
        <div className="flex flex-col">
            <h3 className="text-xl font-bold uppercase tracking-tighter">Capabilities</h3>
            <span className="text-[9px] text-neutral-400 font-mono">TECHNICAL STACK</span>
        </div>
        <span className="text-[10px] font-mono border border-neutral-300 px-1 rounded-sm">02</span>
      </div>

      <div className="flex-grow">
        <ul className="grid grid-cols-1 gap-0 border-t border-neutral-200">
            {SKILLS.map((skill, i) => (
                <li key={i} className="flex justify-between items-center py-3 border-b border-neutral-200 group cursor-default">
                    <span className="text-sm font-serif group-hover:translate-x-1 transition-transform duration-300 group-hover:text-cyan-700">{skill}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-200 group-hover:bg-cyan-500 transition-colors"></span>
                </li>
            ))}
        </ul>
      </div>

      <div className="mt-auto">
        <div className="w-full h-32 bg-neutral-100 flex items-center justify-center border border-neutral-200 relative overflow-hidden">
             <div className="absolute inset-0 opacity-10 flex items-center justify-center text-6xl font-black tracking-tighter scale-150 select-none text-cyan-900">CODE</div>
             <p className="text-[10px] font-mono text-center relative z-10 max-w-[80%]">
                 "Building bridges between design and technology."
             </p>
        </div>
      </div>
    </div>
  );

  // 3. SNS
  const SnsContent = (
     <div className="flex flex-col h-full justify-between text-neutral-900">
        <div className="text-center pt-8 pb-4">
            <h3 className="text-5xl font-black tracking-tighter mb-2">LINK</h3>
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-neutral-400">Stay Connected</p>
        </div>

        <div className="flex flex-col gap-2 px-2">
            {SOCIAL_LINKS.map((link, i) => (
                <a 
                key={link.name} 
                href={link.url} 
                target="_blank" 
                rel="noreferrer"
                className="group relative h-12 flex items-center justify-between border-b border-black overflow-hidden cursor-pointer"
                onPointerDown={(e) => e.stopPropagation()}
                >
                    <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
                    <span className="relative z-10 text-lg font-serif italic group-hover:text-white transition-all duration-300 px-2 group-hover:scale-110 group-hover:translate-x-2 origin-left">{link.name}</span>
                    <span className="relative z-10 text-sm group-hover:text-white transition-all duration-300 px-2 group-hover:scale-125">↗</span>
                </a>
            ))}
        </div>

        <div className="mt-auto pb-4 text-center">
            <div className="inline-block border border-neutral-300 p-4 rounded-full mb-4 group hover:border-cyan-400 transition-colors">
                 <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse group-hover:bg-cyan-400"></div>
            </div>
            <p className="text-[9px] font-mono text-neutral-400">
                AVAILABLE FOR FREELANCE<br/>WORLDWIDE
            </p>
        </div>
     </div>
  );

  // 4. COVER DESIGN
  const CoverDesign = (
    <div className="w-full h-full bg-[#080808] flex items-center justify-center relative overflow-hidden text-white border-2 border-[#222]">
        
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{ 
                 backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', 
                 backgroundSize: '20px 20px' 
             }}>
        </div>

        {/* Minimal Title */}
        <h1 className="relative z-10 text-4xl md:text-5xl font-black tracking-[0.2em] text-center select-none text-white/90">
            PORTFOLIO
        </h1>
    </div>
  );


  return (
    <group ref={groupRef} scale={responsiveScale}>
      
      {/* --- STATIC STRUCTURE --- */}
      <group>
        {/* Back Cover */}
        <mesh position={[0, 0, -depth/2 + coverThickness/2]} receiveShadow>
          <boxGeometry args={[width, height, coverThickness]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>

        {/* Page Block (Side view of pages) */}
        <mesh position={[0.05, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[width - 0.1, height - 0.2, depth - coverThickness * 2]} />
          <meshStandardMaterial color={pageColor} roughness={0.9} />
        </mesh>

        {/* Spine */}
        <mesh position={[hingeX, 0, 0]}>
           <boxGeometry args={[coverThickness * 1.5, height, depth]} />
           <meshStandardMaterial color="#111111" roughness={0.5} />
        </mesh>

        {/* Base Page (SNS) - Lower Z to prevent clipping */}
        {/* Placed at the lowest Z inside the book block */}
        <mesh position={[0, 0, -0.09]} receiveShadow>
           <planeGeometry args={[width, height]} />
           <meshStandardMaterial color="#fcfcfc" roughness={0.8} />
           <Html
                transform
                occlude="blending"
                scale={0.5}
                position={[0, 0, 0.02]} 
                style={{ width: '320px', height: '440px' }}
                zIndexRange={[10, 0]} // Lowest priority
             >
                <div className="w-full h-full bg-[#fafafa] shadow-inner p-6 backface-hidden border-4 border-neutral-300">
                  {SnsContent}
                </div>
            </Html>
        </mesh>
      </group>


      {/* --- PAGES --- */}
      {/* Index 2: Middle Page (Skills) - Physically in middle */}
      <Page index={2} forwardRef={page2Ref} frontContent={SkillsContent} />
      
      {/* Index 3: Top Page (Intro) - Physically on top, rendered LAST */}
      <Page index={3} forwardRef={page1Ref} frontContent={IntroContent} />


      {/* --- FRONT COVER --- */}
      <group ref={coverRef} position={[hingeX, 0, depth/2 - coverThickness/2]}>
        <mesh position={[width/2, 0, 0]} castShadow>
          <boxGeometry args={[width, height, coverThickness]} />
          <meshStandardMaterial color="#080808" roughness={0.2} metalness={0.1} />
        </mesh>
        
        {/* Cover Graphic */}
        <mesh position={[width/2, 0, coverThickness/2 + 0.001]}>
           <planeGeometry args={[width * 0.9, height * 0.9]} />
           <meshStandardMaterial color="#080808" roughness={0.4} />
           <Html 
            transform 
            position={[0, 0, 0.02]} 
            scale={0.5} 
            zIndexRange={[100, 0]} // Highest priority
            style={{ pointerEvents: 'none', width: '320px', height: '440px' }}>
              {CoverDesign}
           </Html>
        </mesh>
      </group>

    </group>
  );
};