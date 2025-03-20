
import { useEffect, useState, useRef, RefObject } from 'react';

// Hook to detect if an element is in viewport
export function useInView<T extends HTMLElement = HTMLDivElement>(options?: IntersectionObserverInit): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting);
    }, {
      root: null,
      threshold: 0.1,
      ...options
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [options]);

  return [ref, isInView];
}

// Stagger animation based on index
export const getStaggeredDelay = (index: number, baseDelay: number = 100) => {
  return {
    animationDelay: `${index * baseDelay}ms`
  };
};

// Fade-in animation for page transitions
export const useFadeIn = () => {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
    return () => setIsVisible(false);
  }, []);
  
  return {
    className: `transition-opacity duration-500 ease-out ${isVisible ? 'opacity-100' : 'opacity-0'}`,
    style: { willChange: 'opacity' }
  };
};
