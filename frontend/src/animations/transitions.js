/**
 * Animation Orchestration Utilities
 * Helpers for complex animation sequences, staggering, and state management
 */

/**
 * Stagger animation helper - applies animations with delays
 * @param {Array} elements - Array of elements or refs
 * @param {string} animationClass - CSS class to apply
 * @param {number} delayMs - Delay between each element in milliseconds
 * @param {Function} onComplete - Callback when all animations complete
 */
export function staggerAnimation(elements, animationClass, delayMs = 80, onComplete) {
  if (!elements || elements.length === 0) return;

  elements.forEach((element, index) => {
    setTimeout(() => {
      if (element && element.classList) {
        element.classList.add(animationClass);
      } else if (element && element.current) {
        element.current.classList.add(animationClass);
      }

      // Call onComplete after last element
      if (index === elements.length - 1 && onComplete) {
        const lastAnimationDuration = parseFloat(
          getComputedStyle(element).animationDuration
        ) * 1000;
        setTimeout(onComplete, lastAnimationDuration);
      }
    }, index * delayMs);
  });
}

/**
 * Sequence animation helper - runs animations one after another
 * @param {Array} animations - Array of animation objects {element, class, duration}
 * @param {Function} onComplete - Callback when sequence completes
 */
export function sequenceAnimation(animations, onComplete) {
  if (!animations || animations.length === 0) {
    if (onComplete) onComplete();
    return;
  }

  let currentIndex = 0;

  const runNext = () => {
    if (currentIndex >= animations.length) {
      if (onComplete) onComplete();
      return;
    }

    const { element, className, duration = 300 } = animations[currentIndex];
    
    if (element && element.classList) {
      element.classList.add(className);
    } else if (element && element.current) {
      element.current.classList.add(className);
    }

    currentIndex++;
    setTimeout(runNext, duration);
  };

  runNext();
}

/**
 * Parallel animation helper - runs multiple animations simultaneously
 * @param {Array} animations - Array of animation objects {element, class}
 * @param {Function} onComplete - Callback when all animations complete
 */
export function parallelAnimation(animations, onComplete) {
  if (!animations || animations.length === 0) {
    if (onComplete) onComplete();
    return;
  }

  let completedCount = 0;
  const totalAnimations = animations.length;

  animations.forEach(({ element, className, duration = 300 }) => {
    if (element && element.classList) {
      element.classList.add(className);
    } else if (element && element.current) {
      element.current.classList.add(className);
    }

    setTimeout(() => {
      completedCount++;
      if (completedCount === totalAnimations && onComplete) {
        onComplete();
      }
    }, duration);
  });
}

/**
 * Animation state machine
 */
export class AnimationStateMachine {
  constructor() {
    this.state = 'idle'; // idle, enter, active, exit
    this.listeners = new Set();
  }

  setState(newState) {
    const oldState = this.state;
    this.state = newState;
    this.notifyListeners(oldState, newState);
  }

  getState() {
    return this.state;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notifyListeners(oldState, newState) {
    this.listeners.forEach(callback => callback(oldState, newState));
  }

  reset() {
    this.setState('idle');
  }
}

/**
 * Create a ripple effect at click position
 * @param {Event} event - Click event
 * @param {HTMLElement} element - Target element
 */
export function createRipple(event, element) {
  const ripple = document.createElement('span');
  ripple.classList.add('ripple');

  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  element.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 600);
}

/**
 * Smooth scroll to element with easing
 * @param {HTMLElement} element - Target element
 * @param {number} duration - Animation duration in ms
 * @param {string} easing - Easing function name
 */
export function smoothScrollTo(element, duration = 400, easing = 'easeInOutCubic') {
  if (!element) return;

  const start = window.pageYOffset;
  const target = element.getBoundingClientRect().top + start;
  const distance = target - start;
  let startTime = null;

  const easingFunctions = {
    linear: t => t,
    easeInQuad: t => t * t,
    easeOutQuad: t => t * (2 - t),
    easeInOutQuad: t => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    easeInCubic: t => t * t * t,
    easeOutCubic: t => (--t) * t * t + 1,
    easeInOutCubic: t =>
      t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
  };

  const easingFunction = easingFunctions[easing] || easingFunctions.easeInOutCubic;

  function animation(currentTime) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);
    const ease = easingFunction(progress);

    window.scrollTo(0, start + distance * ease);

    if (timeElapsed < duration) {
      requestAnimationFrame(animation);
    }
  }

  requestAnimationFrame(animation);
}

