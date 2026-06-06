import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 w-full bg-black/95 backdrop-blur-lg z-50 border-b border-purple-500/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <Link to="/">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-purple-700 bg-clip-text text-transparent"
          >
            SENTINEL
          </motion.div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => scrollToSection('features')}
            className="text-gray-300 hover:text-purple-500 transition-colors font-medium cursor-pointer touch-manipulation"
          >
            Features
          </button>
          <button
            onClick={() => window.location.href = '/about'}
            className="text-gray-300 hover:text-purple-500 transition-colors font-medium cursor-pointer touch-manipulation"
          >
            About Us
          </button>
          <Link to="/login">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-2 border-2 border-purple-500 text-purple-500 rounded-full font-semibold hover:bg-purple-500 hover:text-white transition-all cursor-pointer touch-manipulation"
            >
              Login
            </motion.button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-300 focus:outline-none p-2 touch-manipulation"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden bg-black/90 backdrop-blur-lg px-4 pt-2 pb-4 border-b border-purple-500/20"
        >
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={() => scrollToSection('features')}
              className="w-full text-gray-300 hover:text-purple-500 transition-colors font-medium cursor-pointer py-3 touch-manipulation"
            >
              Features
            </button>
            <Link
              to="/about"
              className="w-full text-center text-gray-300 hover:text-purple-500 transition-colors font-medium py-3 touch-manipulation"
              onClick={() => setIsMenuOpen(false)}
            >
              About Us
            </Link>
            <Link to="/login" className="w-full text-center" onClick={() => setIsMenuOpen(false)}>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full px-6 py-3 border-2 border-purple-500 text-purple-500 rounded-full font-semibold hover:bg-purple-500 hover:text-white transition-all cursor-pointer touch-manipulation"
              >
                Login
              </motion.button>
            </Link>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

export default Navbar;
