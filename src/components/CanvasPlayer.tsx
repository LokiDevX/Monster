import React, { useRef, useEffect, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

interface CanvasPlayerProps {
  images: Map<number, HTMLImageElement>;
  totalFrames: number;
}

const CanvasPlayer: React.FC<CanvasPlayerProps> = ({ images, totalFrames }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);
  const currentFrameRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const requestRef = useRef<number>(0);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const frameIndex = Math.floor(currentFrameRef.current);
    const img = images.get(frameIndex);

    if (img) {
      const dpr = window.devicePixelRatio || 1;
      const canvasWidth = window.innerWidth;
      const canvasHeight = window.innerHeight;
      
      const imgRatio = img.width / img.height;
      const canvasRatio = canvasWidth / canvasHeight;

      let drawWidth, drawHeight, offsetX, offsetY;

      if (imgRatio > canvasRatio) {
        // image is wider → crop sides
        drawHeight = canvasHeight;
        drawWidth = imgRatio * drawHeight;
        offsetX = (canvasWidth - drawWidth) / 2;
        offsetY = 0;
      } else {
        // image is taller → crop top/bottom
        drawWidth = canvasWidth;
        drawHeight = drawWidth / imgRatio;
        offsetX = 0;
        offsetY = (canvasHeight - drawHeight) / 2;
      }

      // Optional: Mobile zoom to hide edge artifacts
      const isMobile = canvasWidth < 768;
      if (isMobile) {
        drawWidth *= 1.05;
        drawHeight *= 1.05;
        offsetX = (canvasWidth - drawWidth) / 2;
        offsetY = (canvasHeight - drawHeight) / 2;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Apply zoom/impact effect
      let zoomScale = 1 + scrollProgressRef.current * 0.05;
      if (scrollProgressRef.current > 0.48 && scrollProgressRef.current < 0.52) {
        const spike = (0.02 - Math.abs(scrollProgressRef.current - 0.5)) * 1.2;
        zoomScale += spike;
      }

      ctx.save();
      ctx.setTransform(
        dpr * zoomScale, 0, 0, dpr * zoomScale, 
        (canvas.width / 2) * (1 - zoomScale), 
        (canvas.height / 2) * (1 - zoomScale)
      );
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      ctx.restore();
    }

    // Update Light Sweep
    if (lightSweepRef.current) {
      const sweepX = (scrollProgressRef.current * 200) - 100; // -100% to 100%
      lightSweepRef.current.style.transform = `translateX(${sweepX}%)`;
    }

    requestRef.current = requestAnimationFrame(renderFrame);
  }, [images]);

  useGSAP(() => {
    if (!containerRef.current) return;

    ScrollTrigger.create({
      trigger: '.scroll-container',
      start: "top top",
      end: "bottom bottom",
      scrub: 1.2,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        currentFrameRef.current = self.progress * (totalFrames - 1);
      }
    });
  }, { scope: containerRef, dependencies: [totalFrames] });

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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    requestRef.current = requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(requestRef.current);
    };
  }, [handleResize, renderFrame]);

  return (
    <div ref={containerRef} className="canvas-wrapper">
      <canvas ref={canvasRef} />
      <div ref={lightSweepRef} className="light-sweep" />
    </div>
  );
};

export default CanvasPlayer;
