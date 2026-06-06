import React from 'react';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <footer className="py-12 bg-[#0a0015]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center text-gray-400"
        >
          <p>&copy; 2025 Sentinel by Team AyamGanja. All rights reserved.</p>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
