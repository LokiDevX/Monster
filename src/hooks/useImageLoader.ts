import { useState, useEffect, useCallback, useRef } from 'react';

export const useImageLoader = (totalFrames: number, preloadCount: number = 30) => {
  const [loadedCount, setLoadedCount] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const loadingStartedRef = useRef(false);

  const getFramePath = (index: number) => {
    // If we have fewer frames (mobile), we map them to the full sequence
    const step = totalFrames < 590 ? 2 : 1;
    const actualIndex = index * step;
    const frameNumber = (actualIndex + 1).toString().padStart(5, '0');
    return `/frames/frame_${frameNumber}.webp`;
  };

  const loadImage = useCallback((index: number): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      if (imagesRef.current.has(index)) {
        resolve(imagesRef.current.get(index)!);
        return;
      }

      const img = new Image();
      img.src = getFramePath(index);
      img.onload = () => {
        imagesRef.current.set(index, img);
        setLoadedCount((prev) => prev + 1);
        resolve(img);
      };
      img.onerror = () => {
        console.error(`Failed to load frame ${index}`);
        reject();
      };
    });
  }, []);

  useEffect(() => {
    if (loadingStartedRef.current) return;
    loadingStartedRef.current = true;

    const loadSequence = async () => {
      // 1. Preload first N frames immediately
      const preloadPromises = [];
      for (let i = 0; i < preloadCount; i++) {
        preloadPromises.push(loadImage(i));
      }
      
      await Promise.all(preloadPromises);
      setIsReady(true);

      // 2. Lazy load the rest in background
      for (let i = preloadCount; i < totalFrames; i++) {
        // Load in batches to avoid blocking
        if (i % 5 === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
        loadImage(i).catch(() => {});
      }
    };

    loadSequence();
  }, [totalFrames, preloadCount, loadImage]);

  return {
    isReady,
    loadedCount,
    progress: Math.min(Math.round((loadedCount / totalFrames) * 100), 100),
    images: imagesRef.current
  };
};
