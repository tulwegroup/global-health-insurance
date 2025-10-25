"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Download,
  Calendar,
  DollarSign,
  Shield,
  Users,
  FileText,
  Activity,
  Target,
  AlertTriangle,
  CheckCircle,
  PieChart,
  LineChart
} from 'lucide-react'

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('30d')
  const [country, setCountry] = useState('all')
  const [loading, setLoading] = useState(false)

  const timeRanges = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 90 days' },
    { value: '1y', label: 'Last year' }
  ]

  const countries = [
    { value: 'all', label: 'All Countries' },
    { value: 'UK', label: 'United Kingdom' },
    { value: 'US', label: 'United States' },
    { value: 'UAE', label: 'UAE/GCC' },
    { value: 'ZA', label: 'South Africa' },
    { value: 'IN', label: 'India' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' }
  ]

  const generateMockData = () => {
    return {
      overview: {
        totalClaims: 45678,
        totalAmount: 12450000,
        fraudCases: 234,
        savingsAmount: 2847500,
        avgRiskScore: 0.42,
        processingTime: 342
      },
      trends: {
        claims: [
          { date: '2024-01-01', value: 1200 },
          { date: '2024-01-02', value: 1350 },
          { date: '2024-01-03', value: 1100 },
          { date: '2024-01-04', value: 1400 },
          { date: '2024-01-05', value: 1250 },
          { date: '2024-01-06', value: 1300 },
          { date: '2024-01-07', value: 1450 }
        ],
        fraud: [
          { date: '2024-01-01', value: 8 },
          { date: '2024-01-02', value: 12 },
          { date: '2024-01-03', value: 6 },
          { date: '2024-01-04', value: 15 },
          { date: '2024-01-05', value: 10 },
          { date: '2024-01-06', value: 9 },
          { date: '2024-01-07', value: 14 }
        ],
        savings: [
          { date: '2024-01-01', value: 45000 },
          { date: '2024-01-02', value: 62000 },
          { date: '2024-01-03', value: 38000 },
          { date: '2024-01-04', value: 71000 },
          { date: '2024-01-05', value: 55000 },
          { date: '2024-01-06', value: 48000 },
          { date: '2024-01-07', value: 68000 }
        ]
      },
      distribution: {
        claimStatus: [
          { name: 'Approved', value: 65, color: 'bg-green-500' },
          { name: 'Held', value: 20, color: 'bg-yellow-500' },
          { name: 'Rejected', value: 10, color: 'bg-red-500' },
          { name: 'Pending', value: 5, color: 'bg-blue-500' }
        ],
        caseTypes: [
          { name: 'Fraud', value: 45, color: 'bg-red-500' },
          { name: 'Compliance', value: 30, color: 'bg-yellow-500' },
          { name: 'Audit', value: 20, color: 'bg-blue-500' },
          { name: 'Investigation', value: 5, color: 'bg-purple-500' }
        ],
        riskLevels: [
          { name: 'Low Risk', value: 60, color: 'bg-green-500' },
          { name: 'Medium Risk', value: 25, color: 'bg-yellow-500' },
          { name: 'High Risk', value: 12, color: 'bg-orange-500' },
          { name: 'Critical Risk', value: 3, color: 'bg-red-500' }
        ]
      },
      performance: {
        accuracy: 94.2,
        precision: 92.8,
        recall: 89.5,
        f1Score: 91.1,
        falsePositiveRate: 2.1,
        processingTime: 342
      },
      topProviders: [
        { name: 'Dr. Sarah Williams', claims: 234, amount: 456000, riskScore: 0.25 },
        { name: 'Dr. Michael Brown', claims: 189, amount: 234000, riskScore: 0.85 },
        { name: 'Dr. Emily Davis', claims: 156, amount: 189000, riskScore: 0.45 },
        { name: 'Dr. James Wilson', claims: 145, amount: 678000, riskScore: 0.92 },
        { name: 'Dr. Lisa Anderson', claims: 134, amount: 234000, riskScore: 0.32 }
      ],
      topRules: [
        { name: 'Dental Unbundling Detection', triggers: 234, accuracy: 92.5 },
        { name: 'Duplicate Prescription Detection', triggers: 189, accuracy: 88.2 },
        { name: 'Medicare Fraud Detection', triggers: 156, accuracy: 94.1 },
        { name: 'Provider Volume Anomaly', triggers: 123, accuracy: 85.6 },
        { name: 'Opioid Fraud Detection', triggers: 98, accuracy: 91.3 }
      ]
    }
  }

  const [data, setData] = useState(generateMockData())

  useEffect(() => {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
      setData(generateMockData())
      setLoading(false)
    }, 1000)
  }, [timeRange, country])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics & Reporting</h1>
          <p className="text-muted-foreground">Comprehensive insights and performance metrics</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRanges.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country.value} value={country.value}>
                  {country.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claims</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.totalClaims.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              +12.5% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(data.overview.totalAmount / 1000000).toFixed(1)}M</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              +8.3% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fraud Cases</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{data.overview.fraudCases}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-green-600" />
              -5.2% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${(data.overview.savingsAmount / 1000000).toFixed(1)}M</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              +15.7% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Risk Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(data.overview.avgRiskScore * 100).toFixed(0)}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-green-600" />
              -2.1% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing Time</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.overview.processingTime}ms</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingDown className="h-3 w-3 mr-1 text-green-600" />
              -8.4% from last period
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="top-performers">Top Performers</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LineChart className="h-5 w-5" />
                  <span>Claims Volume</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border rounded">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                    <p>Claims trend chart</p>
                    <p className="text-sm">7-day average: 1,293 claims/day</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LineChart className="h-5 w-5" />
                  <span>Fraud Detection</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border rounded">
                  <div className="text-center text-muted-foreground">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
                    <p>Fraud cases trend</p>
                    <p className="text-sm">7-day average: 10.6 cases/day</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LineChart className="h-5 w-5" />
                  <span>Savings Accumulation</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border rounded">
                  <div className="text-center text-muted-foreground">
                    <DollarSign className="h-12 w-12 mx-auto mb-2" />
                    <p>Savings trend</p>
                    <p className="text-sm">7-day total: $387K saved</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Claim Status Distribution</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.distribution.claimStatus.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${item.color} h-2 rounded-full`}
                            style={{ width: `${item.value}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.value}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Case Types</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.distribution.caseTypes.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${item.color} h-2 rounded-full`}
                            style={{ width: `${item.value}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.value}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <PieChart className="h-5 w-5" />
                  <span>Risk Levels</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.distribution.riskLevels.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`${item.color} h-2 rounded-full`}
                            style={{ width: `${item.value}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{item.value}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Model Performance Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{data.performance.accuracy}%</div>
                  <div className="text-sm text-muted-foreground">Accuracy</div>
                  <Progress value={data.performance.accuracy} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{data.performance.precision}%</div>
                  <div className="text-sm text-muted-foreground">Precision</div>
                  <Progress value={data.performance.precision} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">{data.performance.recall}%</div>
                  <div className="text-sm text-muted-foreground">Recall</div>
                  <Progress value={data.performance.recall} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">{data.performance.f1Score}%</div>
                  <div className="text-sm text-muted-foreground">F1 Score</div>
                  <Progress value={data.performance.f1Score} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">{data.performance.falsePositiveRate}%</div>
                  <div className="text-sm text-muted-foreground">False Positive Rate</div>
                  <Progress value={data.performance.falsePositiveRate} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">{data.performance.processingTime}ms</div>
                  <div className="text-sm text-muted-foreground">Avg Processing Time</div>
                  <div className="text-xs text-muted-foreground mt-2">P95 latency</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top-performers" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Top Providers by Volume</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.topProviders.map((provider, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{provider.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {provider.claims} claims • ${(provider.amount / 1000).toFixed(0)}K
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-semibold ${
                          provider.riskScore >= 0.8 ? 'text-red-600' : 
                          provider.riskScore >= 0.6 ? 'text-orange-600' : 'text-green-600'
                        }`}>
                          {(provider.riskScore * 100).toFixed(0)}%
                        </div>
                        <div className="text-xs text-muted-foreground">Risk Score</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Top Performing Rules</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.topRules.map((rule, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{rule.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {rule.triggers} triggers
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">
                          {rule.accuracy}%
                        </div>
                        <div className="text-xs text-muted-foreground">Accuracy</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}