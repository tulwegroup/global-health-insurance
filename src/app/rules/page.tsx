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
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { 
  Shield, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Plus,
  Play,
  Pause,
  Copy,
  Trash2,
  Code,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Settings,
  Globe,
  Target,
  Zap
} from 'lucide-react'

interface Rule {
  id: string
  ruleId: string
  country: string
  lineOfBusiness?: string
  name: string
  description?: string
  conditions: string
  actions: string
  isActive: boolean
  priority: number
  createdAt: string
  updatedAt: string
  performance?: {
    triggerRate: number
    accuracy: number
    falsePositiveRate: number
    avgProcessingTime: number
  }
}

export default function RulesPage() {
  const [rules, setRules] = useState<Rule[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [countryFilter, setCountryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedRule, setSelectedRule] = useState<Rule | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)

  useEffect(() => {
    loadRules()
  }, [])

  const loadRules = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/rules?country=UK')
      if (response.ok) {
        const data = await response.json()
        setRules(data.rules || [])
      } else {
        // Fallback to mock data
        setRules(generateMockRules())
      }
    } catch (error) {
      console.error('Error loading rules:', error)
      setRules(generateMockRules())
    } finally {
      setLoading(false)
    }
  }

  const generateMockRules = (): Rule[] => {
    return [
      {
        id: '1',
        ruleId: 'UK.DENTAL.UNBUNDLE.001',
        country: 'UK',
        lineOfBusiness: 'Dental',
        name: 'Dental Service Unbundling Detection',
        description: 'Detects when providers bundle separate dental services into individual claims to maximize reimbursement',
        conditions: JSON.stringify({
          type: 'unbundling_detection',
          thresholds: {
            frequency_percentile: 95,
            days: 30,
            amount_multiplier: 1.5,
            travel_threshold: 100
          }
        }),
        actions: JSON.stringify({
          action: 'HOLD_PREPAY',
          reason: 'Unbundling & improbable travel pattern',
          priority: 'HIGH'
        }),
        isActive: true,
        priority: 100,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        performance: {
          triggerRate: 0.05,
          accuracy: 0.92,
          falsePositiveRate: 0.08,
          avgProcessingTime: 125
        }
      },
      {
        id: '2',
        ruleId: 'UK.PHARMACY.DUPLICATE.001',
        country: 'UK',
        lineOfBusiness: 'Pharmacy',
        name: 'Duplicate Prescription Detection',
        description: 'Identifies duplicate prescriptions for the same medication within a short time period',
        conditions: JSON.stringify({
          type: 'duplicate_prescription',
          thresholds: {
            days: 7,
            pharmacy_count: 3,
            period_days: 30
          }
        }),
        actions: JSON.stringify({
          action: 'HOLD_PREPAY',
          reason: 'Duplicate prescription pattern detected',
          priority: 'MEDIUM'
        }),
        isActive: true,
        priority: 80,
        createdAt: '2024-01-02T00:00:00Z',
        updatedAt: '2024-01-10T14:20:00Z',
        performance: {
          triggerRate: 0.03,
          accuracy: 0.88,
          falsePositiveRate: 0.12,
          avgProcessingTime: 95
        }
      },
      {
        id: '3',
        ruleId: 'US.MEDICARE.FRAUD.001',
        country: 'US',
        lineOfBusiness: 'Medical',
        name: 'Medicare Billing Fraud Detection',
        description: 'Detects fraudulent billing patterns under Medicare/Medicaid programs',
        conditions: JSON.stringify({
          type: 'medicare_fraud',
          patterns: ['billing_for_services_not_rendered', 'upcoding', 'duplicate_claims']
        }),
        actions: JSON.stringify({
          action: 'HOLD_PREPAY',
          reason: 'Potential Medicare/Medicaid fraud detected',
          priority: 'CRITICAL'
        }),
        isActive: true,
        priority: 120,
        createdAt: '2024-01-05T00:00:00Z',
        updatedAt: '2024-01-18T16:45:00Z',
        performance: {
          triggerRate: 0.08,
          accuracy: 0.94,
          falsePositiveRate: 0.05,
          avgProcessingTime: 180
        }
      },
      {
        id: '4',
        ruleId: 'UK.PROVIDER.VOLUME.001',
        country: 'UK',
        name: 'Provider Billing Volume Anomaly',
        description: 'Detects unusual increases in provider billing volume',
        conditions: JSON.stringify({
          type: 'volume_anomaly',
          thresholds: {
            volume_multiplier: 3,
            duration_days: 5,
            new_patient_threshold: 0.2
          }
        }),
        actions: JSON.stringify({
          action: 'HOLD_PREPAY',
          reason: 'Unusual billing volume increase',
          priority: 'HIGH'
        }),
        isActive: false,
        priority: 90,
        createdAt: '2024-01-08T00:00:00Z',
        updatedAt: '2024-01-12T09:15:00Z',
        performance: {
          triggerRate: 0.02,
          accuracy: 0.85,
          falsePositiveRate: 0.15,
          avgProcessingTime: 110
        }
      },
      {
        id: '5',
        ruleId: 'US.PHARMACY.OPIOID.001',
        country: 'US',
        lineOfBusiness: 'Pharmacy',
        name: 'Opioid Prescription Fraud Detection',
        description: 'Identifies suspicious opioid prescribing and dispensing patterns',
        conditions: JSON.stringify({
          type: 'opioid_fraud',
          indicators: ['high_mme_daily', 'doctor_shopping', 'pharmacy_hopping', 'early_refills']
        }),
        actions: JSON.stringify({
          action: 'HOLD_PREPAY',
          reason: 'Suspicious opioid prescription pattern detected',
          priority: 'CRITICAL'
        }),
        isActive: true,
        priority: 110,
        createdAt: '2024-01-12T00:00:00Z',
        updatedAt: '2024-01-17T11:30:00Z',
        performance: {
          triggerRate: 0.04,
          accuracy: 0.91,
          falsePositiveRate: 0.09,
          avgProcessingTime: 155
        }
      }
    ]
  }

  const getPriorityColor = (priority: number) => {
    if (priority >= 110) return 'destructive'
    if (priority >= 90) return 'default'
    if (priority >= 70) return 'secondary'
    return 'outline'
  }

  const getPriorityLabel = (priority: number) => {
    if (priority >= 110) return 'CRITICAL'
    if (priority >= 90) return 'HIGH'
    if (priority >= 70) return 'MEDIUM'
    return 'LOW'
  }

  const getPerformanceColor = (value: number, type: string) => {
    if (type === 'accuracy') {
      if (value >= 0.9) return 'text-green-600'
      if (value >= 0.8) return 'text-yellow-600'
      return 'text-red-600'
    }
    if (type === 'falsePositiveRate') {
      if (value <= 0.05) return 'text-green-600'
      if (value <= 0.1) return 'text-yellow-600'
      return 'text-red-600'
    }
    return 'text-muted-foreground'
  }

  const filteredRules = rules.filter(rule => {
    const matchesSearch = rule.ruleId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCountry = countryFilter === 'all' || rule.country === countryFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && rule.isActive) ||
      (statusFilter === 'inactive' && !rule.isActive)
    
    return matchesSearch && matchesCountry && matchesStatus
  })

  const stats = {
    total: rules.length,
    active: rules.filter(r => r.isActive).length,
    inactive: rules.filter(r => !r.isActive).length,
    critical: rules.filter(r => r.priority >= 110).length,
    high: rules.filter(r => r.priority >= 90 && r.priority < 110).length,
    medium: rules.filter(r => r.priority >= 70 && r.priority < 90).length,
    low: rules.filter(r => r.priority < 70).length,
    avgAccuracy: rules.reduce((sum, r) => sum + (r.performance?.accuracy || 0), 0) / rules.length,
    avgTriggerRate: rules.reduce((sum, r) => sum + (r.performance?.triggerRate || 0), 0) / rules.length
  }

  const handleToggleRule = async (ruleId: string, isActive: boolean) => {
    // In real implementation, this would call the API
    setRules(rules.map(rule => 
      rule.id === ruleId ? { ...rule, isActive, updatedAt: new Date().toISOString() } : rule
    ))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg font-medium">Loading Rules...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Rules Management</h1>
          <p className="text-muted-foreground">Configure and manage fraud detection rules</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <Code className="h-4 w-4 mr-2" />
            Export DSL
          </Button>
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Import Rules
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Rule
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rules</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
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
            <CardTitle className="text-sm font-medium">Critical Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getPerformanceColor(stats.avgAccuracy, 'accuracy')}`}>
              {(stats.avgAccuracy * 100).toFixed(0)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trigger Rate</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(stats.avgTriggerRate * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Processing</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">135ms</div>
            <div className="text-xs text-muted-foreground">P95 latency</div>
          </CardContent>
        </Card>
      </div>

      {/* Priority Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Priority Distribution</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
              <div className="text-sm text-muted-foreground">Critical (≥110)</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.high}</div>
              <div className="text-sm text-muted-foreground">High (90-109)</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{stats.medium}</div>
              <div className="text-sm text-muted-foreground">Medium (70-89)</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.low}</div>
              <div className="text-sm text-muted-foreground">Low (&lt;70)</div>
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
                  placeholder="Search rules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={countryFilter} onValueChange={setCountryFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                <SelectItem value="UK">United Kingdom</SelectItem>
                <SelectItem value="US">United States</SelectItem>
                <SelectItem value="UAE">UAE/GCC</SelectItem>
                <SelectItem value="ZA">South Africa</SelectItem>
                <SelectItem value="IN">India</SelectItem>
                <SelectItem value="CA">Canada</SelectItem>
                <SelectItem value="AU">Australia</SelectItem>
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

      {/* Rules Table */}
      <Card>
        <CardHeader>
          <CardTitle>Rules ({filteredRules.length})</CardTitle>
          <CardDescription>
            Manage fraud detection rules and their performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rule</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Performance</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{rule.name}</div>
                        <div className="text-sm text-muted-foreground">{rule.ruleId}</div>
                        {rule.lineOfBusiness && (
                          <Badge variant="outline" className="text-xs mt-1">
                            {rule.lineOfBusiness}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Globe className="h-4 w-4 text-muted-foreground" />
                        <span>{rule.country}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPriorityColor(rule.priority)}>
                        {getPriorityLabel(rule.priority)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={rule.isActive}
                          onCheckedChange={(checked) => handleToggleRule(rule.id, checked)}
                        />
                        <span className="text-sm">
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {rule.performance && (
                        <div className="text-sm space-y-1">
                          <div className="flex justify-between">
                            <span>Accuracy:</span>
                            <span className={getPerformanceColor(rule.performance.accuracy, 'accuracy')}>
                              {(rule.performance.accuracy * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Trigger:</span>
                            <span>{(rule.performance.triggerRate * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(rule.updatedAt).toLocaleDateString()}</div>
                        <div className="text-muted-foreground">
                          {new Date(rule.updatedAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedRule(rule)
                            setIsDetailDialogOpen(true)
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Rule Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Rule Details</DialogTitle>
            <DialogDescription>
              Review rule configuration and performance metrics
            </DialogDescription>
          </DialogHeader>
          
          {selectedRule && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="conditions">Conditions</TabsTrigger>
                <TabsTrigger value="actions">Actions</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Rule Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Rule ID:</span>
                        <span>{selectedRule.ruleId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Name:</span>
                        <span>{selectedRule.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Country:</span>
                        <span>{selectedRule.country}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Line of Business:</span>
                        <span>{selectedRule.lineOfBusiness || 'All'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Priority:</span>
                        <Badge variant={getPriorityColor(selectedRule.priority)}>
                          {getPriorityLabel(selectedRule.priority)}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Status:</span>
                        <div className="flex items-center space-x-2">
                          <Switch checked={selectedRule.isActive} />
                          <span>{selectedRule.isActive ? 'Active' : 'Inactive'}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedRule.description}</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="conditions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Rule Conditions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Conditions (JSON)</label>
                        <Textarea
                          value={JSON.stringify(JSON.parse(selectedRule.conditions), null, 2)}
                          readOnly
                          className="mt-2 font-mono text-sm"
                          rows={10}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="actions" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Rule Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Actions (JSON)</label>
                        <Textarea
                          value={JSON.stringify(JSON.parse(selectedRule.actions), null, 2)}
                          readOnly
                          className="mt-2 font-mono text-sm"
                          rows={6}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="performance" className="space-y-4">
                {selectedRule.performance && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Performance Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">Accuracy</span>
                              <span className={`font-semibold ${getPerformanceColor(selectedRule.performance.accuracy, 'accuracy')}`}>
                                {(selectedRule.performance.accuracy * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${selectedRule.performance.accuracy * 100}%` }}
                              ></div>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">Trigger Rate</span>
                              <span className="font-semibold">
                                {(selectedRule.performance.triggerRate * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${selectedRule.performance.triggerRate * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-medium">False Positive Rate</span>
                              <span className={`font-semibold ${getPerformanceColor(selectedRule.performance.falsePositiveRate, 'falsePositiveRate')}`}>
                                {(selectedRule.performance.falsePositiveRate * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-red-600 h-2 rounded-full"
                                style={{ width: `${selectedRule.performance.falsePositiveRate * 100}%` }}
                              ></div>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between">
                              <span className="font-medium">Avg Processing Time</span>
                              <span className="font-semibold">
                                {selectedRule.performance.avgProcessingTime}ms
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}