import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY)

export const geminiModel = genAI.getGenerativeModel({ model: 'gemini-pro' })

export interface TestCase {
  id: string
  module_name: string
  title: string
  description: string
  steps: string[]
  expected_result: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  test_type: 'functional' | 'performance' | 'security' | 'ui_ux' | 'api' | 'accessibility' | 'seo'
}

export interface WebsiteAnalysis {
  pages: string[]
  forms: string[]
  apis: string[]
  technologies: string[]
  riskAreas: string[]
}

export class GeminiTestGenerator {
  async analyzeWebsite(url: string): Promise<WebsiteAnalysis> {
    const prompt = `
    Analyze the website at ${url} and provide a comprehensive analysis for testing purposes.
    
    Please provide the analysis in the following JSON format:
    {
      "pages": ["list of main pages/routes to test"],
      "forms": ["list of forms found on the site"],
      "apis": ["list of potential API endpoints"],
      "technologies": ["detected technologies/frameworks"],
      "riskAreas": ["high-risk areas that need thorough testing"]
    }
    
    Focus on identifying testable components and potential failure points.
    `

    try {
      const result = await geminiModel.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
      
      // Fallback if JSON parsing fails
      return {
        pages: ['/', '/login', '/dashboard', '/profile'],
        forms: ['Login Form', 'Registration Form', 'Contact Form'],
        apis: ['/api/auth', '/api/users', '/api/data'],
        technologies: ['React', 'JavaScript', 'REST API'],
        riskAreas: ['Authentication', 'Data Validation', 'Security Headers']
      }
    } catch (error) {
      console.error('Error analyzing website:', error)
      throw new Error('Failed to analyze website')
    }
  }

  async generateTestCases(
    url: string, 
    testTypes: string[], 
    numberOfTests: number,
    websiteAnalysis?: WebsiteAnalysis
  ): Promise<TestCase[]> {
    const analysisContext = websiteAnalysis ? 
      `Based on the website analysis: ${JSON.stringify(websiteAnalysis)}` : 
      `For the website: ${url}`

    const prompt = `
    Generate ${numberOfTests} comprehensive test cases for website testing.
    ${analysisContext}
    
    Test types to focus on: ${testTypes.join(', ')}
    
    For each test case, provide:
    1. Unique test ID
    2. Module name (e.g., Authentication, Navigation, Forms, etc.)
    3. Clear test title
    4. Detailed description
    5. Step-by-step execution steps
    6. Expected result
    7. Priority level (low, medium, high, critical)
    8. Test type category
    
    Please format the response as a JSON array of test cases:
    [
      {
        "id": "TC001",
        "module_name": "Authentication",
        "title": "User Login with Valid Credentials",
        "description": "Verify that users can successfully log in with valid credentials",
        "steps": [
          "Navigate to login page",
          "Enter valid email address",
          "Enter valid password",
          "Click login button"
        ],
        "expected_result": "User should be redirected to dashboard and see welcome message",
        "priority": "high",
        "test_type": "functional"
      }
    ]
    
    Ensure test cases cover edge cases, error scenarios, and positive/negative testing.
    `

    try {
      const result = await geminiModel.generateContent(prompt)
      const response = await result.response
      const text = response.text()
      
      // Extract JSON array from the response
      const jsonMatch = text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        const testCases = JSON.parse(jsonMatch[0])
        return testCases.map((tc: any, index: number) => ({
          ...tc,
          id: tc.id || `TC${String(index + 1).padStart(3, '0')}`
        }))
      }
      
      // Fallback test cases if parsing fails
      return this.generateFallbackTestCases(numberOfTests, testTypes)
    } catch (error) {
      console.error('Error generating test cases:', error)
      return this.generateFallbackTestCases(numberOfTests, testTypes)
    }
  }

  private generateFallbackTestCases(numberOfTests: number, testTypes: string[]): TestCase[] {
    const fallbackCases: TestCase[] = [
      {
        id: 'TC001',
        module_name: 'Authentication',
        title: 'User Login with Valid Credentials',
        description: 'Verify that users can successfully log in with valid credentials',
        steps: ['Navigate to login page', 'Enter valid credentials', 'Click login button'],
        expected_result: 'User should be redirected to dashboard',
        priority: 'high',
        test_type: 'functional'
      },
      {
        id: 'TC002',
        module_name: 'Navigation',
        title: 'Main Menu Navigation',
        description: 'Verify that all main menu items are clickable and functional',
        steps: ['Load homepage', 'Click each menu item', 'Verify page loads correctly'],
        expected_result: 'All menu items should navigate to correct pages',
        priority: 'medium',
        test_type: 'functional'
      },
      {
        id: 'TC003',
        module_name: 'Performance',
        title: 'Page Load Time Verification',
        description: 'Verify that pages load within acceptable time limits',
        steps: ['Navigate to each page', 'Measure load time', 'Compare with benchmarks'],
        expected_result: 'Pages should load within 3 seconds',
        priority: 'medium',
        test_type: 'performance'
      }
    ]

    return fallbackCases.slice(0, numberOfTests)
  }

  async analyzeBug(bugDescription: string, errorLogs?: string): Promise<string> {
    const prompt = `
    Analyze the following bug report and provide detailed insights:
    
    Bug Description: ${bugDescription}
    ${errorLogs ? `Error Logs: ${errorLogs}` : ''}
    
    Please provide:
    1. Root cause analysis
    2. Potential impact assessment
    3. Recommended fix steps
    4. Prevention strategies
    5. Similar issues to watch for
    
    Format your response in a clear, structured manner for QA teams.
    `

    try {
      const result = await geminiModel.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error analyzing bug:', error)
      return 'Unable to analyze bug at this time. Please try again later.'
    }
  }

  async generateSecurityRecommendations(url: string): Promise<string> {
    const prompt = `
    Provide security testing recommendations for the website: ${url}
    
    Include:
    1. OWASP Top 10 security checks to perform
    2. Specific test cases for common vulnerabilities
    3. Security headers to verify
    4. Authentication and authorization tests
    5. Input validation test scenarios
    
    Format as actionable security testing guidelines.
    `

    try {
      const result = await geminiModel.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error generating security recommendations:', error)
      return 'Unable to generate security recommendations at this time.'
    }
  }

  async generateOptimizationTips(websiteData: any): Promise<string> {
    const prompt = `
    Based on the following website data, provide performance and testing optimization recommendations:
    
    Website Data: ${JSON.stringify(websiteData)}
    
    Please provide:
    1. Performance optimization suggestions
    2. Test automation improvements
    3. Risk-based testing strategies
    4. Regression test optimization
    5. CI/CD integration recommendations
    
    Focus on actionable insights that can improve testing efficiency and coverage.
    `

    try {
      const result = await geminiModel.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error('Error generating optimization tips:', error)
      return 'Unable to generate optimization tips at this time.'
    }
  }
}

export const geminiTestGenerator = new GeminiTestGenerator()