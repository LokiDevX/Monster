import React, { useEffect, useState } from 'react';
import './styles.css';
import CanvasPlayer from './components/CanvasPlayer';
import BackgroundText from './components/BackgroundText';
import FloatingText from './components/FloatingText';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useImageLoader } from './hooks/useImageLoader';

gsap.registerPlugin(ScrollTrigger);

const App: React.FC = () => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const TOTAL_FRAMES = isMobile ? 295 : 590; // Half frames for mobile
  const { isReady, progress, images } = useImageLoader(TOTAL_FRAMES, 30);
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    if (isReady) {
      const timer = setTimeout(() => setShowLoading(false), 800);
      return () => clearTimeout(timer);
    }
  }, [isReady]);

  useEffect(() => {
    if (showLoading) return;

    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.1, // Slightly more responsive wheel
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    lenis.on('scroll', ScrollTrigger.update);

    function update(time: number) {
      lenis.raf(time * 1000);
    }

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, [showLoading]);

  useEffect(() => {
    if (showLoading) return;

    gsap.to('.initial-ui', {
      scrollTrigger: {
        trigger: '.scroll-container',
        start: 'top top',
        end: '+=100', // Fade out quickly
        scrub: true,
      },
      opacity: 0,
      pointerEvents: 'none',
      ease: 'none',
    });
  }, [showLoading]);

  return (
    <div className="scroll-container">
      {showLoading && (
        <div className="loading-screen" style={{ opacity: isReady ? 0 : 1 }}>
          <div className="loading-percentage">{progress}%</div>
          <div className="loading-bar-container">
            <div className="loading-bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {!showLoading && (
        <>
          <BackgroundText />
          
          <CanvasPlayer 
            images={images} 
            totalFrames={TOTAL_FRAMES} 
          />
          
          <div className="grain" />
          <div className="color-grade" />
          <div className="vignette" />
          <div className="dark-overlay" />

          {/* Immersive UI Overlay */}
          <div className="overlay">
            <div className="initial-ui">
              <div className="scroll-indicator">
                <span className="scroll-text">SCROLL DOWN</span>
                <div className="scroll-line"></div>
              </div>
              <div className="footer-tag">
                MADE BY <a href="https://lokii.dev" target="_blank" rel="noopener noreferrer">LOKII.DEV</a>
              </div>
            </div>

            <FloatingText 
              start={0.15} 
              end={0.4} 
              position="left"
              title="Monster Energy"
              description="High-performance energy drink designed for intensity, focus, and endurance."
            />

            <FloatingText 
              start={0.5} 
              end={0.75} 
              position="right"
              title="Fuel the Chaos"
              description="Bold flavor. Aggressive energy. Built for those who move fast and think faster."
            />
          </div>
        </>
      )}
    </div>
  );
};

export default App;
