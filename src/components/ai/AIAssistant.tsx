import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Bot, Send, Lightbulb, TestTube, Bug, Shield } from 'lucide-react'
import { Button } from '../ui/Button'
import { geminiTestGenerator } from '../../lib/gemini'

interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'assistant',
      content: "Hi! I'm your AI testing assistant. I can help you with test case generation, bug analysis, security insights, and more. How can I assist you today?",
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const quickActions = [
    { icon: TestTube, label: 'Generate Test Cases', action: 'generate-tests' },
    { icon: Bug, label: 'Analyze Bug', action: 'analyze-bug' },
    { icon: Shield, label: 'Security Review', action: 'security-review' },
    { icon: Lightbulb, label: 'Optimization Tips', action: 'optimization-tips' },
  ]

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)

    try {
      let aiResponseContent = ''
      
      if (inputMessage.toLowerCase().includes('generate') && inputMessage.toLowerCase().includes('test')) {
        aiResponseContent = await geminiTestGenerator.generateOptimizationTips({ query: inputMessage })
      } else if (inputMessage.toLowerCase().includes('bug') || inputMessage.toLowerCase().includes('error')) {
        aiResponseContent = await geminiTestGenerator.analyzeBug(inputMessage)
      } else if (inputMessage.toLowerCase().includes('security')) {
        aiResponseContent = await geminiTestGenerator.generateSecurityRecommendations('example.com')
      } else {
        aiResponseContent = await generateContextualResponse(inputMessage)
      }
      
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: aiResponseContent,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiResponse])
    } catch (error) {
      console.error('Error getting AI response:', error)
      const errorResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again or rephrase your question.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorResponse])
    } finally {
      setIsTyping(false)
    }
  }

  const generateContextualResponse = async (input: string): Promise<string> => {
    // Use Gemini for contextual responses
    try {
      const response = await geminiTestGenerator.generateOptimizationTips({ 
        query: input,
        context: 'testing_assistant' 
      })
      return response
    } catch (error) {
      return generateFallbackResponse(input)
    }
  }

  const generateFallbackResponse = (input: string): string => {
    const responses = {
      'generate-tests': `I can help you generate comprehensive test cases! Here's what I'll create for you:

**Functional Tests:**
- User authentication flow
- Form validation tests
- Navigation and routing
- Data CRUD operations

**UI/UX Tests:**
- Responsive design checks
- Cross-browser compatibility
- Accessibility compliance
- Visual regression tests

**Performance Tests:**
- Page load times
- API response times
- Memory usage analysis
- Bundle size optimization

**Security Tests:**
- SQL injection prevention
- XSS vulnerability checks
- Authentication security
- Data encryption validation

Would you like me to generate specific test cases for any of these categories?`,

      'analyze-bug': `I'll analyze your bug reports and provide insights:

**Bug Analysis Features:**
- Root cause identification
- Impact assessment
- Fix recommendations
- Similar issue detection

**AI-Powered Insights:**
- Code pattern analysis
- Historical bug data
- Risk assessment
- Prevention strategies

Please share the bug details, error messages, or test failures you'd like me to analyze.`,

      'security-review': `Let me help you with security testing:

**OWASP Top 10 Checks:**
- Injection vulnerabilities
- Authentication weaknesses
- Sensitive data exposure
- XML external entities
- Broken access control

**Security Test Cases:**
- Input validation tests
- Session management
- CSRF protection
- HTTPS enforcement
- Password policy validation

**Automated Security Scans:**
- Dependency vulnerability checks
- SSL/TLS configuration
- HTTP header analysis
- Cookie security review

Which security aspect would you like to focus on?`,

      default: `I understand you're looking for testing assistance. I can help you with:

1. **AI Test Generation** - Automatically create comprehensive test suites
2. **Bug Analysis** - Analyze failures and suggest fixes
3. **Security Audits** - Perform OWASP-based security testing
4. **Performance Optimization** - Identify bottlenecks and improvements
5. **Risk Assessment** - Prioritize testing efforts based on risk

What specific testing challenge can I help you solve?`
    }

    // Simple keyword matching for demo
    if (input.toLowerCase().includes('test')) return responses['generate-tests']
    if (input.toLowerCase().includes('bug') || input.toLowerCase().includes('error')) return responses['analyze-bug']
    if (input.toLowerCase().includes('security') || input.toLowerCase().includes('vulnerability')) return responses['security-review']
    
    return responses.default
  }

  const handleQuickAction = (action: string) => {
    const actionMessages = {
      'generate-tests': 'Generate comprehensive test cases for my project',
      'analyze-bug': 'Help me analyze a bug in my application',
      'security-review': 'Perform a security review of my application',
      'optimization-tips': 'Give me performance optimization recommendations'
    }
    
    setInputMessage(actionMessages[action as keyof typeof actionMessages] || '')
  }

  return (
    <div className="p-6 h-full flex flex-col max-h-screen">
      {/* Header */}
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mr-4">
          <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Assistant</h1>
          <p className="text-gray-600 dark:text-gray-400">Your intelligent testing companion</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {quickActions.map((action, index) => {
          const Icon = action.icon
          return (
            <motion.button
              key={action.action}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleQuickAction(action.action)}
              className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors text-left"
            >
              <Icon className="w-6 h-6 text-blue-600 mb-2" />
              <p className="text-sm font-medium text-gray-900 dark:text-white">{action.label}</p>
            </motion.button>
          )
        })}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-lg ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
              }`}>
                <pre className="whitespace-pre-wrap text-sm font-sans">{message.content}</pre>
                <p className="text-xs mt-1 opacity-70">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask me about testing strategies, bug analysis, or security reviews..."
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isTyping}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}