/**
 * Shared Framer Motion animation variants for consistent animations across the app
 */

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 }
};

export const slideUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -60 }
};

export const slideDown = {
  initial: { opacity: 0, y: -60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 60 }
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 }
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

export const staggerItem = {
  initial: { opacity: 0, y: 40 },
  animate: { 
    opacity: 1, 
    y: 0
  }
};

export const hoverScale = {
  whileHover: { 
    scale: 1.05
  },
  whileTap: { scale: 0.95 }
};

export const hoverGlow = {
  whileHover: { 
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
    y: -5
  }
};

export const parallaxY = (offset: number = 50) => ({
  initial: { y: offset },
  animate: { y: 0 }
});

export const gradientText = {
  initial: { backgroundPosition: "0% 50%" },
  animate: { backgroundPosition: "100% 50%" }
};

export const floatingAnimation = {
  animate: {
    y: [-10, 10, -10]
  }
};

export const pulseGlow = {
  animate: {
    boxShadow: [
      "0 0 20px rgba(139, 92, 246, 0.3)",
      "0 0 40px rgba(139, 92, 246, 0.6)",
      "0 0 20px rgba(139, 92, 246, 0.3)"
    ]
  }
};
