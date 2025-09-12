'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

export function Timeline() {
  const timelineSteps = [
    {
      step: "01",
      title: "Identify the Problem",
      description: "We noticed the inefficiency in traditional courier services and the untapped potential of shared travel.",
      year: "2025"
    },
    {
      step: "02", 
      title: "Build the Platform",
      description: "Developed a secure, user-friendly platform connecting travelers with package senders.",
      year: "2025"
    },
    {
      step: "03",
      title: "Launch & Test",
      description: "Started with pilot programs in major Dutch cities, refining our matching algorithm.",
      year: "2025"
    },
    {
      step: "04",
      title: "Scale & Grow",
      description: "Expanded nationwide with 10K+ successful deliveries and growing community trust.",
      year: "2025"
    }
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="py-16 px-4 bg-gray-100/50 dark:bg-gray-800/20"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
            Our Journey
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            From concept to nationwide service, here's how we're revolutionizing package delivery.
          </p>
        </motion.div>

        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-purple-500 to-cyan-500 rounded-full hidden lg:block" />

          <div className="space-y-12">
            {timelineSteps.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 * index }}
                className={`flex items-center ${
                  index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                } flex-col lg:space-x-8`}
              >
                {/* Content Card */}
                <div className="flex-1 max-w-md">
                  <motion.div
                    whileHover={{ 
                      scale: 1.02,
                      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)"
                    }}
                  >
                    <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md border border-gray-200/20 dark:border-gray-700/20">
                      <CardContent className="p-6">
                        <div className="flex items-center space-x-4 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                            {item.step}
                          </div>
                          <span className="text-sm font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-3 py-1 rounded-full">
                            {item.year}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                          {item.description}
                        </p>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Timeline Dot */}
                <div className="hidden lg:block">
                  <motion.div
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 * index + 0.3 }}
                    className="w-6 h-6 bg-white dark:bg-gray-800 border-4 border-purple-500 rounded-full shadow-lg"
                  />
                </div>

                {/* Spacer for opposite side */}
                <div className="flex-1 max-w-md hidden lg:block" />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Future Vision */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
          className="mt-16 text-center"
        >
          <div className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 backdrop-blur-md rounded-3xl p-8 border border-purple-200/20 dark:border-purple-700/20">
            <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              What's Next?
            </h3>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We're expanding across Europe, introducing AI-powered route optimization, 
              and building partnerships with major retailers to make same-day delivery 
              the new standard for e-commerce.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
