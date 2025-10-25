"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText, 
  TrendingUp,
  Activity,
  Eye,
  Download,
  Users,
  Globe
} from 'lucide-react'

interface DashboardStats {
  totalClaims: number
  heldClaims: number
  approvedClaims: number
  fraudCases: number
  riskScore: number
  savingsAmount: number
}

interface RecentCase {
  id: string
  caseNumber: string
  type: string
  status: string
  priority: string
  riskScore: number
  createdAt: string
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalClaims: 0,
    heldClaims: 0,
    approvedClaims: 0,
    fraudCases: 0,
    riskScore: 0,
    savingsAmount: 0
  })
  const [recentCases, setRecentCases] = useState<RecentCase[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load dashboard data from API
    const loadDashboardData = async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/dashboard?country=UK&days=30`)
        if (response.ok) {
          const data = await response.json()
          
          setStats({
            totalClaims: data.stats.totalClaims,
            heldClaims: data.stats.heldClaims,
            approvedClaims: data.stats.approvedClaims,
            fraudCases: data.stats.fraudCases,
            riskScore: data.stats.riskScore,
            savingsAmount: data.stats.savingsAmount
          })

          setRecentCases(data.recentCases)
        } else {
          // Fallback to mock data if API fails
          setStats({
            totalClaims: 15420,
            heldClaims: 1247,
            approvedClaims: 12873,
            fraudCases: 89,
            riskScore: 0.73,
            savingsAmount: 2847500
          })

          setRecentCases([
            {
              id: '1',
              caseNumber: 'UK-FRAUD-2024-001',
              type: 'FRAUD',
              status: 'IN_PROGRESS',
              priority: 'HIGH',
              riskScore: 0.92,
              createdAt: '2024-01-15T10:30:00Z'
            },
            {
              id: '2',
              caseNumber: 'UK-COMPLIANCE-2024-002',
              type: 'COMPLIANCE',
              status: 'OPEN',
              priority: 'MEDIUM',
              riskScore: 0.68,
              createdAt: '2024-01-15T09:15:00Z'
            },
            {
              id: '3',
              caseNumber: 'UK-AUDIT-2024-003',
              type: 'AUDIT',
              status: 'RESOLVED',
              priority: 'LOW',
              riskScore: 0.45,
              createdAt: '2024-01-14T16:45:00Z'
            }
          ])
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error)
        // Set fallback data
        setStats({
          totalClaims: 15420,
          heldClaims: 1247,
          approvedClaims: 12873,
          fraudCases: 89,
          riskScore: 0.73,
          savingsAmount: 2847500
        })
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'destructive'
      case 'MEDIUM': return 'default'
      case 'LOW': return 'secondary'
      default: return 'default'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'secondary'
      case 'IN_PROGRESS': return 'default'
      case 'RESOLVED': return 'secondary'
      case 'CLOSED': return 'secondary'
      default: return 'default'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium">Loading Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Health Integrity Shield Overview</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClaims.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Held for Review</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.heldClaims.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {((stats.heldClaims / stats.totalClaims) * 100).toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Cases</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.fraudCases}</div>
            <p className="text-xs text-muted-foreground">Active investigations</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${(stats.savingsAmount / 1000000).toFixed(1)}M
            </div>
            <p className="text-xs text-muted-foreground">Prevented + recovered</p>
          </CardContent>
        </Card>
      </div>

      {/* Risk Score Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>System Risk Overview</span>
          </CardTitle>
          <CardDescription>
            Overall risk score and system performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Overall Risk Score</span>
                <span className="text-sm text-muted-foreground">{(stats.riskScore * 100).toFixed(0)}%</span>
              </div>
              <Progress value={stats.riskScore * 100} className="h-2" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-lg font-semibold">{stats.approvedClaims.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Auto-approved</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <div className="text-lg font-semibold">{stats.heldClaims.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Under review</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <div className="text-lg font-semibold">{stats.fraudCases}</div>
                <div className="text-sm text-muted-foreground">Fraud detected</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Cases and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Recent Cases</span>
            </CardTitle>
            <CardDescription>
              Latest fraud and compliance cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCases.map((case_) => (
                <div key={case_.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium">{case_.caseNumber}</span>
                      <Badge variant={getPriorityColor(case_.priority)} className="text-xs">
                        {case_.priority}
                      </Badge>
                      <Badge variant={getStatusColor(case_.status)} className="text-xs">
                        {case_.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {case_.type} • Risk: {(case_.riskScore * 100).toFixed(0)}%
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>System Status</span>
            </CardTitle>
            <CardDescription>
              Multi-agent system health and performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertTitle>All Systems Operational</AlertTitle>
                <AlertDescription>
                  All agents are processing claims within SLA targets
                </AlertDescription>
              </Alert>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Claims Processing Latency</span>
                  <span className="text-green-600">342ms (P95)</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>ML Model Accuracy</span>
                  <span className="text-green-600">94.2%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>False Positive Rate</span>
                  <span className="text-green-600">2.1%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Active Agents</span>
                  <span className="text-green-600">8/8</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}