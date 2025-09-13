import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '../ui/Button'
import { db, TestCase as DBTestCase } from '../../lib/database'
import { 
  Play, 
  Pause, 
  Square, 
  CheckCircle, 
  XCircle, 
  Clock,
  AlertTriangle,
  BarChart3
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface TestExecutorProps {
  projectId: string
  testCases: DBTestCase[]
  onTestComplete: (testId: string, result: any) => void
}

export const TestExecutor: React.FC<TestExecutorProps> = ({
  projectId,
  testCases,
  onTestComplete
}) => {
  const [isRunning, setIsRunning] = useState(false)
  const [currentTestIndex, setCurrentTestIndex] = useState(0)
  const [executionResults, setExecutionResults] = useState<Record<string, any>>({})
  const [executionStats, setExecutionStats] = useState({
    total: testCases.length,
    passed: 0,
    failed: 0,
    skipped: 0,
    running: 0
  })

  const executeTest = async (testCase: DBTestCase): Promise<any> => {
    // Simulate test execution with AI analysis
    const startTime = Date.now()
    
    try {
      // Update test case status to running
      await db.updateTestCase(testCase.id, { status: 'running' })

      // Simulate different test execution scenarios
      const executionTime = Math.random() * 3000 + 1000 // 1-4 seconds
      await new Promise(resolve => setTimeout(resolve, executionTime))

      // Simulate test results (in real implementation, this would be actual test execution)
      const success = Math.random() > 0.3 // 70% success rate for demo
      const actualExecutionTime = Date.now() - startTime

      const result = {
        status: success ? 'passed' : 'failed',
        execution_time: actualExecutionTime,
        actual_result: success 
          ? testCase.expected_result 
          : `Test failed: ${generateFailureReason()}`,
        timestamp: new Date().toISOString()
      }

      // Update test case with results
      await db.updateTestCase(testCase.id, {
        status: result.status as any,
        execution_time: result.execution_time,
        actual_result: result.actual_result
      })

      return result
    } catch (error) {
      console.error('Test execution error:', error)
      return {
        status: 'failed',
        execution_time: Date.now() - startTime,
        actual_result: 'Test execution failed due to system error',
        timestamp: new Date().toISOString()
      }
    }
  }

  const generateFailureReason = (): string => {
    const reasons = [
      'Element not found on page',
      'Timeout waiting for page load',
      'Assertion failed: expected value not found',
      'Network request failed',
      'Invalid input validation',
      'Authentication error'
    ]
    return reasons[Math.floor(Math.random() * reasons.length)]
  }

  const runAllTests = async () => {
    setIsRunning(true)
    setExecutionResults({})
    setCurrentTestIndex(0)

    // Create a test run record
    const testRun = await db.createTestRun({
      project_id: projectId,
      name: `Test Run - ${new Date().toLocaleString()}`
    })

    const results: Record<string, any> = {}
    let passed = 0, failed = 0, skipped = 0

    for (let i = 0; i < testCases.length; i++) {
      setCurrentTestIndex(i)
      const testCase = testCases[i]
      
      try {
        const result = await executeTest(testCase)
        results[testCase.id] = result
        
        // Create test result record
        await db.createTestResult({
          test_run_id: testRun.id,
          test_case_id: testCase.id,
          status: result.status,
          execution_time: result.execution_time,
          actual_result: result.actual_result,
          error_message: result.status === 'failed' ? result.actual_result : undefined
        })
        
        if (result.status === 'passed') passed++
        else if (result.status === 'failed') failed++
        else skipped++

        setExecutionStats({
          total: testCases.length,
          passed,
          failed,
          skipped,
          running: testCases.length - i - 1
        })

        onTestComplete(testCase.id, result)
      } catch (error) {
        console.error(`Error executing test ${testCase.id}:`, error)
        failed++
      }
    }

    // Update test run with final results
    await db.updateTestRun(testRun.id, {
      status: 'completed',
      total_tests: testCases.length,
      passed_tests: passed,
      failed_tests: failed,
      skipped_tests: skipped,
      execution_time: Date.now() - Date.parse(testRun.started_at || ''),
      completed_at: new Date().toISOString()
    })

    setExecutionResults(results)
    setIsRunning(false)
    setCurrentTestIndex(testCases.length)

    // Show completion notification
    toast.success(`Test execution completed! ${passed} passed, ${failed} failed`)
  }

  const stopExecution = () => {
    setIsRunning(false)
    toast.info('Test execution stopped')
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />
      case 'running':
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />
      case 'skipped':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-400" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Execution Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Test Execution</h2>
          <p className="text-gray-600 dark:text-gray-400">
            {isRunning ? `Running test ${currentTestIndex + 1} of ${testCases.length}` : 'Ready to execute tests'}
          </p>
        </div>
        <div className="flex space-x-2">
          {!isRunning ? (
            <Button onClick={runAllTests} disabled={testCases.length === 0}>
              <Play className="w-4 h-4 mr-2" />
              Run All Tests
            </Button>
          ) : (
            <Button onClick={stopExecution} variant="danger">
              <Square className="w-4 h-4 mr-2" />
              Stop Execution
            </Button>
          )}
        </div>
      </div>

      {/* Execution Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <BarChart3 className="w-5 h-5 text-blue-500 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{executionStats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Passed</p>
              <p className="text-lg font-bold text-green-600">{executionStats.passed}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-500 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Failed</p>
              <p className="text-lg font-bold text-red-600">{executionStats.failed}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-yellow-500 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Skipped</p>
              <p className="text-lg font-bold text-yellow-600">{executionStats.skipped}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Clock className="w-5 h-5 text-blue-500 mr-2" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Running</p>
              <p className="text-lg font-bold text-blue-600">{executionStats.running}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {isRunning && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
            <span className="text-sm text-gray-500">{Math.round((currentTestIndex / testCases.length) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <motion.div
              className="bg-blue-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentTestIndex / testCases.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Test Cases List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Test Cases</h3>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
          {testCases.map((testCase, index) => {
            const result = executionResults[testCase.id]
            const isCurrentTest = isRunning && index === currentTestIndex
            
            return (
              <motion.div
                key={testCase.id}
                className={`p-4 ${isCurrentTest ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                animate={isCurrentTest ? { backgroundColor: ['#f0f9ff', '#dbeafe', '#f0f9ff'] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center">
                      {getStatusIcon(result?.status || testCase.status)}
                      <div className="ml-3">
                        <h4 className="font-medium text-gray-900 dark:text-white">{testCase.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{testCase.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    {result?.execution_time && (
                      <p className="text-sm text-gray-500">{result.execution_time}ms</p>
                    )}
                    {result?.status && (
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        result.status === 'passed' ? 'bg-green-100 text-green-800' :
                        result.status === 'failed' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {result.status}
                      </span>
                    )}
                  </div>
                </div>
                
                {result?.actual_result && result.status === 'failed' && (
                  <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded text-sm text-red-700 dark:text-red-300">
                    <strong>Failure:</strong> {result.actual_result}
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}