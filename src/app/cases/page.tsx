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
import { Textarea } from '@/components/ui/textarea'
import { 
  Gavel, 
  Search, 
  Filter, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  FileText,
  User,
  Calendar,
  TrendingUp,
  MessageSquare,
  Paperclip,
  Plus,
  ArrowRight,
  Play,
  Pause,
  Square
} from 'lucide-react'

interface Case {
  id: string
  caseNumber: string
  personId?: string
  providerId?: string
  claimId?: string
  type: 'FRAUD' | 'COMPLIANCE' | 'AUDIT' | 'INVESTIGATION'
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  riskScore?: number
  assignedTo?: string
  description?: string
  country: string
  createdAt: string
  updatedAt: string
  resolvedAt?: string
  person?: {
    firstName: string
    lastName: string
    nationalId?: string
  }
  provider?: {
    firstName: string
    lastName: string
    specialty?: string
  }
  claim?: {
    claimNumber: string
    totalAmount: number
    status: string
  }
  activities?: CaseActivity[]
  notes?: CaseNote[]
}

interface CaseActivity {
  id: string
  type: 'CREATED' | 'ASSIGNED' | 'UPDATED' | 'NOTE_ADDED' | 'STATUS_CHANGED' | 'RESOLVED'
  description: string
  userId?: string
  timestamp: string
}

interface CaseNote {
  id: string
  content: string
  userId?: string
  timestamp: string
  isInternal?: boolean
}

