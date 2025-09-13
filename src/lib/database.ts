import { supabase } from './supabase'
import { toast } from 'react-hot-toast'

export interface Project {
  id: string
  user_id: string
  name: string
  url: string
  description: string
  status: 'active' | 'completed' | 'archived'
  test_count: number
  last_run: string | null
  created_at: string
  updated_at: string
}

export interface TestCase {
  id: string
  project_id: string
  test_id: string
  module_name: string
  title: string
  description: string
  steps: string[]
  expected_result: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  test_type: 'functional' | 'performance' | 'security' | 'ui_ux' | 'api' | 'accessibility' | 'seo'
  status: 'pending' | 'running' | 'passed' | 'failed' | 'skipped'
  execution_time: number | null
  actual_result: string | null
  created_at: string
  updated_at: string
}

export interface TestRun {
  id: string
  project_id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled'
  total_tests: number
  passed_tests: number
  failed_tests: number
  skipped_tests: number
  execution_time: number
  started_at: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export interface TestResult {
  id: string
  test_run_id: string
  test_case_id: string
  status: 'passed' | 'failed' | 'skipped'
  execution_time: number | null
  actual_result: string | null
  error_message: string | null
  screenshot_url: string | null
  created_at: string
}

export class DatabaseService {
  // Projects
  async createProject(projectData: {
    name: string
    url: string
    description: string
  }): Promise<Project> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: projectData.name,
        url: projectData.url,
        description: projectData.description,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating project:', error)
      throw new Error('Failed to create project')
    }

    return data
  }

  async getProjects(): Promise<Project[]> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching projects:', error)
      throw new Error('Failed to fetch projects')
    }

    return data || []
  }

  async updateProject(projectId: string, updates: Partial<Project>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', projectId)
      .select()
      .single()

    if (error) {
      console.error('Error updating project:', error)
      throw new Error('Failed to update project')
    }

    return data
  }

  async deleteProject(projectId: string): Promise<void> {
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)

    if (error) {
      console.error('Error deleting project:', error)
      throw new Error('Failed to delete project')
    }
  }

  // Test Cases
  async createTestCases(testCases: Array<{
    project_id: string
    test_id: string
    module_name: string
    title: string
    description: string
    steps: string[]
    expected_result: string
    priority: 'low' | 'medium' | 'high' | 'critical'
    test_type: 'functional' | 'performance' | 'security' | 'ui_ux' | 'api' | 'accessibility' | 'seo'
  }>): Promise<TestCase[]> {
    const { data, error } = await supabase
      .from('test_cases')
      .insert(testCases)
      .select()

    if (error) {
      console.error('Error creating test cases:', error)
      throw new Error('Failed to create test cases')
    }

    return data || []
  }

  async getTestCases(projectId: string): Promise<TestCase[]> {
    const { data, error } = await supabase
      .from('test_cases')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching test cases:', error)
      throw new Error('Failed to fetch test cases')
    }

    return data || []
  }

  async updateTestCase(testCaseId: string, updates: Partial<TestCase>): Promise<TestCase> {
    const { data, error } = await supabase
      .from('test_cases')
      .update(updates)
      .eq('id', testCaseId)
      .select()
      .single()

    if (error) {
      console.error('Error updating test case:', error)
      throw new Error('Failed to update test case')
    }

    return data
  }

  async deleteTestCase(testCaseId: string): Promise<void> {
    const { error } = await supabase
      .from('test_cases')
      .delete()
      .eq('id', testCaseId)

    if (error) {
      console.error('Error deleting test case:', error)
      throw new Error('Failed to delete test case')
    }
  }

  // Test Runs
  async createTestRun(testRunData: {
    project_id: string
    name: string
  }): Promise<TestRun> {
    const { data, error } = await supabase
      .from('test_runs')
      .insert({
        project_id: testRunData.project_id,
        name: testRunData.name,
        status: 'pending',
        started_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating test run:', error)
      throw new Error('Failed to create test run')
    }

    return data
  }

  async updateTestRun(testRunId: string, updates: Partial<TestRun>): Promise<TestRun> {
    const { data, error } = await supabase
      .from('test_runs')
      .update(updates)
      .eq('id', testRunId)
      .select()
      .single()

    if (error) {
      console.error('Error updating test run:', error)
      throw new Error('Failed to update test run')
    }

    return data
  }

  async getTestRuns(projectId: string): Promise<TestRun[]> {
    const { data, error } = await supabase
      .from('test_runs')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching test runs:', error)
      throw new Error('Failed to fetch test runs')
    }

    return data || []
  }

  // Test Results
  async createTestResult(testResultData: {
    test_run_id: string
    test_case_id: string
    status: 'passed' | 'failed' | 'skipped'
    execution_time?: number
    actual_result?: string
    error_message?: string
  }): Promise<TestResult> {
    const { data, error } = await supabase
      .from('test_results')
      .insert(testResultData)
      .select()
      .single()

    if (error) {
      console.error('Error creating test result:', error)
      throw new Error('Failed to create test result')
    }

    return data
  }

  async getTestResults(testRunId: string): Promise<TestResult[]> {
    const { data, error } = await supabase
      .from('test_results')
      .select('*')
      .eq('test_run_id', testRunId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching test results:', error)
      throw new Error('Failed to fetch test results')
    }

    return data || []
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<{
    totalProjects: number
    totalTests: number
    passedTests: number
    failedTests: number
    pendingTests: number
    recentActivity: any[]
  }> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    // Get projects count
    const { count: projectsCount } = await supabase
      .from('projects')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)

    // Get test cases stats
    const { data: testCases } = await supabase
      .from('test_cases')
      .select('status, project_id!inner(user_id)')
      .eq('project_id.user_id', user.id)

    const totalTests = testCases?.length || 0
    const passedTests = testCases?.filter(tc => tc.status === 'passed').length || 0
    const failedTests = testCases?.filter(tc => tc.status === 'failed').length || 0
    const pendingTests = testCases?.filter(tc => tc.status === 'pending').length || 0

    // Get recent activity (test runs)
    const { data: recentActivity } = await supabase
      .from('test_runs')
      .select(`
        *,
        projects!inner(name, user_id)
      `)
      .eq('projects.user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10)

    return {
      totalProjects: projectsCount || 0,
      totalTests,
      passedTests,
      failedTests,
      pendingTests,
      recentActivity: recentActivity || []
    }
  }
}

export const db = new DatabaseService()