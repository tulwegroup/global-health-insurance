"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { 
  Users, 
  Search, 
  Filter, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Building,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  Activity,
  Shield,
  BarChart3,
  FileText,
  Star,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'

interface Provider {
  id: string
  providerId?: string
  npiNumber?: string
  firstName: string
  lastName: string
  specialty?: string
  facilityId?: string
  address?: string
  phone?: string
  email?: string
  country: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  facility?: {
    name: string
    type?: string
    address?: string
  }
  conductAnalysis?: {
    riskScore: number
    metrics: {
      totalClaims: number
      totalAmount: number
      averageClaimAmount: number
      heldClaims: number
      rejectedClaims: number
      holdRate: number
      rejectionRate: number
    }
    billingAnalysis: {
      volumeAnomaly: boolean
      amountAnomaly: boolean
      unusualCombinations: any[]
    }
    relationshipAnalysis: {
      totalPatients: number
      repeatPatients: number
      repeatRate: number
      suspiciousPatterns: any[]
    }
    geographicAnalysis: {
      geographicSpread: number
      unusualDistances: any[]
    }
    alerts: any[]
    recommendation: string
  }
  claims?: Array<{
    id: string
    claimNumber: string
    totalAmount: number
    status: string
    submissionDate: string
  }>
  cases?: Array<{
    id: string
    caseNumber: string
    type: string
    priority: string
    status: string
  }>
}

