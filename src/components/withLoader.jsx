import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import StarLoader from "./StarLoader";

const withLoader = (WrappedComponent, loaderTime = 2000) => {
  return function LoaderWrapper(props) {
    const [loading, setLoading] = useState(true);

    return (
      <AnimatePresence>
        {loading ? (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <StarLoader 
            onComplete={() => setLoading(false)}
            duration={loaderTime/5}
            />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <WrappedComponent {...props} />
          </motion.div>
        )}
      </AnimatePresence>
    );
  };
};

export default withLoader;


