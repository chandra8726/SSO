import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";

const StarLoader = ({ onComplete, totalStars = 5 }) => {
  const [filledStars, setFilledStars] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFilledStars((prev) => {
        if (prev < totalStars) return prev + 1;
        clearInterval(interval);
        if (onComplete) setTimeout(onComplete, 200); // smoother exit
        return prev;
      });
    }, 120); // faster fill speed
    return () => clearInterval(interval);
  }, [onComplete, totalStars]);

  return (
    <div style={overlayStyle}>
      <div style={loaderContainerStyle}>
        {Array.from({ length: totalStars }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{
              scale: filledStars > i ? [1.4, 1] : 0.8,
              opacity: 1,
              color: filledStars > i ? "#FFD700" : "#6B7280",
            }}
            transition={{
              duration: 0.25,
              delay: i * 0.08, // overlap slightly
              ease: [0.4, 0, 0.2, 1],
            }}
            style={{
              fontSize: "48px",
              filter:
                filledStars > i
                  ? "drop-shadow(0px 0px 8px rgba(255,215,0,0.9))"
                  : "none",
            }}
          >
            <FaStar />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Overlay styles
const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background:'#1E293B' ,
    display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

// Loader container styles
const loaderContainerStyle = {
  display: "flex",
  gap: "10px",
};

export default StarLoader;
