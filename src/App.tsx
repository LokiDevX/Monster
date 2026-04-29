import React, { useEffect, useState } from 'react';
import './styles.css';
import CanvasPlayer from './components/CanvasPlayer';
import BackgroundText from './components/BackgroundText';
import FloatingText from './components/FloatingText';
import { useImageLoader } from './hooks/useImageLoader';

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
