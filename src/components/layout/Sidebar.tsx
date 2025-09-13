import React from 'react'
import { motion } from 'framer-motion'
import { 
  LayoutDashboard,
  TestTube,
  FileText,
  Settings,
  BarChart3,
  Globe,
  Users,
  Bot,
  Zap,
  Activity
} from 'lucide-react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'projects', label: 'Projects', icon: Globe, badge: '3' },
    { id: 'test-cases', label: 'Test Cases', icon: TestTube, badge: null },
    { id: 'test-runs', label: 'Test Runs', icon: Zap, badge: '2' },
    { id: 'reports', label: 'Reports', icon: FileText, badge: null },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null },
    { id: 'ai-assistant', label: 'AI Assistant', icon: Bot, badge: 'NEW' },
    { id: 'team', label: 'Team', icon: Users, badge: null },
    { id: 'settings', label: 'Settings', icon: Settings, badge: null },
  ]

  return (
    <div className="w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-full overflow-y-auto">
      <div className="p-4">
        <nav className="space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Icon className={`w-5 h-5 mr-3 transition-colors ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 group-hover:text-gray-500'
                  }`} />
                  <span>{item.label}</span>
                </div>
                
                {item.badge && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`px-2 py-1 text-xs rounded-full font-medium ${
                      item.badge === 'NEW'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {item.badge}
                  </motion.span>
                )}
              </motion.button>
            )
          })}
        </nav>

        {/* Quick Stats */}
        <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Quick Stats</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Active Tests</span>
              <span className="font-medium text-gray-900 dark:text-white">24</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Pass Rate</span>
              <span className="font-medium text-green-600">87%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">This Week</span>
              <div className="flex items-center">
                <Activity className="w-3 h-3 text-blue-500 mr-1" />
                <span className="font-medium text-blue-600">+12%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-center mb-2">
            <Bot className="w-5 h-5 text-blue-600 mr-2" />
            <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100">Need Help?</h4>
          </div>
          <p className="text-xs text-blue-700 dark:text-blue-300 mb-3">
            Try our AI Assistant for instant help with testing strategies.
          </p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('ai-assistant')}
            className="w-full bg-blue-600 text-white text-xs py-2 px-3 rounded-md hover:bg-blue-700 transition-colors"
          >
            Ask AI Assistant
          </motion.button>
        </div>
      </div>
    </div>
  )
}