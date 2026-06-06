import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Box, Ticket, BarChart3, Sparkles, TrendingUp } from 'lucide-react';

const features = [
  {
    icon: Bot,
    title: 'Agentic Chatbot',
    description:
      'Powered by 10 Agentic AIs, this chatbot understands your maintenance needs, provides real- time insights, and autonomously executes actions across your industrial systems.',
  },
  {
    icon: Box,
    title: '3D Machines Visualization',
    description:
      'Interactive 3D digital twins of your equipment with real-time monitoring, allowing you to inspect, analyze, and diagnose issues from any angle.',
  },
  {
    icon: Ticket,
    title: 'Maintenance Ticket',
    description:
      'Manage all maintenance requests and activities in one centralized system to report, track, and resolve equipment issues quickly through a streamlined workflow.',
  },
  {
    icon: BarChart3,
    title: 'Prioritization Maintenance',
    description:
      'Smart scheduling algorithm that ranks maintenance tasks by criticality, resource availability, and business impact to optimize your operations.',
  },
  {
    icon: Sparkles,
    title: 'What-If Simulation',
    description:
      'Test maintenance scenarios and strategies in a risk-free environment. Predict outcomes and make data-driven decisions before implementation.',
  },
  {
    icon: TrendingUp,
    title: 'Predictive Analytics',
    description:
      'Advanced machine learning models that forecast equipment failures weeks in advance, giving you time to plan and prevent costly breakdowns.',
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 bg-[#0f0f0f]">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl font-bold text-white mb-4">
            Powerful Features for Modern Operations
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Leverage cutting-edge AI technology to transform your maintenance strategy
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -10, transition: { duration: 0.2 } }}
              className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 p-8 rounded-2xl border border-purple-500/20 hover:border-purple-500 transition-all hover:shadow-2xl hover:shadow-purple-500/20"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-xl flex items-center justify-center mb-6">
                <feature.icon className="w-8 h-8 text-white" />
              </div>

              <h3 className="text-2xl font-semibold text-white mb-3">
                {feature.title}
              </h3>

              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
