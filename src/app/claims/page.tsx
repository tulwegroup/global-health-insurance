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
  FileText, 
  Search, 
  Filter, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  XCircle,
  TrendingUp,
  Calendar,
  DollarSign,
  User,
  Building,
  Plus,
  Download,
  RefreshCw
} from 'lucide-react'

interface Claim {
  id: string
  claimNumber: string
  personId: string
  providerId: string
  facilityId?: string
  submissionDate: string
  serviceDate: string
  totalAmount: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'HELD' | 'INVESTIGATING'
  country: string
  lineOfBusiness?: string
  riskScore?: number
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
  facility?: {
    name: string
    type?: string
  }
  items: ClaimItem[]
  cases?: Array<{
    id: string
    type: string
    priority: string
    status: string
  }>
}

interface ClaimItem {
  id: string
  procedureCode: string
  description?: string
  quantity: number
  unitPrice: number
  totalPrice: number
  diagnosisCodes?: string
}

export default function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [countryFilter, setCountryFilter] = useState<string>('all')
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)

  useEffect(() => {
    loadClaims()
  }, [])

  const loadClaims = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/claims?limit=50')
      if (response.ok) {
        const data = await response.json()
        setClaims(data.claims || [])
      } else {
        // Fallback to mock data
        setClaims(generateMockClaims())
      }
    } catch (error) {
      console.error('Error loading claims:', error)
      setClaims(generateMockClaims())
    } finally {
      setLoading(false)
    }
  }

  const generateMockClaims = (): Claim[] => {
    return [
      {
        id: '1',
        claimNumber: 'CLAIM-2024-001',
        personId: 'person-1',
        providerId: 'provider-1',
        facilityId: 'facility-1',
        submissionDate: '2024-01-15T10:30:00Z',
        serviceDate: '2024-01-14T09:00:00Z',
        totalAmount: 1250.00,
        status: 'APPROVED',
        country: 'UK',
        lineOfBusiness: 'Medical',
        riskScore: 0.25,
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
        facility: {
          name: 'London General Hospital',
          type: 'Hospital'
        },
        items: [
          {
            id: '1-1',
            procedureCode: 'GP-CONSULT',
            description: 'General Practice Consultation',
            quantity: 1,
            unitPrice: 150.00,
            totalPrice: 150.00,
            diagnosisCodes: '["Z00.0"]'
          },
          {
            id: '1-2',
            procedureCode: 'LAB-BLOOD',
            description: 'Blood Test',
            quantity: 1,
            unitPrice: 100.00,
            totalPrice: 100.00,
            diagnosisCodes: '["Z00.0"]'
          }
        ]
      },
      {
        id: '2',
        claimNumber: 'CLAIM-2024-002',
        personId: 'person-2',
        providerId: 'provider-2',
        facilityId: 'facility-2',
        submissionDate: '2024-01-16T14:15:00Z',
        serviceDate: '2024-01-15T11:30:00Z',
        totalAmount: 180.00,
        status: 'HELD',
        country: 'UK',
        lineOfBusiness: 'Dental',
        riskScore: 0.85,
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
        facility: {
          name: 'Manchester Dental Clinic',
          type: 'Clinic'
        },
        items: [
          {
            id: '2-1',
            procedureCode: 'DENTAL-CHECKUP',
            description: 'Dental Checkup',
            quantity: 1,
            unitPrice: 80.00,
            totalPrice: 80.00,
            diagnosisCodes: '["Z01.2"]'
          },
          {
            id: '2-2',
            procedureCode: 'SCALE_POLISH',
            description: 'Scale and Polish',
            quantity: 1,
            unitPrice: 100.00,
            totalPrice: 100.00,
            diagnosisCodes: '["Z01.2"]'
          }
        ],
        cases: [
          {
            id: 'case-1',
            type: 'FRAUD',
            priority: 'HIGH',
            status: 'OPEN'
          }
        ]
      },
      {
        id: '3',
        claimNumber: 'CLAIM-2024-003',
        personId: 'person-3',
        providerId: 'provider-3',
        facilityId: 'facility-3',
        submissionDate: '2024-01-17T09:45:00Z',
        serviceDate: '2024-01-16T16:00:00Z',
        totalAmount: 85.50,
        status: 'PENDING',
        country: 'UK',
        lineOfBusiness: 'Pharmacy',
        riskScore: 0.45,
        person: {
          firstName: 'Robert',
          lastName: 'Johnson',
          nationalId: 'UK-456789123'
        },
        provider: {
          firstName: 'Dr. Emily',
          lastName: 'Davis',
          specialty: 'Pharmacy'
        },
        facility: {
          name: 'Birmingham Pharmacy',
          type: 'Pharmacy'
        },
        items: [
          {
            id: '3-1',
            procedureCode: 'MED-ANTIBIOTIC',
            description: 'Antibiotic Medication',
            quantity: 1,
            unitPrice: 85.50,
            totalPrice: 85.50,
            diagnosisCodes: '["J06.9"]'
          }
        ]
      }
    ]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'default'
      case 'HELD': return 'secondary'
      case 'REJECTED': return 'destructive'
      case 'PENDING': return 'outline'
      case 'INVESTIGATING': return 'secondary'
      default: return 'outline'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'HELD': return <Clock className="h-4 w-4 text-orange-600" />
      case 'REJECTED': return <XCircle className="h-4 w-4 text-red-600" />
      case 'PENDING': return <Clock className="h-4 w-4 text-gray-600" />
      case 'INVESTIGATING': return <AlertTriangle className="h-4 w-4 text-orange-600" />
      default: return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600'
    if (score >= 0.6) return 'text-orange-600'
    if (score >= 0.4) return 'text-yellow-600'
    return 'text-green-600'
  }

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.claimNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.person?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.person?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.provider?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         claim.provider?.lastName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter
    const matchesCountry = countryFilter === 'all' || claim.country === countryFilter
    
    return matchesSearch && matchesStatus && matchesCountry
  })

  const stats = {
    total: claims.length,
    approved: claims.filter(c => c.status === 'APPROVED').length,
    held: claims.filter(c => c.status === 'HELD').length,
    rejected: claims.filter(c => c.status === 'REJECTED').length,
    pending: claims.filter(c => c.status === 'PENDING').length,
    investigating: claims.filter(c => c.status === 'INVESTIGATING').length,
    totalAmount: claims.reduce((sum, claim) => sum + claim.totalAmount, 0),
    avgRiskScore: claims.reduce((sum, claim) => sum + (claim.riskScore || 0), 0) / claims.length
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium">Loading Claims...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Claims Management</h1>
          <p className="text-muted-foreground">Monitor and analyze healthcare claims</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Claim
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Held</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.held}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalAmount.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getRiskScoreColor(stats.avgRiskScore)}`}>
              {(stats.avgRiskScore * 100).toFixed(0)}%
            </div>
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
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search claims..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="HELD">Held</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="INVESTIGATING">Investigating</SelectItem>
              </SelectContent>
            </Select>
            <Select value={countryFilter} onValueChange={setCountryFilter}>
              <SelectTrigger className="w-full sm:w-48">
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
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardHeader>
          <CardTitle>Claims ({filteredClaims.length})</CardTitle>
          <CardDescription>
            Review and manage healthcare claims
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Claim Number</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClaims.map((claim) => (
                  <TableRow key={claim.id}>
                    <TableCell className="font-medium">
                      <div>
                        <div className="font-semibold">{claim.claimNumber}</div>
                        <div className="text-sm text-muted-foreground">{claim.lineOfBusiness}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">
                            {claim.person?.firstName} {claim.person?.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {claim.person?.nationalId}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">
                            Dr. {claim.provider?.firstName} {claim.provider?.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {claim.provider?.specialty}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">
                        ${claim.totalAmount.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {claim.items.length} items
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(claim.status)}
                        <Badge variant={getStatusColor(claim.status)}>
                          {claim.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      {claim.riskScore !== undefined && (
                        <div className="flex items-center space-x-2">
                          <div className={`font-semibold ${getRiskScoreColor(claim.riskScore)}`}>
                            {(claim.riskScore * 100).toFixed(0)}%
                          </div>
                          <Progress 
                            value={claim.riskScore * 100} 
                            className="w-12 h-2"
                          />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(claim.submissionDate).toLocaleDateString()}</div>
                        <div className="text-muted-foreground">
                          {new Date(claim.submissionDate).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedClaim(claim)
                            setIsDetailDialogOpen(true)
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {claim.cases && claim.cases.length > 0 && (
                          <Badge variant="destructive" className="text-xs">
                            {claim.cases.length} Case{claim.cases.length > 1 ? 's' : ''}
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

      {/* Claim Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Claim Details</DialogTitle>
            <DialogDescription>
              Review claim information and associated risk factors
            </DialogDescription>
          </DialogHeader>
          
          {selectedClaim && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="items">Items</TabsTrigger>
                <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
                <TabsTrigger value="cases">Cases</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Claim Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Claim Number:</span>
                        <span>{selectedClaim.claimNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Status:</span>
                        <Badge variant={getStatusColor(selectedClaim.status)}>
                          {selectedClaim.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Total Amount:</span>
                        <span className="font-semibold">${selectedClaim.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Line of Business:</span>
                        <span>{selectedClaim.lineOfBusiness}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Country:</span>
                        <span>{selectedClaim.country}</span>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Patient Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Name:</span>
                        <span>{selectedClaim.person?.firstName} {selectedClaim.person?.lastName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">National ID:</span>
                        <span>{selectedClaim.person?.nationalId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Service Date:</span>
                        <span>{new Date(selectedClaim.serviceDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Submission Date:</span>
                        <span>{new Date(selectedClaim.submissionDate).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
              
              <TabsContent value="items" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Claim Items ({selectedClaim.items.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Procedure Code</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Unit Price</TableHead>
                            <TableHead>Total Price</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedClaim.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.procedureCode}</TableCell>
                              <TableCell>{item.description}</TableCell>
                              <TableCell>{item.quantity}</TableCell>
                              <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                              <TableCell className="font-semibold">${item.totalPrice.toFixed(2)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="risk" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Risk Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedClaim.riskScore !== undefined ? (
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="font-medium">Overall Risk Score</span>
                            <span className={`font-semibold ${getRiskScoreColor(selectedClaim.riskScore)}`}>
                              {(selectedClaim.riskScore * 100).toFixed(0)}%
                            </span>
                          </div>
                          <Progress value={selectedClaim.riskScore * 100} className="h-3" />
                        </div>
                        
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertTitle>Risk Assessment</AlertTitle>
                          <AlertDescription>
                            {selectedClaim.riskScore >= 0.8 && "High risk claim detected. Immediate review recommended."}
                            {selectedClaim.riskScore >= 0.6 && selectedClaim.riskScore < 0.8 && "Medium risk claim. Review within 24 hours."}
                            {selectedClaim.riskScore >= 0.4 && selectedClaim.riskScore < 0.6 && "Low to medium risk claim. Standard review process."}
                            {selectedClaim.riskScore < 0.4 && "Low risk claim. Can be auto-approved."}
                          </AlertDescription>
                        </Alert>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Risk score not available for this claim.</p>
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
                    {selectedClaim.cases && selectedClaim.cases.length > 0 ? (
                      <div className="space-y-4">
                        {selectedClaim.cases.map((case_) => (
                          <div key={case_.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                              <div className="font-medium">{case_.type} Case</div>
                              <div className="text-sm text-muted-foreground">
                                Priority: {case_.priority} • Status: {case_.status}
                              </div>
                            </div>
                            <Button variant="outline" size="sm">
                              View Case
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No cases associated with this claim.</p>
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