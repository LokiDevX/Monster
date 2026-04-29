import React, { useEffect, useRef } from 'react';

interface FloatingTextProps {
  start: number;
  end: number;
  title: string;
  description: string;
  position: 'left' | 'right';
}

const FloatingText: React.FC<FloatingTextProps> = ({ start, end, title, description, position }) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const requestRef = useRef<number>(0);

  const animate = () => {
    // Smoothly interpolate the progress for the text entrance
    currentProgressRef.current += (targetProgressRef.current - currentProgressRef.current) * 0.07;
    
    const el = elementRef.current;
    if (!el) return;

    const progress = currentProgressRef.current;

    let opacity = 0;
    if (progress >= start && progress <= end) {
      const fadeIn = Math.min((progress - start) * 8, 1);
      const fadeOut = Math.min((end - progress) * 8, 1);
      opacity = Math.min(fadeIn, fadeOut);
    }

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    // Horizontal depth parallax
    let translateX = 0;
    if (isMobile) {
      translateX = (1 - opacity) * 20; // Subtle entry
    } else {
      translateX = position === 'left' 
        ? (1 - opacity) * -60 + (progress * 20)
        : (1 - opacity) * 60 - (progress * 20);
    }

    // Vertical depth parallax
    const scrollRange = end - start;
    const localProgress = (progress - start) / scrollRange;
    const parallaxY = (localProgress - 0.5) * 40;

    el.style.opacity = opacity.toString();
    
    if (isMobile) {
      el.style.transform = `translate(-50%, calc(-50% + ${parallaxY}px))`;
      el.style.left = '50%';
    } else {
      el.style.transform = `translate(${translateX}px, calc(-50% + ${parallaxY}px))`;
    }
    
    el.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollTop = window.scrollY;
      targetProgressRef.current = scrollTop / scrollHeight;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(requestRef.current);
    };
  }, [start, end, position]);

  return (
    <div ref={elementRef} className={`floating-text ${position}`}>
      <div className="accent-line" />
      <h2 className="text-title">{title}</h2>
      <p className="text-desc">{description}</p>
    </div>
  );
};

export default FloatingText;