export default function CasesPage() {
  const [cases, setCases] = useState<Case[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [selectedCase, setSelectedCase] = useState<Case | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [newNote, setNewNote] = useState('')

  useEffect(() => {
    loadCases()
  }, [])

  const loadCases = async () => {
    setLoading(true)
    try {
      // Simulate API call - in real implementation, this would fetch from the API
      await new Promise(resolve => setTimeout(resolve, 1000))
      setCases(generateMockCases())
    } catch (error) {
      console.error('Error loading cases:', error)
      setCases(generateMockCases())
    } finally {
      setLoading(false)
    }
  }

  const generateMockCases = (): Case[] => {
    return [
      {
        id: '1',
        caseNumber: 'UK-FRAUD-2024-001',
        personId: 'person-2',
        providerId: 'provider-2',
        claimId: 'claim-2',
        type: 'FRAUD',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        riskScore: 0.92,
        assignedTo: 'analyst-1',
        description: 'High risk dental claim with unusual billing patterns detected. Provider shows signs of potential unbundling and geographic impossibility.',
        country: 'UK',
        createdAt: '2024-01-15T10:30:00Z',
        updatedAt: '2024-01-16T14:20:00Z',
        person: {
          firstName: 'Jane',
          lastName: 'Doe',
          nationalId: 'UK-987654321'
        },
        provider: {
          firstName: 'Dr. Michael',
          lastName: 'Brown',
          specialty: 'Dentistry'
        },
        claim: {
          claimNumber: 'CLAIM-2024-002',
          totalAmount: 180.00,
          status: 'HELD'
        },
        activities: [
          {
            id: 'act-1',
            type: 'CREATED',
            description: 'Case created automatically due to high risk score',
            timestamp: '2024-01-15T10:30:00Z'
          },
          {
            id: 'act-2',
            type: 'ASSIGNED',
            description: 'Assigned to Senior Fraud Analyst',
            timestamp: '2024-01-15T11:00:00Z'
          },
          {
            id: 'act-3',
            type: 'NOTE_ADDED',
            description: 'Initial review completed - requesting additional documentation',
            timestamp: '2024-01-16T09:15:00Z'
          }
        ],
        notes: [
          {
            id: 'note-1',
            content: 'Provider has shown consistent pattern of billing for services that may not have been rendered. Recommend full audit.',
            timestamp: '2024-01-15T14:30:00Z',
            isInternal: true
          }
        ]
      },
      {
        id: '2',
        caseNumber: 'UK-COMPLIANCE-2024-002',
        personId: 'person-1',
        providerId: 'provider-1',
        type: 'COMPLIANCE',
        status: 'OPEN',
        priority: 'MEDIUM',
        riskScore: 0.68,
        assignedTo: 'analyst-2',
        description: 'Compliance review for documentation requirements. Missing proper authorization for certain procedures.',
        country: 'UK',
        createdAt: '2024-01-15T09:15:00Z',
        updatedAt: '2024-01-15T09:15:00Z',
        person: {
          firstName: 'John',
          lastName: 'Smith',
          nationalId: 'UK-123456789'
        },
        provider: {
          firstName: 'Dr. Sarah',
          lastName: 'Williams',
          specialty: 'General Practice'
        },
        activities: [
          {
            id: 'act-4',
            type: 'CREATED',
            description: 'Compliance case created for documentation review',
            timestamp: '2024-01-15T09:15:00Z'
          }
        ]
      },
      {
        id: '3',
        caseNumber: 'UK-AUDIT-2024-003',
        claimId: 'claim-1',
        type: 'AUDIT',
        status: 'RESOLVED',
        priority: 'LOW',
        riskScore: 0.45,
        assignedTo: 'auditor-1',
        description: 'Routine audit completed - no issues found',
        country: 'UK',
        createdAt: '2024-01-14T16:45:00Z',
        updatedAt: '2024-01-18T10:30:00Z',
        resolvedAt: '2024-01-18T10:30:00Z',
        claim: {
          claimNumber: 'CLAIM-2024-001',
          totalAmount: 1250.00,
          status: 'APPROVED'
        },
        activities: [
          {
            id: 'act-5',
            type: 'CREATED',
            description: 'Routine audit initiated',
            timestamp: '2024-01-14T16:45:00Z'
          },
          {
            id: 'act-6',
            type: 'RESOLVED',
            description: 'Audit completed - no violations found',
            timestamp: '2024-01-18T10:30:00Z'
          }
        ]
      },
      {
        id: '4',
        caseNumber: 'US-FRAUD-2024-001',
        personId: 'person-4',
        providerId: 'provider-4',
        type: 'FRAUD',
        status: 'OPEN',
        priority: 'CRITICAL',
        riskScore: 0.95,
        description: 'Potential Medicare fraud with excessive billing for durable medical equipment. Geographic analysis shows impossible travel patterns.',
        country: 'US',
        createdAt: '2024-01-17T08:00:00Z',
        updatedAt: '2024-01-17T08:00:00Z',
        person: {
          firstName: 'Robert',
          lastName: 'Johnson',
          nationalId: 'US-123-45-6789'
        },
        provider: {
          firstName: 'Dr. James',
          lastName: 'Wilson',
          specialty: 'DME Supplier'
        },
        activities: [
          {
            id: 'act-7',
            type: 'CREATED',
            description: 'Critical fraud case created - immediate investigation required',
            timestamp: '2024-01-17T08:00:00Z'
          }
        ]
      }
    ]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'secondary'
      case 'IN_PROGRESS': return 'default'
      case 'RESOLVED': return 'outline'
      case 'CLOSED': return 'outline'
      default: return 'outline'
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'FRAUD': return 'destructive'
      case 'COMPLIANCE': return 'default'
      case 'AUDIT': return 'secondary'
      case 'INVESTIGATION': return 'outline'
      default: return 'outline'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'destructive'
      case 'HIGH': return 'destructive'
      case 'MEDIUM': return 'default'
      case 'LOW': return 'secondary'
      default: return 'secondary'
    }
  }

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600'
    if (score >= 0.6) return 'text-orange-600'
    if (score >= 0.4) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN': return <Clock className="h-4 w-4 text-gray-600" />
      case 'IN_PROGRESS': return <Play className="h-4 w-4 text-blue-600" />
      case 'RESOLVED': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'CLOSED': return <Square className="h-4 w-4 text-gray-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const filteredCases = cases.filter(case_ => {
    const matchesSearch = case_.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.person?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.person?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.provider?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         case_.provider?.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || case_.status === statusFilter
    const matchesType = typeFilter === 'all' || case_.type === typeFilter
    const matchesPriority = priorityFilter === 'all' || case_.priority === priorityFilter
    
    return matchesSearch && matchesStatus && matchesType && matchesPriority
  })

  const stats = {
    total: cases.length,
    open: cases.filter(c => c.status === 'OPEN').length,
    inProgress: cases.filter(c => c.status === 'IN_PROGRESS').length,
    resolved: cases.filter(c => c.status === 'RESOLVED').length,
    closed: cases.filter(c => c.status === 'CLOSED').length,
    fraud: cases.filter(c => c.type === 'FRAUD').length,
    compliance: cases.filter(c => c.type === 'COMPLIANCE').length,
    audit: cases.filter(c => c.type === 'AUDIT').length,
    critical: cases.filter(c => c.priority === 'CRITICAL').length,
    high: cases.filter(c => c.priority === 'HIGH').length,
    avgRiskScore: cases.reduce((sum, case_) => sum + (case_.riskScore || 0), 0) / cases.length
  }

  const handleAddNote = () => {
    if (newNote.trim() && selectedCase) {
      const note: CaseNote = {
        id: `note-${Date.now()}`,
        content: newNote.trim(),
        timestamp: new Date().toISOString(),
        isInternal: true
      }
      
      setSelectedCase({
        ...selectedCase,
        notes: [...(selectedCase.notes || []), note]
      })
      
      setNewNote('')
    }
  }

  const handleStatusChange = (newStatus: string) => {
    if (selectedCase) {
      setSelectedCase({
        ...selectedCase,
        status: newStatus as any,
        updatedAt: new Date().toISOString(),
        resolvedAt: newStatus === 'RESOLVED' ? new Date().toISOString() : selectedCase.resolvedAt
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg font-medium">Loading Cases...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Case Management</h1>
          <p className="text-muted-foreground">Investigate and resolve fraud and compliance cases</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <FileText className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Case
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
            <Gavel className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open</CardTitle>
            <Clock className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stats.open}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <Play className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Cases</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.fraud}</div>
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
      </div>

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
                  placeholder="Search cases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="FRAUD">Fraud</SelectItem>
                <SelectItem value="COMPLIANCE">Compliance</SelectItem>
                <SelectItem value="AUDIT">Audit</SelectItem>
                <SelectItem value="INVESTIGATION">Investigation</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="CRITICAL">Critical</SelectItem>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Cases Table */}
      <Card>
        <CardHeader>
          <CardTitle>Cases ({filteredCases.length})</CardTitle>
          <CardDescription>
            Manage and track investigation cases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Case Number</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCases.map((case_) => (
                  <TableRow key={case_.id}>
                    <TableCell className="font-medium">
                      <div>
                        <div className="font-semibold">{case_.caseNumber}</div>
                        <div className="text-sm text-muted-foreground">
                          {case_.person && `${case_.person.firstName} ${case_.person.lastName}`}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeColor(case_.type)}>
                        {case_.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPriorityColor(case_.priority)}>
                        {case_.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(case_.status)}
                        <Badge variant={getStatusColor(case_.status)}>
                          {case_.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {case_.riskScore !== undefined && (
                        <div className={`font-semibold ${getRiskScoreColor(case_.riskScore)}`}>
                          {(case_.riskScore * 100).toFixed(0)}%
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {case_.assignedTo || 'Unassigned'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(case_.createdAt).toLocaleDateString()}</div>
                        <div className="text-muted-foreground">
                          {new Date(case_.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedCase(case_)
                            setIsDetailDialogOpen(true)
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {case_.claim && (
                          <Badge variant="outline" className="text-xs">
                            Claim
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

      {/* Case Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Case Details</DialogTitle>
            <DialogDescription>
              Review case information and manage investigation workflow
            </DialogDescription>
          </DialogHeader>
          
          {selectedCase && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="activities">Activities</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="evidence">Evidence</TabsTrigger>
                <TabsTrigger value="workflow">Workflow</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Case Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Case Number:</span>
                        <span>{selectedCase.caseNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Type:</span>
                        <Badge variant={getTypeColor(selectedCase.type)}>
                          {selectedCase.type}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Priority:</span>
                        <Badge variant={getPriorityColor(selectedCase.priority)}>
                          {selectedCase.priority}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Status:</span>
                        <Badge variant={getStatusColor(selectedCase.status)}>
                          {selectedCase.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Country:</span>
                        <span>{selectedCase.country}</span>
                      </div>
                      {selectedCase.riskScore && (
                        <div className="flex justify-between">
                          <span className="font-medium">Risk Score:</span>
                          <span className={`font-semibold ${getRiskScoreColor(selectedCase.riskScore)}`}>
                            {(selectedCase.riskScore * 100).toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Associated Parties</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedCase.person && (
                        <div>
                          <div className="font-medium mb-2">Patient</div>
                          <div className="text-sm">
                            <div>{selectedCase.person.firstName} {selectedCase.person.lastName}</div>
                            <div className="text-muted-foreground">
                              ID: {selectedCase.person.nationalId}
                            </div>
                          </div>
                        </div>
                      )}
                      {selectedCase.provider && (
                        <div>
                          <div className="font-medium mb-2">Provider</div>
                          <div className="text-sm">
                            <div>Dr. {selectedCase.provider.firstName} {selectedCase.provider.lastName}</div>
                            <div className="text-muted-foreground">
                              {selectedCase.provider.specialty}
                            </div>
                          </div>
                        </div>
                      )}
                      {selectedCase.claim && (
                        <div>
                          <div className="font-medium mb-2">Related Claim</div>
                          <div className="text-sm">
                            <div>{selectedCase.claim.claimNumber}</div>
                            <div className="text-muted-foreground">
                              ${selectedCase.claim.totalAmount.toLocaleString()} • {selectedCase.claim.status}
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Description</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{selectedCase.description}</p>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="activities" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Activity Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedCase.activities?.map((activity) => (
                        <div key={activity.id} className="flex items-start space-x-3">
                          <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full mt-2"></div>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{activity.description}</div>
                            <div className="text-xs text-muted-foreground">
                              {activity.type} • {new Date(activity.timestamp).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="notes" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Case Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex space-x-2">
                        <Textarea
                          placeholder="Add a new note..."
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          className="flex-1"
                        />
                        <Button onClick={handleAddNote} disabled={!newNote.trim()}>
                          Add Note
                        </Button>
                      </div>
                      
                      <div className="space-y-3">
                        {selectedCase.notes?.map((note) => (
                          <div key={note.id} className="p-3 border rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <MessageSquare className="h-4 w-4" />
                                <span className="text-sm font-medium">Internal Note</span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {new Date(note.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm">{note.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="evidence" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Evidence & Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Paperclip className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No evidence documents uploaded yet</p>
                      <Button variant="outline" className="mt-4">
                        <Plus className="h-4 w-4 mr-2" />
                        Upload Evidence
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="workflow" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Workflow Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Current Status</label>
                        <div className="flex items-center space-x-2 mt-2">
                          {getStatusIcon(selectedCase.status)}
                          <Badge variant={getStatusColor(selectedCase.status)}>
                            {selectedCase.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Change Status</label>
                        <div className="flex space-x-2 mt-2">
                          {selectedCase.status !== 'IN_PROGRESS' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange('IN_PROGRESS')}
                            >
                              <Play className="h-4 w-4 mr-2" />
                              Start Investigation
                            </Button>
                          )}
                          {selectedCase.status !== 'RESOLVED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange('RESOLVED')}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Mark Resolved
                            </Button>
                          )}
                          {selectedCase.status !== 'CLOSED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusChange('CLOSED')}
                            >
                              <Square className="h-4 w-4 mr-2" />
                              Close Case
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Workflow Actions</AlertTitle>
                        <AlertDescription>
                          Changing case status will automatically log the activity and notify relevant stakeholders.
                        </AlertDescription>
                      </Alert>
                    </div>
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