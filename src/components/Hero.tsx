import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { use_theme } from "../context/ThemeContext";

const Hero = () => {
  const [show_arrow, set_show_arrow] = useState(true);
  const { theme } = use_theme();
  
  useEffect(() => {
    const handle_scroll = () => {
      if (window.scrollY > 100) {
        set_show_arrow(false);
      }
    };
    
    window.addEventListener('scroll', handle_scroll);
    return () => window.removeEventListener('scroll', handle_scroll);
  }, []);

  return (
    <motion.div 
      className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 sm:px-0"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: { 
          opacity: 1,
          transition: {
            staggerChildren: 0.15
          }
        }
      }}
    >
      <motion.h1 
        className="text-6xl md:text-8xl font-serif mb-1 text-center mx-auto"
        variants={{
          hidden: { opacity: 0, y: 50 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.8, ease: "easeOut" }
          }
        }}
      >
        Hi, I'm Julian.
      </motion.h1>
      
      <motion.h2 
        className="text-5xl md:text-7xl font-serif mb-2 text-center mx-auto"
        variants={{
          hidden: { opacity: 0, y: 50 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.8, ease: "easeOut", delay: 0.2 }
          }
        }}
      >
        I build AI bots.
      </motion.h2>
      
      <motion.p 
        className={`text-xl md:text-2xl ${theme === 'light' ? 'text-gray-600' : 'text-gray-400'} max-w-xl text-center mx-auto`}
        variants={{
          hidden: { opacity: 0, y: 30 },
          visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.6, ease: "easeOut", delay: 0.4 }
          }
        }}
      >
        Apprentice Application Developer at Swisscom.
      </motion.p>
      <p className="mt-3 text-sm text-gray-500">
        Preview deployment demo
      </p>
      
      {/* Scroll Down Arrow */}
      <motion.div 
        className="absolute bottom-10 left-1/2 transform -translate-x-1/2 cursor-pointer"
        initial={{ y: 0, opacity: 1 }}
        animate={{ 
          y: [0, 10, 0],
          opacity: show_arrow ? 1 : 0
        }}
        transition={{ 
          y: { repeat: Infinity, duration: 1.5 },
          opacity: { duration: 0.3 }
        }}
        onClick={() => {
          window.scrollBy({
            top: window.innerHeight,
            behavior: 'smooth'
          });
          set_show_arrow(false);
        }}
      >
        <svg 
          width="40" 
          height="40" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className={`${theme === 'light' ? 'text-black' : 'text-white'} opacity-80 hover:opacity-100 transition-opacity`}
        >
          <path 
            d="M7 10L12 15L17 10" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        </svg>
      </motion.div>
    </motion.div>
  );
};

export default Hero;
