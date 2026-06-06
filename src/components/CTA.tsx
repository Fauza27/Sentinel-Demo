import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const CTA = () => {

  return (
    <section id="contact" className="py-24 bg-gradient-to-r from-purple-600 to-purple-800">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-5xl font-bold text-white mb-6">
            Ready to Transform Your Maintenance?
          </h2>
          <p className="text-xl text-white/90 mb-10">
            Join leading manufacturers who trust Sentinel to keep their operations
            running smoothly
          </p>
        </motion.div>

        <Link to="/login">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-4 border-2 border-white bg-white text-purple-600 rounded-full font-semibold text-lg hover:bg-transparent hover:text-white transition-all cursor-pointer"
          >
            Get Started
          </motion.button>
        </Link>
      </div>
    </section>
  );
};

export default CTA;