export default function ProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all')
  const [riskFilter, setRiskFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)

  useEffect(() => {
    loadProviders()
  }, [])

  const loadProviders = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/providers?limit=50')
      if (response.ok) {
        const data = await response.json()
        setProviders(data.providers || [])
      } else {
        // Fallback to mock data
        setProviders(generateMockProviders())
      }
    } catch (error) {
      console.error('Error loading providers:', error)
      setProviders(generateMockProviders())
    } finally {
      setLoading(false)
    }
  }

  const generateMockProviders = (): Provider[] => {
    return [
      {
        id: '1',
        providerId: 'PROV-001',
        npiNumber: 'NPI-1234567890',
        firstName: 'Sarah',
        lastName: 'Williams',
        specialty: 'General Practice',
        facilityId: 'facility-1',
        address: '101 Medical Center, London, UK',
        phone: '+44-20-8888-0001',
        email: 'sarah.williams@hospital.uk',
        country: 'UK',
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        facility: {
          name: 'London General Hospital',
          type: 'Hospital',
          address: '100 Hospital Way, London, UK'
        },
        conductAnalysis: {
          riskScore: 0.25,
          metrics: {
            totalClaims: 45,
            totalAmount: 67500,
            averageClaimAmount: 1500,
            heldClaims: 2,
            rejectedClaims: 1,
            holdRate: 0.044,
            rejectionRate: 0.022
          },
          billingAnalysis: {
            volumeAnomaly: false,
            amountAnomaly: false,
            unusualCombinations: []
          },
          relationshipAnalysis: {
            totalPatients: 120,
            repeatPatients: 85,
            repeatRate: 0.708,
            suspiciousPatterns: []
          },
          geographicAnalysis: {
            geographicSpread: 15,
            unusualDistances: []
          },
          alerts: [],
          recommendation: 'LOW_RISK_CONTINUE_MONITORING'
        },
        claims: [
          {
            id: 'claim-1',
            claimNumber: 'CLAIM-2024-001',
            totalAmount: 1250.00,
            status: 'APPROVED',
            submissionDate: '2024-01-15T10:30:00Z'
          }
        ]
      },
      {
        id: '2',
        providerId: 'PROV-002',
        npiNumber: 'NPI-0987654321',
        firstName: 'Michael',
        lastName: 'Brown',
        specialty: 'Dentistry',
        facilityId: 'facility-2',
        address: '201 Dental Center, Manchester, UK',
        phone: '+44-161-8888-0002',
        email: 'michael.brown@dental.uk',
        country: 'UK',
        isActive: true,
        createdAt: '2024-01-02T00:00:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        facility: {
          name: 'Manchester Dental Clinic',
          type: 'Clinic',
          address: '200 Dental St, Manchester, UK'
        },
        conductAnalysis: {
          riskScore: 0.85,
          metrics: {
            totalClaims: 78,
            totalAmount: 23400,
            averageClaimAmount: 300,
            heldClaims: 15,
            rejectedClaims: 3,
            holdRate: 0.192,
            rejectionRate: 0.038
          },
          billingAnalysis: {
            volumeAnomaly: true,
            amountAnomaly: false,
            unusualCombinations: [
              {
                claimId: 'claim-2',
                codes: ['SCALE_POLISH', 'XRAY'],
                reason: 'Unusual procedure code combination'
              }
            ]
          },
          relationshipAnalysis: {
            totalPatients: 95,
            repeatPatients: 80,
            repeatRate: 0.842,
            suspiciousPatterns: [
              {
                type: 'HIGH_REPEAT_RATE',
                description: 'Unusually high patient repeat rate'
              }
            ]
          },
          geographicAnalysis: {
            geographicSpread: 8,
            unusualDistances: [
              {
                claimId: 'claim-2',
                patientAddress: '456 Manchester Ave, Manchester, UK',
                providerAddress: '201 Dental Center, Manchester, UK',
                distance: 120.5
              }
            ]
          },
          alerts: [
            {
              type: 'HIGH_RISK',
              severity: 'CRITICAL',
              title: 'High Risk Provider Detected',
              message: 'Provider shows high-risk behavior patterns'
            },
            {
              type: 'VOLUME_ANOMALY',
              severity: 'MEDIUM',
              title: 'Unusual Billing Volume',
              message: 'Unusual billing volume pattern detected'
            }
          ],
          recommendation: 'IMMEDIATE_INVESTIGATION_REQUIRED'
        },
        claims: [
          {
            id: 'claim-2',
            claimNumber: 'CLAIM-2024-002',
            totalAmount: 180.00,
            status: 'HELD',
            submissionDate: '2024-01-16T14:15:00Z'
          }
        ],
        cases: [
          {
            id: 'case-1',
            caseNumber: 'UK-FRAUD-2024-001',
            type: 'FRAUD',
            priority: 'HIGH',
            status: 'IN_PROGRESS'
          }
        ]
      },
      {
        id: '3',
        providerId: 'PROV-003',
        npiNumber: 'NPI-5678901234',
        firstName: 'Emily',
        lastName: 'Davis',
        specialty: 'Pharmacy',
        facilityId: 'facility-3',
        address: '301 Pharmacy Center, Birmingham, UK',
        phone: '+44-121-8888-0003',
        email: 'emily.davis@pharmacy.uk',
        country: 'UK',
        isActive: true,
        createdAt: '2024-01-03T00:00:00Z',
        updatedAt: '2024-01-17T09:45:00Z',
        facility: {
          name: 'Birmingham Pharmacy',
          type: 'Pharmacy',
          address: '300 Medicine Ave, Birmingham, UK'
        },
        conductAnalysis: {
          riskScore: 0.45,
          metrics: {
            totalClaims: 156,
            totalAmount: 12480,
            averageClaimAmount: 80,
            heldClaims: 8,
            rejectedClaims: 2,
            holdRate: 0.051,
            rejectionRate: 0.013
          },
          billingAnalysis: {
            volumeAnomaly: false,
            amountAnomaly: false,
            unusualCombinations: []
          },
          relationshipAnalysis: {
            totalPatients: 200,
            repeatPatients: 120,
            repeatRate: 0.6,
            suspiciousPatterns: []
          },
          geographicAnalysis: {
            geographicSpread: 25,
            unusualDistances: []
          },
          alerts: [],
          recommendation: 'STANDARD_MONITORING'
        },
        claims: [
          {
            id: 'claim-3',
            claimNumber: 'CLAIM-2024-003',
            totalAmount: 85.50,
            status: 'APPROVED',
            submissionDate: '2024-01-17T09:45:00Z'
          }
        ]
      },
      {
        id: '4',
        providerId: 'PROV-004',
        npiNumber: 'NPI-1122334455',
        firstName: 'James',
        lastName: 'Wilson',
        specialty: 'DME Supplier',
        address: '401 Medical Supply, US',
        phone: '+1-555-0123',
        email: 'james.wilson@dme.com',
        country: 'US',
        isActive: true,
        createdAt: '2024-01-10T00:00:00Z',
        updatedAt: '2024-01-18T16:30:00Z',
        conductAnalysis: {
          riskScore: 0.92,
          metrics: {
            totalClaims: 234,
            totalAmount: 468000,
            averageClaimAmount: 2000,
            heldClaims: 45,
            rejectedClaims: 12,
            holdRate: 0.192,
            rejectionRate: 0.051
          },
          billingAnalysis: {
            volumeAnomaly: true,
            amountAnomaly: true,
            unusualCombinations: [
              {
                claimId: 'claim-4',
                codes: ['DME-WHEELCHAIR', 'DME-OXYGEN'],
                reason: 'High-value equipment combination'
              }
            ]
          },
          relationshipAnalysis: {
            totalPatients: 45,
            repeatPatients: 40,
            repeatRate: 0.889,
            suspiciousPatterns: [
              {
                type: 'HIGH_REPEAT_RATE',
                description: 'Unusually high patient repeat rate'
              },
              {
                type: 'SAME_DAY_PATTERN',
                description: 'Multiple same-day interactions detected'
              }
            ]
          },
          geographicAnalysis: {
            geographicSpread: 3,
            unusualDistances: [
              {
                claimId: 'claim-4',
                patientAddress: '123 Main St, New York, NY',
                providerAddress: '401 Medical Supply, US',
                distance: 250.0
              }
            ]
          },
          alerts: [
            {
              type: 'HIGH_RISK',
              severity: 'CRITICAL',
              title: 'Critical Risk Provider',
              message: 'Provider shows critical risk behavior patterns'
            },
            {
              type: 'GEOGRAPHIC_ANOMALY',
              severity: 'HIGH',
              title: 'Geographic Anomaly Detected',
              message: 'Multiple unusual geographic patterns detected'
            }
          ],
          recommendation: 'IMMEDIATE_INVESTIGATION_REQUIRED'
        },
        cases: [
          {
            id: 'case-2',
            caseNumber: 'US-FRAUD-2024-001',
            type: 'FRAUD',
            priority: 'CRITICAL',
            status: 'OPEN'
          }
        ]
      }
    ]
  }

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600'
    if (score >= 0.6) return 'text-orange-600'
    if (score >= 0.4) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getRiskScoreBgColor = (score: number) => {
    if (score >= 0.8) return 'bg-red-100'
    if (score >= 0.6) return 'bg-orange-100'
    if (score >= 0.4) return 'bg-yellow-100'
    return 'bg-green-100'
  }

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'IMMEDIATE_INVESTIGATION_REQUIRED': return 'destructive'
      case 'ENHANCED_MONITORING_RECOMMENDED': return 'default'
      case 'STANDARD_MONITORING': return 'secondary'
      case 'LOW_RISK_CONTINUE_MONITORING': return 'outline'
      default: return 'outline'
    }
  }

  const filteredProviders = providers.filter(provider => {
    const matchesSearch = provider.providerId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.npiNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         provider.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesSpecialty = specialtyFilter === 'all' || provider.specialty === specialtyFilter
    const matchesRisk = riskFilter === 'all' || 
      (riskFilter === 'high' && provider.conductAnalysis?.riskScore && provider.conductAnalysis.riskScore >= 0.8) ||
      (riskFilter === 'medium' && provider.conductAnalysis?.riskScore && provider.conductAnalysis.riskScore >= 0.6 && provider.conductAnalysis.riskScore < 0.8) ||
      (riskFilter === 'low' && provider.conductAnalysis?.riskScore && provider.conductAnalysis.riskScore < 0.6)
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && provider.isActive) ||
      (statusFilter === 'inactive' && !provider.isActive)
    
    return matchesSearch && matchesSpecialty && matchesRisk && matchesStatus
  })

  const stats = {
    total: providers.length,
    active: providers.filter(p => p.isActive).length,
    inactive: providers.filter(p => !p.isActive).length,
    highRisk: providers.filter(p => p.conductAnalysis?.riskScore && p.conductAnalysis.riskScore >= 0.8).length,
    mediumRisk: providers.filter(p => p.conductAnalysis?.riskScore && p.conductAnalysis.riskScore >= 0.6 && p.conductAnalysis.riskScore < 0.8).length,
    lowRisk: providers.filter(p => p.conductAnalysis?.riskScore && p.conductAnalysis.riskScore < 0.6).length,
    totalClaims: providers.reduce((sum, p) => sum + (p.conductAnalysis?.metrics.totalClaims || 0), 0),
    totalAmount: providers.reduce((sum, p) => sum + (p.conductAnalysis?.metrics.totalAmount || 0), 0),
    avgRiskScore: providers.reduce((sum, p) => sum + (p.conductAnalysis?.riskScore || 0), 0) / providers.length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg font-medium">Loading Providers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Provider Analytics</h1>
          <p className="text-muted-foreground">Monitor provider performance and conduct analysis</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            Export Analytics
          </Button>
          <Button size="sm">
            <Users className="h-4 w-4 mr-2" />
            Add Provider
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Providers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-xs text-muted-foreground">
              {stats.active} active, {stats.inactive} inactive
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.highRisk}</div>
            <div className="text-xs text-muted-foreground">
              {((stats.highRisk / stats.total) * 100).toFixed(1)}% of total
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClaims.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(stats.totalAmount / 1000).toFixed(0)}K</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getRiskScoreColor(stats.avgRiskScore)}`}>
              {(stats.avgRiskScore * 100).toFixed(0)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Risk Distribution</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.highRisk}</div>
              <div className="text-sm text-muted-foreground">High Risk (≥80%)</div>
              <Progress value={(stats.highRisk / stats.total) * 100} className="mt-2 h-2" />
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.mediumRisk}</div>
              <div className="text-sm text-muted-foreground">Medium Risk (60-79%)</div>
              <Progress value={(stats.mediumRisk / stats.total) * 100} className="mt-2 h-2" />
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.lowRisk}</div>
              <div className="text-sm text-muted-foreground">Low Risk (&lt;60%)</div>
              <Progress value={(stats.lowRisk / stats.total) * 100} className="mt-2 h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search providers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by specialty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Specialties</SelectItem>
                <SelectItem value="General Practice">General Practice</SelectItem>
                <SelectItem value="Dentistry">Dentistry</SelectItem>
                <SelectItem value="Pharmacy">Pharmacy</SelectItem>
                <SelectItem value="DME Supplier">DME Supplier</SelectItem>
              </SelectContent>
            </Select>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by risk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="high">High Risk (≥80%)</SelectItem>
                <SelectItem value="medium">Medium Risk (60-79%)</SelectItem>
                <SelectItem value="low">Low Risk (&lt;60%)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Providers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Providers ({filteredProviders.length})</CardTitle>
          <CardDescription>
            Provider conduct analysis and performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Claims</TableHead>
                  <TableHead>Hold Rate</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProviders.map((provider) => (
                  <TableRow key={provider.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <Users className="h-4 w-4 text-primary" />
                          </div>
                        </div>
                        <div>
                          <div className="font-medium">
                            Dr. {provider.firstName} {provider.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {provider.providerId || provider.npiNumber}
                          </div>
                          {provider.facility && (
                            <div className="text-xs text-muted-foreground">
                              {provider.facility.name}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {provider.specialty}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {provider.conductAnalysis && (
                        <div className="flex items-center space-x-2">
                          <div className={`w-12 h-2 rounded-full ${getRiskScoreBgColor(provider.conductAnalysis.riskScore)}`}>
                            <div 
                              className={`h-2 rounded-full bg-current ${getRiskScoreColor(provider.conductAnalysis.riskScore)}`}
                              style={{ width: `${provider.conductAnalysis.riskScore * 100}%` }}
                            ></div>
                          </div>
                          <span className={`font-semibold text-sm ${getRiskScoreColor(provider.conductAnalysis.riskScore)}`}>
                            {(provider.conductAnalysis.riskScore * 100).toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {provider.conductAnalysis && (
                        <div>
                          <div className="font-medium">
                            {provider.conductAnalysis.metrics.totalClaims}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Avg: ${provider.conductAnalysis.metrics.averageClaimAmount.toFixed(0)}
                          </div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {provider.conductAnalysis && (
                        <div className="flex items-center space-x-2">
                          <span className={`font-medium ${
                            provider.conductAnalysis.metrics.holdRate > 0.1 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {(provider.conductAnalysis.metrics.holdRate * 100).toFixed(1)}%
                          </span>
                          {provider.conductAnalysis.metrics.holdRate > 0.1 && (
                            <ArrowUpRight className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {provider.conductAnalysis && (
                        <div>
                          <div className="font-medium">
                            ${(provider.conductAnalysis.metrics.totalAmount / 1000).toFixed(0)}K
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Total revenue
                          </div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          provider.isActive ? 'bg-green-600' : 'bg-red-600'
                        }`}></div>
                        <span className="text-sm">
                          {provider.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedProvider(provider)
                            setIsDetailDialogOpen(true)
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {provider.cases && provider.cases.length > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {provider.cases.length} Case{provider.cases.length > 1 ? 's' : ''}
                          </Badge>
                        )}
                        {provider.conductAnalysis?.alerts && provider.conductAnalysis.alerts.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {provider.conductAnalysis.alerts.length} Alert{provider.conductAnalysis.alerts.length > 1 ? 's' : ''}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Provider Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Provider Details</DialogTitle>
            <DialogDescription>
              Comprehensive provider analysis and conduct metrics
            </DialogDescription>
          </DialogHeader>
          
          {selectedProvider && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="conduct">Conduct Analysis</TabsTrigger>
                <TabsTrigger value="claims">Claims</TabsTrigger>
                <TabsTrigger value="alerts">Alerts</TabsTrigger>
                <TabsTrigger value="cases">Cases</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Provider Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Name:</span>
                        <span>Dr. {selectedProvider.firstName} {selectedProvider.lastName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Provider ID:</span>
                        <span>{selectedProvider.providerId || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">NPI Number:</span>
                        <span>{selectedProvider.npiNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Specialty:</span>
                        <span>{selectedProvider.specialty}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Status:</span>
                        <Badge variant={selectedProvider.isActive ? 'default' : 'secondary'}>
                          {selectedProvider.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {selectedProvider.facility?.name || 'Independent Practice'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{selectedProvider.address}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{selectedProvider.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{selectedProvider.email}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="conduct" className="space-y-4">
                {selectedProvider.conductAnalysis && (
                  <>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Risk Assessment</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">Overall Risk Score</span>
                              <span className={`font-semibold ${getRiskScoreColor(selectedProvider.conductAnalysis.riskScore)}`}>
                                {(selectedProvider.conductAnalysis.riskScore * 100).toFixed(0)}%
                              </span>
                            </div>
                            <Progress value={selectedProvider.conductAnalysis.riskScore * 100} className="h-3" />
                          </div>
                          
                          <div>
                            <span className="font-medium">Recommendation:</span>
                            <Badge variant={getRecommendationColor(selectedProvider.conductAnalysis.recommendation)} className="ml-2">
                              {selectedProvider.conductAnalysis.recommendation.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Billing Metrics</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">Total Claims:</span>
                            <span>{selectedProvider.conductAnalysis.metrics.totalClaims}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Total Amount:</span>
                            <span>${selectedProvider.conductAnalysis.metrics.totalAmount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Average Claim:</span>
                            <span>${selectedProvider.conductAnalysis.metrics.averageClaimAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Hold Rate:</span>
                            <span className={(selectedProvider.conductAnalysis.metrics.holdRate > 0.1 ? 'text-red-600' : 'text-green-600')}>
                              {(selectedProvider.conductAnalysis.metrics.holdRate * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Rejection Rate:</span>
                            <span>{(selectedProvider.conductAnalysis.metrics.rejectionRate * 100).toFixed(1)}%</span>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Patient Relationships</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">Total Patients:</span>
                            <span>{selectedProvider.conductAnalysis.relationshipAnalysis.totalPatients}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Repeat Patients:</span>
                            <span>{selectedProvider.conductAnalysis.relationshipAnalysis.repeatPatients}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Repeat Rate:</span>
                            <span>{(selectedProvider.conductAnalysis.relationshipAnalysis.repeatRate * 100).toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Geographic Spread:</span>
                            <span>{selectedProvider.conductAnalysis.geographicAnalysis.geographicSpread} locations</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </>
                )}
              </TabsContent>
              
              <TabsContent value="claims" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Claims</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedProvider.claims && selectedProvider.claims.length > 0 ? (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Claim Number</TableHead>
                              <TableHead>Amount</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {selectedProvider.claims.map((claim) => (
                              <TableRow key={claim.id}>
                                <TableCell className="font-medium">{claim.claimNumber}</TableCell>
                                <TableCell>${claim.totalAmount.toLocaleString()}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{claim.status}</Badge>
                                </TableCell>
                                <TableCell>{new Date(claim.submissionDate).toLocaleDateString()}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No claims found for this provider.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="alerts" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Active Alerts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedProvider.conductAnalysis?.alerts && selectedProvider.conductAnalysis.alerts.length > 0 ? (
                      <div className="space-y-4">
                        {selectedProvider.conductAnalysis.alerts.map((alert, index) => (
                          <Alert key={index}>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>{alert.title}</AlertTitle>
                            <AlertDescription>{alert.message}</AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No active alerts for this provider.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="cases" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Associated Cases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedProvider.cases && selectedProvider.cases.length > 0 ? (
                      <div className="space-y-4">
                        {selectedProvider.cases.map((case_) => (
                          <div key={case_.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                              <div className="font-medium">{case_.caseNumber}</div>
                              <div className="text-sm text-muted-foreground">
                                {case_.type} • Priority: {case_.priority} • Status: {case_.status}
                              </div>
                            </div>
                            <Button variant="outline" size="sm">
                              View Case
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No cases associated with this provider.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}