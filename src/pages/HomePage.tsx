import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CorrespondenceScene } from '@/components/home/CorrespondenceScene';
import { HeroDeskScene } from '@/components/home/HeroDeskScene';
import { OpeningNoteScene } from '@/components/home/OpeningNoteScene';
import { StudioCraftScene } from '@/components/home/StudioCraftScene';
import { WindowSkyShowcase } from '@/components/home/WindowSkyShowcase';

export function HomePage() {
  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) ScrollTrigger.refresh();
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full">
      {/* Act I: Seated Inside the Luxury Wooden Studio */}
      <HeroDeskScene />
      <OpeningNoteScene />

      {/* Act II: Stepping Through the Window into the Open Sky 3D Project Semicircle */}
      <WindowSkyShowcase />

      {/* Act III: Calm Return to the Wooden Studio Desk — Principles, Craft & Direct Correspondence */}
      <StudioCraftScene />
      <CorrespondenceScene />
    </div>
  );
}
