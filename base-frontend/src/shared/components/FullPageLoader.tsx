import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface FullPageLoaderProps {
  isLoading: boolean;
  message?: string;
}

const FullPageLoader: React.FC<FullPageLoaderProps> = ({ isLoading, message = "Securely Authenticating..." }) => {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm"
        >
          <div className="relative flex flex-col items-center">
            {/* Logo Pulsing */}
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.8, 1, 0.8]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="mb-8"
            >
              <img src="/common/drlogo.svg" alt="Doctor Meet Logo" className="w-[120px] h-auto" />
            </motion.div>

            {/* Spinner */}
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -10, 0],
                    backgroundColor: ['#0060B1', '#00AEEF', '#0060B1']
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: "easeInOut"
                  }}
                  className="w-3 h-3 rounded-full"
                />
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 text-gray-500 font-medium  uppercase text-[10px]"
            >
              {message}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FullPageLoader;
