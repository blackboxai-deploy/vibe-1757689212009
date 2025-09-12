'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

export function Bio() {
  const highlights = [
    {
      title: "10K+ Deliveries",
      description: "Successfully completed deliveries across the Netherlands",
      icon: "📦"
    },
    {
      title: "500+ Cities",
      description: "Connected travelers and senders in over 500 cities",
      icon: "🏙️"
    },
    {
      title: "99% Success Rate",
      description: "Reliable delivery service with exceptional success rate",
      icon: "✅"
    },
    {
      title: "Eco-Friendly",
      description: "Reducing carbon footprint by sharing existing trips",
      icon: "🌱"
    }
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="py-16 px-4"
    >
      <div className="max-w-6xl mx-auto">
        {/* Bio Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-4xl font-bold mb-6 text-gray-900 dark:text-white">
              Our Mission
            </h2>
            <div className="space-y-4 text-lg text-gray-600 dark:text-gray-300">
              <p>
                NemoProject was born from a simple observation: millions of people travel between cities every day,
                while others need packages delivered to those same destinations.
              </p>
              <p>
                We bridge this gap by creating a platform that connects travelers with senders, 
                making package delivery more affordable, faster, and environmentally friendly.
              </p>
              <p>
                Our vision is to transform every journey into an opportunity to help others while 
                building a more sustainable and connected world.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-md rounded-3xl p-8 border border-gray-200/20 dark:border-gray-700/20"
          >
            <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
              Why Choose NemoProject?
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <span className="text-green-500 text-xl">✓</span>
                <span className="text-gray-600 dark:text-gray-300">Same-day delivery across the Netherlands</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 text-xl">✓</span>
                <span className="text-gray-600 dark:text-gray-300">Up to 70% cheaper than traditional couriers</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 text-xl">✓</span>
                <span className="text-gray-600 dark:text-gray-300">Real-time tracking and communication</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 text-xl">✓</span>
                <span className="text-gray-600 dark:text-gray-300">Verified travelers and secure payments</span>
              </li>
              <li className="flex items-start space-x-3">
                <span className="text-green-500 text-xl">✓</span>
                <span className="text-gray-600 dark:text-gray-300">Reduced environmental impact</span>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Highlights Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Our Impact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((highlight, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * index }}
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)"
                }}
              >
                <Card className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-md border border-gray-200/20 dark:border-gray-700/20 h-full">
                  <CardContent className="p-6 text-center">
                    <div className="text-4xl mb-4">{highlight.icon}</div>
                    <h4 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                      {highlight.title}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {highlight.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
