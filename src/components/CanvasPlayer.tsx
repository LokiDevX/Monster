import React, { useRef, useEffect, useCallback } from 'react';

interface CanvasPlayerProps {
  images: Map<number, HTMLImageElement>;
  totalFrames: number;
}

const CanvasPlayer: React.FC<CanvasPlayerProps> = ({ images, totalFrames }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const requestRef = useRef<number>(0);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // 1. Inertia Logic
    currentFrameRef.current += (targetFrameRef.current - currentFrameRef.current) * 0.07;
    
    // 2. Frame Blending Logic
    const frameA = Math.floor(currentFrameRef.current);
    const frameB = Math.min(frameA + 1, totalFrames - 1);
    const alpha = currentFrameRef.current - frameA;

    const imgA = images.get(frameA);
    const imgB = images.get(frameB);

    if (imgA) {
      const { width, height } = canvas;
      
      // 3. Camera Zoom + Impact Spike
      let zoomScale = 1 + scrollProgressRef.current * 0.08;
      
      // Impact moment: splash/peak at 0.5 progress (More subtle)
      if (scrollProgressRef.current > 0.48 && scrollProgressRef.current < 0.52) {
        const spike = (0.02 - Math.abs(scrollProgressRef.current - 0.5)) * 1.5;
        zoomScale += spike;
      }
      
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.setTransform(
        zoomScale, 0, 0, zoomScale, 
        (width / 2) * (1 - zoomScale), 
        (height / 2) * (1 - zoomScale)
      );

      // Helper for cover logic
      const drawCover = (img: HTMLImageElement, globalAlpha: number) => {
        const imgRatio = img.width / img.height;
        const canvasRatio = width / height;
        let drawWidth, drawHeight, x, y;

        if (imgRatio > canvasRatio) {
          drawHeight = height;
          drawWidth = height * imgRatio;
          x = (width - drawWidth) / 2;
          y = 0;
        } else {
          drawWidth = width;
          drawHeight = width / imgRatio;
          x = 0;
          y = (height - drawHeight) / 2;
        }

        ctx.globalAlpha = globalAlpha;
        ctx.drawImage(img, x, y, drawWidth, drawHeight);
      };

      // Perform Blending
      if (imgB && alpha > 0.01) {
        drawCover(imgA, 1 - alpha);
        drawCover(imgB, alpha);
      } else {
        drawCover(imgA, 1);
      }
      
      ctx.globalAlpha = 1;
    }

    // 4. Update Light Sweep (Directly for performance)
    if (lightSweepRef.current) {
      const sweepX = (scrollProgressRef.current * 200) - 100; // -100% to 100%
      lightSweepRef.current.style.transform = `translateX(${sweepX}%)`;
    }

    requestRef.current = requestAnimationFrame(renderFrame);
  }, [images, totalFrames]);

  const handleScroll = useCallback(() => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollTop = window.scrollY;
    const progress = Math.max(0, Math.min(1, scrollTop / scrollHeight));
    
    scrollProgressRef.current = progress;
    targetFrameRef.current = progress * totalFrames * 0.85;
  }, [totalFrames]);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
  }, []);

  useEffect(() => {
    handleResize();
    handleScroll();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    requestRef.current = requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(requestRef.current);
    };
  }, [handleResize, handleScroll, renderFrame]);

  return (
    <>
      <div className="canvas-wrapper">
        <canvas ref={canvasRef} />
      </div>
      <div ref={lightSweepRef} className="light-sweep" />
    </>
  );
};

export default CanvasPlayer;
