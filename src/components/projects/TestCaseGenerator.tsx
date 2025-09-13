import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '../ui/Button'
import { geminiTestGenerator, TestCase } from '../../lib/gemini'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { 
  Wand2, 
  Globe, 
  TestTube, 
  Shield, 
  Zap, 
  Eye, 
  Search,
  Download,
  Play
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface TestCaseGeneratorProps {
  projectId: string
  projectUrl: string
  onTestCasesGenerated: (testCases: TestCase[]) => void
}

export const TestCaseGenerator: React.FC<TestCaseGeneratorProps> = ({
  projectId,
  projectUrl,
  onTestCasesGenerated
}) => {
  const { user } = useAuth()
  const [isGenerating, setIsGenerating] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [numberOfTests, setNumberOfTests] = useState(10)
  const [selectedTestTypes, setSelectedTestTypes] = useState<string[]>(['functional'])
  const [websiteAnalysis, setWebsiteAnalysis] = useState<any>(null)
  const [generatedTestCases, setGeneratedTestCases] = useState<TestCase[]>([])

  const testTypes = [
    { id: 'functional', label: 'Functional', icon: TestTube, color: 'bg-blue-500' },
    { id: 'performance', label: 'Performance', icon: Zap, color: 'bg-green-500' },
    { id: 'security', label: 'Security', icon: Shield, color: 'bg-red-500' },
    { id: 'ui_ux', label: 'UI/UX', icon: Eye, color: 'bg-purple-500' },
    { id: 'api', label: 'API', icon: Globe, color: 'bg-orange-500' },
    { id: 'accessibility', label: 'Accessibility', icon: Search, color: 'bg-indigo-500' },
    { id: 'seo', label: 'SEO', icon: Search, color: 'bg-pink-500' }
  ]

  const handleTestTypeToggle = (typeId: string) => {
    setSelectedTestTypes(prev => 
      prev.includes(typeId) 
        ? prev.filter(t => t !== typeId)
        : [...prev, typeId]
    )
  }

  const analyzeWebsite = async () => {
    setIsAnalyzing(true)
    try {
      const analysis = await geminiTestGenerator.analyzeWebsite(projectUrl)
      setWebsiteAnalysis(analysis)
      toast.success('Website analysis completed!')
    } catch (error) {
      console.error('Error analyzing website:', error)
      toast.error('Failed to analyze website')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const generateTestCases = async () => {
    if (!user || selectedTestTypes.length === 0) {
      toast.error('Please select at least one test type')
      return
    }

    setIsGenerating(true)
    try {
      // Generate test cases using Gemini AI
      const testCases = await geminiTestGenerator.generateTestCases(
        projectUrl,
        selectedTestTypes,
        numberOfTests,
        websiteAnalysis
      )

      // Save test cases to Supabase
      const testCasesToInsert = testCases.map(tc => ({
        project_id: projectId,
        test_id: tc.id,
        module_name: tc.module_name,
        title: tc.title,
        description: tc.description,
        steps: tc.steps,
        expected_result: tc.expected_result,
        priority: tc.priority,
        test_type: tc.test_type,
        status: 'pending' as const
      }))

      const { data, error } = await supabase
        .from('test_cases')
        .insert(testCasesToInsert)
        .select()

      if (error) throw error

      setGeneratedTestCases(testCases)
      onTestCasesGenerated(testCases)
      toast.success(`Generated ${testCases.length} test cases successfully!`)
    } catch (error) {
      console.error('Error generating test cases:', error)
      toast.error('Failed to generate test cases')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Test Case Generator</h2>
          <p className="text-gray-600 dark:text-gray-400">Generate comprehensive test cases using AI</p>
        </div>
        <Button
          onClick={analyzeWebsite}
          loading={isAnalyzing}
          variant="outline"
        >
          <Search className="w-4 h-4 mr-2" />
          Analyze Website
        </Button>
      </div>

      {/* Website Analysis Results */}
      {websiteAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4"
        >
          <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Website Analysis</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">Pages Found:</p>
              <p className="text-blue-700 dark:text-blue-300">{websiteAnalysis.pages?.length || 0} pages</p>
            </div>
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">Forms Detected:</p>
              <p className="text-blue-700 dark:text-blue-300">{websiteAnalysis.forms?.length || 0} forms</p>
            </div>
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">Risk Areas:</p>
              <p className="text-blue-700 dark:text-blue-300">{websiteAnalysis.riskAreas?.length || 0} identified</p>
            </div>
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-200">Technologies:</p>
              <p className="text-blue-700 dark:text-blue-300">{websiteAnalysis.technologies?.join(', ') || 'N/A'}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Configuration */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Test Configuration</h3>
        
        {/* Number of Tests */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Number of Test Cases
          </label>
          <input
            type="number"
            min="1"
            max="50"
            value={numberOfTests}
            onChange={(e) => setNumberOfTests(parseInt(e.target.value) || 10)}
            className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Test Types */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Test Types
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {testTypes.map((type) => {
              const Icon = type.icon
              const isSelected = selectedTestTypes.includes(type.id)
              
              return (
                <motion.button
                  key={type.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleTestTypeToggle(type.id)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className={`w-8 h-8 ${type.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-xs font-medium text-gray-900 dark:text-white">{type.label}</p>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Generate Button */}
        <Button
          onClick={generateTestCases}
          loading={isGenerating}
          disabled={selectedTestTypes.length === 0}
          className="w-full"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          Generate Test Cases with AI
        </Button>
      </div>

      {/* Generated Test Cases Preview */}
      {generatedTestCases.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Generated Test Cases ({generatedTestCases.length})
            </h3>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button size="sm">
                <Play className="w-4 h-4 mr-2" />
                Run Tests
              </Button>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {generatedTestCases.slice(0, 5).map((testCase, index) => (
              <div
                key={testCase.id}
                className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{testCase.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{testCase.module_name}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    testCase.priority === 'critical' ? 'bg-red-100 text-red-800' :
                    testCase.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                    testCase.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {testCase.priority}
                  </span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{testCase.description}</p>
                <p className="text-xs text-gray-500">Steps: {testCase.steps.length}</p>
              </div>
            ))}
            
            {generatedTestCases.length > 5 && (
              <div className="text-center py-2">
                <p className="text-sm text-gray-500">
                  And {generatedTestCases.length - 5} more test cases...
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}