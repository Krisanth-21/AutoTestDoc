import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts'
import { 
  TestTube,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  AlertTriangle,
  Target,
  Zap,
  Activity,
  Users
} from 'lucide-react'
import { db } from '../../lib/database'

interface StatsCardProps {
  title: string
  value: string | number
  change: string
  icon: React.ComponentType<{ className?: string }>
  color: string
  trend?: 'up' | 'down' | 'neutral'
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, change, icon: Icon, color, trend = 'neutral' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -4, scale: 1.02 }}
    className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 cursor-pointer"
  >
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        <div className="flex items-center mt-2">
          {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500 mr-1" />}
          {trend === 'down' && <TrendingUp className="w-4 h-4 text-red-500 mr-1 rotate-180" />}
          <p className={`text-sm ${
            trend === 'up' ? 'text-green-600' : 
            trend === 'down' ? 'text-red-600' : 'text-gray-500'
          }`}>{change}</p>
        </div>
      </div>
      <div className={`${color} p-3 rounded-lg shadow-sm`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </motion.div>
)

export const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState({
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    pendingTests: 0,
    totalProjects: 0,
    activeRuns: 0
  })

  const [chartData, setChartData] = useState({
    testResults: [] as any[],
    testTrends: [] as any[],
    testTypes: [] as any[]
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = () => {
    try {
      loadDashboardDataFromDB()
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    }
  }

  const loadDashboardDataFromDB = async () => {
    try {
      const dashboardStats = await db.getDashboardStats()
      
      setStats({
        totalTests: dashboardStats.totalTests,
        passedTests: dashboardStats.passedTests,
        failedTests: dashboardStats.failedTests,
        pendingTests: dashboardStats.pendingTests,
        totalProjects: dashboardStats.totalProjects,
        activeRuns: dashboardStats.recentActivity.filter(activity => activity.status === 'running').length
      })

      // Prepare chart data
      const testResultsData = [
        { name: 'Passed', value: dashboardStats.passedTests, color: '#10B981' },
        { name: 'Failed', value: dashboardStats.failedTests, color: '#EF4444' },
        { name: 'Pending', value: dashboardStats.pendingTests, color: '#F59E0B' },
      ]

      // Generate trend data for the last 7 days (mock data for now)
      const last7Days = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        
        // Simulate data for demo
        const tests = Math.floor(Math.random() * 20) + 5
        const passedCount = Math.floor(tests * 0.7)
        const failedCount = tests - passedCount
        
        last7Days.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          tests: tests,
          passed: passedCount,
          failed: failedCount
        })
      }

      setChartData({
        testResults: testResultsData,
        testTrends: last7Days,
        testTypes: [
          { name: 'Functional', value: Math.floor(dashboardStats.totalTests * 0.4) },
          { name: 'Security', value: Math.floor(dashboardStats.totalTests * 0.3) },
          { name: 'Performance', value: Math.floor(dashboardStats.totalTests * 0.2) },
          { name: 'UI/UX', value: Math.floor(dashboardStats.totalTests * 0.1) }
        ]
      })
    } catch (error) {
      console.error('Error loading dashboard data from database:', error)
      // Fallback to mock data
      loadDashboardDataFallback()
    }
  }

  const loadDashboardDataFallback = () => {
    setStats({
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      pendingTests: 0,
      totalProjects: 0,
      activeRuns: 0
    })

    setChartData({
      testResults: [],
      testTrends: [],
      testTypes: []
    })
  }

  const passRate = stats.totalTests > 0 
    ? ((stats.passedTests / stats.totalTests) * 100).toFixed(1)
    : 0

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Monitor your testing activities and performance</p>
        </div>
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Zap className="w-4 h-4 inline mr-2" />
            Run New Test
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            <Activity className="w-4 h-4 inline mr-2" />
            View Reports
          </motion.button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Tests"
          value={stats.totalTests}
          change="+12% from last week"
          icon={TestTube}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          trend="up"
        />
        <StatsCard
          title="Passed Tests"
          value={stats.passedTests}
          change={`${passRate}% pass rate`}
          icon={CheckCircle}
          color="bg-gradient-to-br from-green-500 to-green-600"
          trend="up"
        />
        <StatsCard
          title="Failed Tests"
          value={stats.failedTests}
          change="-5% from last week"
          icon={XCircle}
          color="bg-gradient-to-br from-red-500 to-red-600"
          trend="down"
        />
        <StatsCard
          title="Active Projects"
          value={stats.totalProjects}
          change="+2 new projects"
          icon={Target}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          trend="up"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Test Results Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Test Results Distribution</h3>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Live Data</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.testResults}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.testResults.map((entry: any, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Test Trends Line Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Test Trends (Last 7 Days)</h3>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData.testTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="tests" 
                stackId="1" 
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.3}
                name="Total Tests"
              />
              <Area 
                type="monotone" 
                dataKey="passed" 
                stackId="2" 
                stroke="#10B981" 
                fill="#10B981" 
                fillOpacity={0.5}
                name="Passed"
              />
              <Area 
                type="monotone" 
                dataKey="failed" 
                stackId="2" 
                stroke="#EF4444" 
                fill="#EF4444" 
                fillOpacity={0.5}
                name="Failed"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">View All</button>
          </div>
          <div className="space-y-4">
            {[
              { action: 'Test run completed', project: 'E-commerce Website', time: '2 minutes ago', status: 'success', user: 'John Doe' },
              { action: 'New test case created', project: 'Mobile App', time: '15 minutes ago', status: 'info', user: 'Jane Smith' },
              { action: 'Test failed', project: 'API Testing', time: '1 hour ago', status: 'error', user: 'Mike Johnson' },
              { action: 'AI analysis completed', project: 'Security Audit', time: '2 hours ago', status: 'success', user: 'Sarah Wilson' },
              { action: 'Project created', project: 'New Dashboard', time: '3 hours ago', status: 'info', user: 'Tom Brown' },
            ].map((activity, index) => (
              <motion.div 
                key={index} 
                className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg px-2 transition-colors"
                whileHover={{ x: 4 }}
              >
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    activity.status === 'success' ? 'bg-green-500' :
                    activity.status === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                    <p className="text-sm text-gray-500">{activity.project} • by {activity.user}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">{activity.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { icon: TestTube, label: 'Create Test Case', color: 'bg-blue-500' },
              { icon: Zap, label: 'Run Test Suite', color: 'bg-green-500' },
              { icon: Target, label: 'New Project', color: 'bg-purple-500' },
              { icon: Users, label: 'Invite Team', color: 'bg-orange-500' },
            ].map((action, index) => {
              const Icon = action.icon
              return (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 transition-all"
                >
                  <div className={`${action.color} p-2 rounded-lg mr-3`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{action.label}</span>
                </motion.button>
              )
            })}
          </div>
        </motion.div>
      </div>
    </div>
  )
}