/**
 * Smooth scroll to bottom of container
 * @param {HTMLElement} container - Container element
 * @param {number} duration - Animation duration in ms
 */
export function smoothScrollToBottom(container, duration = 400) {
  if (!container) return;

  const start = container.scrollTop;
  const target = container.scrollHeight - container.clientHeight;
  const distance = target - start;
  let startTime = null;

  function animation(currentTime) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);
    
    // Ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);

    container.scrollTop = start + distance * ease;

    if (timeElapsed < duration) {
      requestAnimationFrame(animation);
    }
  }

  requestAnimationFrame(animation);
}

/**
 * Add will-change property before animation, remove after
 * @param {HTMLElement} element - Target element
 * @param {Array<string>} properties - Properties to optimize
 * @param {number} duration - Animation duration in ms
 */
export function optimizeAnimation(element, properties = ['transform', 'opacity'], duration = 300) {
  if (!element) return;

  element.style.willChange = properties.join(', ');

  setTimeout(() => {
    element.style.willChange = 'auto';
  }, duration + 100);
}

/**
 * Detect animation end and execute callback
 * @param {HTMLElement} element - Target element
 * @param {Function} callback - Callback function
 */
export function onAnimationEnd(element, callback) {
  if (!element) return;

  const handleAnimationEnd = (event) => {
    if (event.target === element) {
      callback(event);
      element.removeEventListener('animationend', handleAnimationEnd);
    }
  };

  element.addEventListener('animationend', handleAnimationEnd);
}

/**
 * Detect transition end and execute callback
 * @param {HTMLElement} element - Target element
 * @param {Function} callback - Callback function
 */
export function onTransitionEnd(element, callback) {
  if (!element) return;

  const handleTransitionEnd = (event) => {
    if (event.target === element) {
      callback(event);
      element.removeEventListener('transitionend', handleTransitionEnd);
    }
  };

  element.addEventListener('transitionend', handleTransitionEnd);
}

/**
 * Create a typing effect for text
 * @param {HTMLElement} element - Target element
 * @param {string} text - Text to type
 * @param {number} speed - Typing speed in ms per character
 * @param {Function} onComplete - Callback when typing completes
 */
export function typingEffect(element, text, speed = 50, onComplete) {
  if (!element) return;

  let index = 0;
  element.textContent = '';

  const type = () => {
    if (index < text.length) {
      element.textContent += text.charAt(index);
      index++;
      setTimeout(type, speed);
    } else if (onComplete) {
      onComplete();
    }
  };

  type();
}

/**
 * Create a counter animation
 * @param {HTMLElement} element - Target element
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} duration - Animation duration in ms
 * @param {Function} formatter - Optional formatter function
 */
export function counterAnimation(element, start, end, duration = 1000, formatter = null) {
  if (!element) return;

  const range = end - start;
  const increment = range / (duration / 16); // 60fps
  let current = start;

  const update = () => {
    current += increment;
    
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      current = end;
      element.textContent = formatter ? formatter(current) : Math.round(current);
      return;
    }

    element.textContent = formatter ? formatter(current) : Math.round(current);
    requestAnimationFrame(update);
  };

  requestAnimationFrame(update);
}

/**
 * Create a fade transition between two elements
 * @param {HTMLElement} elementOut - Element to fade out
 * @param {HTMLElement} elementIn - Element to fade in
 * @param {number} duration - Transition duration in ms
 */
export function crossFade(elementOut, elementIn, duration = 300) {
  if (!elementOut || !elementIn) return;

  elementOut.style.transition = `opacity ${duration}ms ease-in-out`;
  elementIn.style.transition = `opacity ${duration}ms ease-in-out`;

  elementOut.style.opacity = '0';
  elementIn.style.opacity = '1';
}

export default {
  staggerAnimation,
  sequenceAnimation,
  parallelAnimation,
  AnimationStateMachine,
  createRipple,
  smoothScrollTo,
  smoothScrollToBottom,
  optimizeAnimation,
  onAnimationEnd,
  onTransitionEnd,
  typingEffect,
  counterAnimation,
  crossFade,
};
