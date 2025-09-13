import React from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../../contexts/AuthContext'
import { Button } from '../ui/Button'
import { Zap, TestTube, BarChart3, Shield, Chrome } from 'lucide-react'

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, loading } = useAuth()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
        >
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            >
              <Zap className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Zynko</h1>
            <p className="text-gray-600">AI-Powered Testing Automation Platform</p>
          </div>

          {/* Features Preview */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <div className="grid grid-cols-2 gap-4 mb-6">
              <motion.div 
                className="text-center p-3 rounded-lg bg-blue-50 hover:bg-blue-100 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <TestTube className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-blue-800">AI Test Generation</p>
              </motion.div>
              <motion.div 
                className="text-center p-3 rounded-lg bg-green-50 hover:bg-green-100 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <BarChart3 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-green-800">Real-time Dashboard</p>
              </motion.div>
              <motion.div 
                className="text-center p-3 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <Shield className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-red-800">Security Testing</p>
              </motion.div>
              <motion.div 
                className="text-center p-3 rounded-lg bg-purple-50 hover:bg-purple-100 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <Zap className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-purple-800">Auto Reports</p>
              </motion.div>
            </div>
          </motion.div>

          {/* Google Sign In Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button
              onClick={signInWithGoogle}
              loading={loading}
              className="w-full mb-4 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 shadow-sm"
              size="lg"
            >
              <Chrome className="w-5 h-5 mr-3 text-blue-500" />
              Continue with Google
            </Button>
            
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-2">
                By signing in, you agree to our Terms of Service and Privacy Policy
              </p>
              <div className="flex items-center justify-center space-x-2 text-xs text-gray-400">
                <span>🔒 Secure Authentication</span>
                <span>•</span>
                <span>✨ No Setup Required</span>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Demo Notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-6 text-center"
        >
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-700">
              <span className="font-medium">Demo Mode:</span> All data is stored locally for demonstration purposes
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}