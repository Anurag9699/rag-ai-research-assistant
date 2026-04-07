import { useState, useEffect, useRef } from 'react';

/**
 * FPS Monitor - Tracks frames per second and detects performance issues
 */
class FPSMonitor {
  constructor() {
    this.fps = 60;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.frameDrops = 0;
    this.isRunning = false;
    this.rafId = null;
    this.listeners = new Set();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.frameCount = 0;
    this.measure();
  }

  stop() {
    this.isRunning = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  measure() {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const delta = currentTime - this.lastTime;

    this.frameCount++;

    // Calculate FPS every second
    if (delta >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / delta);
      
      // Detect frame drops
      if (this.fps < 30) {
        this.frameDrops++;
      } else {
        this.frameDrops = Math.max(0, this.frameDrops - 1);
      }

      // Notify listeners
      this.notifyListeners();

      this.frameCount = 0;
      this.lastTime = currentTime;
    }

    this.rafId = requestAnimationFrame(() => this.measure());
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners() {
    const metrics = this.getMetrics();
    this.listeners.forEach(callback => callback(metrics));
  }

  getMetrics() {
    return {
      fps: this.fps,
      frameDrops: this.frameDrops,
      animationQuality: this.getAnimationQuality(),
    };
  }

  getAnimationQuality() {
    if (this.fps >= 55) return 'high';
    if (this.fps >= 30) return 'medium';
    return 'low';
  }
}

// Singleton instance
const fpsMonitor = new FPSMonitor();

/**
 * React hook for monitoring FPS and performance metrics
 * @param {boolean} enabled - Whether to enable FPS monitoring
 * @returns {Object} Performance metrics
 */
export function usePerformanceMonitor(enabled = false) {
  const [metrics, setMetrics] = useState({
    fps: 60,
    frameDrops: 0,
    animationQuality: 'high',
  });

  useEffect(() => {
    if (!enabled) return;

    fpsMonitor.start();
    const unsubscribe = fpsMonitor.subscribe(setMetrics);

    return () => {
      unsubscribe();
      fpsMonitor.stop();
    };
  }, [enabled]);

  return metrics;
}

/**
 * Detect device capabilities and determine optimal animation quality
 * @returns {string} Animation quality level: 'high', 'medium', or 'low'
 */
export function detectDeviceCapabilities() {
  // Check hardware concurrency (CPU cores)
  const cores = navigator.hardwareConcurrency || 2;
  
  // Check device memory (if available)
  const memory = navigator.deviceMemory || 4;
  
  // Check if mobile device
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );

  // Determine quality based on capabilities
  if (cores >= 4 && memory >= 4 && !isMobile) {
    return 'high';
  } else if (cores >= 2 && memory >= 2) {
    return 'medium';
  } else {
    return 'low';
  }
}

/**
 * React hook for adaptive animation quality based on device capabilities
 * @returns {string} Animation quality level
 */
export function useAdaptiveAnimationQuality() {
  const [quality, setQuality] = useState(() => detectDeviceCapabilities());
  const consecutiveLowFPS = useRef(0);
  const checkInterval = useRef(null);

  useEffect(() => {
    // Start FPS monitoring
    fpsMonitor.start();

    const unsubscribe = fpsMonitor.subscribe((metrics) => {
      // If FPS drops below 30 for 3 consecutive seconds, reduce quality
      if (metrics.fps < 30) {
        consecutiveLowFPS.current++;
        if (consecutiveLowFPS.current >= 3) {
          setQuality(prevQuality => {
            if (prevQuality === 'high') return 'medium';
            if (prevQuality === 'medium') return 'low';
            return 'low';
          });
          consecutiveLowFPS.current = 0;
        }
      } else {
        consecutiveLowFPS.current = 0;
      }
    });

    return () => {
      unsubscribe();
      fpsMonitor.stop();
      if (checkInterval.current) {
        clearInterval(checkInterval.current);
      }
    };
  }, []);

  return quality;
}

/**
 * Get animation duration based on quality level
 * @param {string} quality - Animation quality level
 * @param {number} baseDuration - Base duration in milliseconds
 * @returns {number} Adjusted duration
 */
export function getAnimationDuration(quality, baseDuration) {
  switch (quality) {
    case 'high':
      return baseDuration;
    case 'medium':
      return baseDuration * 0.7;
    case 'low':
      return baseDuration * 0.5;
    default:
      return baseDuration;
  }
}

/**
 * Check if particles should be enabled based on device capabilities
 * @param {string} quality - Animation quality level
 * @returns {boolean} Whether particles should be enabled
 */
export function shouldEnableParticles(quality) {
  return quality === 'high';
}

/**
 * React hook for checking if device is mobile
 * @returns {boolean} Whether device is mobile
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  });

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ) || window.innerWidth < 768
      );
    };

    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

/**
 * React hook for checking if device is touch-enabled
 * @returns {boolean} Whether device supports touch
 */
export function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(() => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });

  return isTouch;
}

/**
 * Performance optimization: Debounce function
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Performance optimization: Throttle function
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export default fpsMonitor;
