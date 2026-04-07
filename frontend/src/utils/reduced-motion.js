import { useState, useEffect } from 'react';

/**
 * Check if user prefers reduced motion
 * @returns {boolean} Whether reduced motion is preferred
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
}

/**
 * React hook for detecting reduced motion preference
 * @returns {boolean} Whether reduced motion is preferred
 */
export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    const handleChange = (event) => {
      setReducedMotion(event.matches);
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } 
    // Legacy browsers
    else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  return reducedMotion;
}

/**
 * Get animation duration based on reduced motion preference
 * @param {number} normalDuration - Normal animation duration in ms
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {number} Adjusted duration
 */
export function getAnimationDuration(normalDuration, reducedMotion) {
  return reducedMotion ? 50 : normalDuration;
}

/**
 * Get animation config based on reduced motion preference
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {Object} Animation configuration
 */
export function getAnimationConfig(reducedMotion) {
  if (reducedMotion) {
    return {
      duration: 50,
      enableParticles: false,
      enableGradients: false,
      enableParallax: false,
      enableComplexAnimations: false,
    };
  }

  return {
    duration: 250,
    enableParticles: true,
    enableGradients: true,
    enableParallax: true,
    enableComplexAnimations: true,
  };
}

/**
 * Check if decorative animations should be disabled
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {boolean} Whether decorative animations should be disabled
 */
export function shouldDisableDecorativeAnimations(reducedMotion) {
  return reducedMotion;
}

/**
 * Check if essential animations should be reduced
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {boolean} Whether essential animations should be reduced
 */
export function shouldReduceEssentialAnimations(reducedMotion) {
  return reducedMotion;
}

/**
 * React hook for animation configuration based on reduced motion
 * @returns {Object} Animation configuration
 */
export function useAnimationConfig() {
  const reducedMotion = useReducedMotion();
  return getAnimationConfig(reducedMotion);
}

/**
 * Apply reduced motion class to document
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 */
export function applyReducedMotionClass(reducedMotion) {
  if (typeof document === 'undefined') return;

  if (reducedMotion) {
    document.documentElement.classList.add('reduced-motion');
  } else {
    document.documentElement.classList.remove('reduced-motion');
  }
}

/**
 * React hook to apply reduced motion class to document
 */
export function useReducedMotionClass() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    applyReducedMotionClass(reducedMotion);
  }, [reducedMotion]);
}

/**
 * Get CSS animation properties based on reduced motion
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @param {Object} normalProps - Normal animation properties
 * @returns {Object} CSS animation properties
 */
export function getAnimationProps(reducedMotion, normalProps) {
  if (reducedMotion) {
    return {
      ...normalProps,
      animationDuration: '50ms',
      transitionDuration: '50ms',
    };
  }
  return normalProps;
}

/**
 * Create a safe animation style object
 * @param {Object} styles - Animation styles
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {Object} Safe animation styles
 */
export function safeAnimationStyle(styles, reducedMotion) {
  if (reducedMotion) {
    return {
      ...styles,
      animationDuration: '50ms',
      transitionDuration: '50ms',
      animationIterationCount: 1,
    };
  }
  return styles;
}

/**
 * Check if animation should be skipped entirely
 * @param {string} animationType - Type of animation (decorative, essential, etc.)
 * @param {boolean} reducedMotion - Whether reduced motion is enabled
 * @returns {boolean} Whether animation should be skipped
 */
export function shouldSkipAnimation(animationType, reducedMotion) {
  if (!reducedMotion) return false;

  const decorativeAnimations = [
    'particle',
    'gradient',
    'parallax',
    'sparkle',
    'float',
    'shimmer',
  ];

  return decorativeAnimations.includes(animationType);
}

export default {
  prefersReducedMotion,
  useReducedMotion,
  getAnimationDuration,
  getAnimationConfig,
  shouldDisableDecorativeAnimations,
  shouldReduceEssentialAnimations,
  useAnimationConfig,
  applyReducedMotionClass,
  useReducedMotionClass,
  getAnimationProps,
  safeAnimationStyle,
  shouldSkipAnimation,
};
