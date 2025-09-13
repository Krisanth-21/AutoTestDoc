import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Mock data for local development
export const mockData = {
  projects: [
    {
      id: '1',
      name: 'E-commerce Website',
      url: 'https://example-store.com',
      description: 'Complete testing suite for online store functionality',
      status: 'active',
      created_at: '2024-01-15T10:00:00Z',
      test_count: 45,
      last_run: '2024-01-20T14:30:00Z'
    },
    {
      id: '2',
      name: 'Mobile Banking App',
      url: 'https://banking-app.com',
      description: 'Security and functionality testing for banking application',
      status: 'active',
      created_at: '2024-01-10T09:00:00Z',
      test_count: 78,
      last_run: '2024-01-19T16:45:00Z'
    },
    {
      id: '3',
      name: 'Social Media Platform',
      url: 'https://social-platform.com',
      description: 'User interaction and performance testing',
      status: 'completed',
      created_at: '2024-01-05T11:00:00Z',
      test_count: 32,
      last_run: '2024-01-18T12:15:00Z'
    }
  ],
  testCases: [
    {
      id: '1',
      project_id: '1',
      title: 'User Login Functionality',
      description: 'Test user authentication with valid credentials',
      status: 'passed',
      priority: 'high',
      test_type: 'functional',
      execution_time: 2500,
      created_at: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      project_id: '1',
      title: 'Shopping Cart Operations',
      description: 'Verify add/remove items from cart',
      status: 'failed',
      priority: 'critical',
      test_type: 'functional',
      execution_time: 3200,
      created_at: '2024-01-15T10:30:00Z'
    },
    {
      id: '3',
      project_id: '2',
      title: 'Payment Processing',
      description: 'Test secure payment transactions',
      status: 'passed',
      priority: 'critical',
      test_type: 'security',
      execution_time: 4100,
      created_at: '2024-01-16T09:00:00Z'
    }
  ],
  testRuns: [
    {
      id: '1',
      project_id: '1',
      name: 'Regression Test Suite',
      status: 'completed',
      total_tests: 45,
      passed_tests: 38,
      failed_tests: 5,
      skipped_tests: 2,
      execution_time: 125000,
      created_at: '2024-01-20T14:30:00Z'
    },
    {
      id: '2',
      project_id: '2',
      name: 'Security Audit',
      status: 'running',
      total_tests: 25,
      passed_tests: 15,
      failed_tests: 2,
      skipped_tests: 0,
      execution_time: 45000,
      created_at: '2024-01-20T16:00:00Z'
    }
  ]
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          avatar_url: string
          role: 'admin' | 'tester' | 'viewer'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string
          avatar_url?: string
          role?: 'admin' | 'tester' | 'viewer'
        }
        Update: {
          full_name?: string
          avatar_url?: string
          role?: 'admin' | 'tester' | 'viewer'
        }
      }
    }
  }
}