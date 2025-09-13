import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { LoginPage } from './components/auth/LoginPage'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { DashboardOverview } from './components/dashboard/DashboardOverview'
import { ProjectsPanel } from './components/projects/ProjectsPanel'
import { AIAssistant } from './components/ai/AIAssistant'
import { TestExecutor } from './components/testing/TestExecutor'
import { db } from './lib/database'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TestTube, 
  Play, 
  FileText, 
  BarChart3, 
  Users, 
  Settings,
  Activity,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react'

const AppContent: React.FC = () => {
  const { user, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [darkMode, setDarkMode] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true'
    setDarkMode(isDark)
    if (isDark) {
      document.documentElement.classList.add('dark')
    }
  }, [])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('darkMode', 'true')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('darkMode', 'false')
    }
  }, [darkMode])

  const renderPlaceholderPanel = (title: string, description: string, icon: React.ComponentType<{ className?: string }>) => {
    const Icon = icon
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 max-w-4xl mx-auto"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{title}</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-8">{description}</p>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <Activity className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Real-time Updates</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Live data synchronization</p>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Smart Analytics</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">AI-powered insights</p>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <Clock className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Automated Testing</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Scheduled test execution</p>
              </div>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                <Clock className="w-4 h-4 mr-2" />
                Coming Soon - Full functionality will be available after database integration
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />
      case 'projects':
        return <ProjectsPanel />
      case 'ai-assistant':
        return <AIAssistant />
      case 'test-cases':
        return renderPlaceholderPanel(
          'Test Cases',
          'Manage and organize your test cases with intelligent categorization',
          TestTube
        )
      case 'test-runs':
        return (
          <div className="p-6 max-w-6xl mx-auto">
            <TestRunsPanel />
          </div>
        )
      case 'reports':
        return renderPlaceholderPanel(
          'Reports',
          'Generate comprehensive testing reports and export data',
          FileText
        )
      case 'analytics':
        return renderPlaceholderPanel(
          'Analytics',
          'Deep insights into your testing performance and trends',
          BarChart3
        )
      case 'team':
        return renderPlaceholderPanel(
          'Team Management',
          'Collaborate with your team and manage user permissions',
          Users
        )
      case 'settings':
        return renderPlaceholderPanel(
          'Settings',
          'Configure your testing environment and preferences',
          Settings
        )
      default:
        return <DashboardOverview />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <LoginPage />
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="bg-gray-50 dark:bg-gray-900 min-h-screen flex flex-col">
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <div className="flex flex-1 overflow-hidden">
          <div className={`transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-64'} hidden lg:block`}>
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
          <main className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                {renderActivePanel()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  )
}

const TestRunsPanel: React.FC = () => {
  const [projects, setProjects] = React.useState<any[]>([])
  const [selectedProject, setSelectedProject] = React.useState<string>('')
  const [testCases, setTestCases] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    loadProjects()
  }, [])

  React.useEffect(() => {
    if (selectedProject) {
      loadTestCases(selectedProject)
    }
  }, [selectedProject])

  const loadProjects = async () => {
    try {
      const projectsData = await db.getProjects()
      setProjects(projectsData)
      if (projectsData.length > 0) {
        setSelectedProject(projectsData[0].id)
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadTestCases = async (projectId: string) => {
    try {
      const testCasesData = await db.getTestCases(projectId)
      setTestCases(testCasesData)
    } catch (error) {
      console.error('Error loading test cases:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading test runs...</p>
        </div>
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <TestTube className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Projects Found</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">Create a project first to run tests</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Test Runs</h1>
          <p className="text-gray-600 dark:text-gray-400">Execute and monitor your test cases</p>
        </div>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {projects.map(project => (
            <option key={project.id} value={project.id}>{project.name}</option>
          ))}
        </select>
      </div>

      {testCases.length === 0 ? (
        <div className="text-center py-12">
          <TestTube className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Test Cases Found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Generate test cases for this project first</p>
        </div>
      ) : (
        <TestExecutor
          projectId={selectedProject}
          testCases={testCases}
          onTestComplete={(testId, result) => {
            console.log('Test completed:', testId, result)
          }}
        />
      )}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
          success: {
            style: {
              background: '#10B981',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#10B981',
            },
          },
          error: {
            style: {
              background: '#EF4444',
            },
            iconTheme: {
              primary: '#fff',
              secondary: '#EF4444',
            },
          },
          loading: {
            style: {
              background: '#3B82F6',
            },
          },
        }}
      />
    </AuthProvider>
  )
}

export default App