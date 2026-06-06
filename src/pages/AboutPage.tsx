import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Target, Eye, Cpu, Cloud, Code, Mail, ArrowLeft } from 'lucide-react';
import Footer from '@/components/Footer';

const teamMembers = [
  {
    name: 'Muhammad Fauza',
    id: 'M420D5Y1268',
    role: 'Machine Learning & Backend Engineer',
    initials: 'MF',
    color: 'from-purple-500 to-purple-700',
    image: 'assets/fauza.webp',
  },
  {
    name: 'Celio Arga Rumahorbo',
    id: 'M269D5Y0374',
    role: 'Machine Learning Engineer',
    initials: 'CAR',
    color: 'from-blue-500 to-blue-700',
    image: '/assets/celio.webp',
  },
  {
    name: 'Injil Karepowan',
    id: 'R269D5Y0852',
    role: 'Front End Engineer',
    initials: 'IK',
    color: 'from-green-500 to-green-700',
    image: '/assets/injil.webp',
  },
  {
    name: 'Muhammad Afrizal Kesuma',
    id: 'R269D5Y1201',
    role: 'Front End Engineer',
    initials: 'MAK',
    color: 'from-orange-500 to-orange-700',
    image: '/assets/rizal.webp',
  },
  {
    name: 'Muhammad Ghazali',
    id: 'R269D5Y1278',
    role: 'Front End & DevOps Engineer',
    initials: 'MG',
    color: 'from-pink-500 to-pink-700',
    image: './assets/ghazali.webp',
  },
];

const techStack = [
  {
    category: 'Machine Learning & AI',
    icon: Cpu,
    items: [
      'TensorFlow & PyTorch',
      'Scikit-learn & XGBoost',
      'LangChain & LangGraph',
      'Time Series Forecasting',
    ],
  },
  {
    category: 'Cloud & Infrastructure',
    icon: Cloud,
    items: [
      'Google Cloud Platform',
      'AWS Bedrock (LLM)',
      'PostgreSQL Database',
      'Docker Containers',
    ],
  },
  {
    category: 'Frontend & Backend',
    icon: Code,
    items: [
      'React & TypeScript',
      'Bun Runtime',
      'FastAPI (Python)',
      'Three.js',
    ],
  },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-black/95 backdrop-blur-lg z-50 border-b border-purple-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <Link to="/">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-purple-700 bg-clip-text text-transparent"
            >
              SENTINEL
            </motion.div>
          </Link>
          <Link to="/" className="flex items-center gap-2 text-gray-300 hover:text-purple-500 transition-colors touch-manipulation">
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden md:inline">Back to Home</span>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#0a0015] via-[#1a0033] to-[#2d0052] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-purple-500/20 rounded-full blur-[100px] sm:blur-[150px] opacity-60"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6"
          >
            About <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Sentinel</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg sm:text-xl text-gray-300 leading-relaxed"
          >
            An intelligent predictive maintenance platform powered by advanced AI technology, designed to revolutionize industrial operations and equipment management.
          </motion.p>
        </div>
      </section>

      {/* Visi misi */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f]">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 lg:p-8 rounded-2xl border border-purple-500/20"
          >
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl flex items-center justify-center mb-4 lg:mb-6">
              <Target className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
            </div>
            <h2 className="text-2xl lg:text-3xl font-bold mb-3 lg:mb-4">Our Mission</h2>
            <p className="text-gray-400 leading-relaxed text-sm lg:text-base">
              To empower industries with intelligent predictive maintenance solutions that minimize downtime, reduce operational costs, and maximize equipment efficiency through cutting-edge AI and machine learning technology.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 lg:p-8 rounded-2xl border border-purple-500/20"
          >
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-pink-600 to-pink-800 rounded-xl flex items-center justify-center mb-4 lg:mb-6">
              <Eye className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
            </div>
            <h2 className="text-2xl lg:text-3xl font-bold mb-3 lg:mb-4">Our Vision</h2>
            <p className="text-gray-400 leading-relaxed text-sm lg:text-base">
              To become the industry-leading predictive maintenance platform that seamlessly integrates IoT sensors, machine learning algorithms, and digital twin technology to create smarter, more sustainable industrial ecosystems.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-black">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12 lg:mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-3 lg:mb-4">Meet Team AyamGanja</h2>
            <p className="text-lg lg:text-xl text-gray-400">
              A passionate team combining expertise in machine learning, frontend development, backend engineering, and DevOps to deliver robust industrial solutions
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {teamMembers.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 rounded-2xl border border-purple-500/20 hover:border-purple-500 transition-all text-center touch-manipulation"
              >
                <div className="relative w-20 h-20 lg:w-24 lg:h-24 mx-auto mb-4">
                  {member.image ? (
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full rounded-full object-cover shadow-md"
                    />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${member.color} rounded-full flex items-center justify-center text-white text-xl lg:text-2xl font-bold shadow-md`}>
                      {member.initials}
                    </div>
                  )}
                </div>
                <h3 className="text-lg lg:text-xl font-semibold mb-1">{member.name}</h3>
                <p className="text-xs lg:text-sm text-gray-500 mb-2">{member.id}</p>
                <p className="text-purple-400 font-medium text-sm lg:text-base">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12 lg:mb-16"
          >
            <h2 className="text-3xl lg:text-4xl font-bold mb-3 lg:mb-4">Technology Stack</h2>
            <p className="text-lg lg:text-xl text-gray-400">
              Powered by industry-leading technologies and frameworks
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {techStack.map((stack, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-6 lg:p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500 transition-all"
              >
                <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl flex items-center justify-center mb-4 lg:mb-6">
                  <stack.icon className="w-6 h-6 lg:w-8 lg:h-8 text-white" />
                </div>
                <h3 className="text-xl lg:text-2xl font-semibold mb-3 lg:mb-4">{stack.category}</h3>
                <ul className="space-y-2">
                  {stack.items.map((item, i) => (
                    <li key={i} className="text-gray-400 flex items-start text-sm lg:text-base">
                      <span className="text-purple-500 mr-2">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-purple-600 to-purple-800">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto text-center"
        >
          <Mail className="w-12 h-12 lg:w-16 lg:h-16 mx-auto mb-4 lg:mb-6 text-white" />
          <h2 className="text-3xl lg:text-4xl font-bold mb-3 lg:mb-4">Let&apos;s Build the Future Together</h2>
          <p className="text-lg lg:text-xl text-white/90 mb-6 lg:mb-8">
            Interested in implementing Sentinel or exploring collaboration opportunities? We&apos;d love to hear from you.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.href = 'https://github.com/AyamGanja'}
            className="px-6 lg:px-8 py-3 lg:py-4 bg-white text-purple-600 rounded-full font-semibold text-base lg:text-lg hover:shadow-2xl transition-all touch-manipulation"
          >
            Get In Touch
          </motion.button>
        </motion.div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default AboutPage;
