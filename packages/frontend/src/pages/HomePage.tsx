import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, MapPin, Heart, Users } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-black overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-500 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Globe className="w-24 h-24 mx-auto mb-8 text-blue-400 animate-float" />

          <h1 className="text-7xl font-display font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
            Atlas of Humanity
          </h1>

          <p className="text-2xl text-gray-300 mb-4 italic">
            "The world's first emotional cartography platform"
          </p>

          <p className="text-xl text-gray-400 mb-12 max-w-3xl mx-auto">
            Explore human experiences across the globe. Share your story.
            Discover authentic voices from every corner of Earth.
          </p>

          <div className="flex gap-4 justify-center mb-16">
            <button
              onClick={() => navigate('/explore')}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold rounded-full transition-all transform hover:scale-105 shadow-lg shadow-blue-500/50"
            >
              Start Exploring
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="px-8 py-4 bg-transparent border-2 border-purple-400 hover:bg-purple-400/20 text-purple-300 text-lg font-semibold rounded-full transition-all transform hover:scale-105"
            >
              Join Atlas
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="glass-dark p-6 rounded-2xl"
            >
              <MapPin className="w-12 h-12 mx-auto mb-4 text-blue-400" />
              <h3 className="text-xl font-semibold mb-2 text-white">Place-Based Stories</h3>
              <p className="text-gray-400">
                Pin your experiences to specific locations and explore stories from around the world
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="glass-dark p-6 rounded-2xl"
            >
              <Heart className="w-12 h-12 mx-auto mb-4 text-purple-400" />
              <h3 className="text-xl font-semibold mb-2 text-white">Authentic Connection</h3>
              <p className="text-gray-400">
                React, comment, and create story chains that bridge cultures and continents
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="glass-dark p-6 rounded-2xl"
            >
              <Users className="w-12 h-12 mx-auto mb-4 text-green-400" />
              <h3 className="text-xl font-semibold mb-2 text-white">Global Community</h3>
              <p className="text-gray-400">
                Join storytellers documenting the emotional landscape of humanity
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Footer stats */}
      <div className="absolute bottom-8 left-0 right-0 text-center text-gray-500 text-sm">
        <p>Built with empathy • Stories from 150+ countries • No ads, ever</p>
      </div>
    </div>
  );
}
