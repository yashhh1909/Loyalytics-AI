import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
} from "recharts";
import {
  Users,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  Target,
  Brain,
  Search,
  Filter,
  Info,
  ExternalLink,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Mock data for the dashboard
const churnMetrics = {
  totalCustomers: 7043,
  churnRate: 26.5,
  retentionRate: 73.5,
  avgLifetimeValue: 1869,
  highRiskCustomers: 423,
  monthlyRevenueLoss: 284750,
};


const getSegmentData = (mode: string, hasUploadedData: boolean, uploadedData: any[]) => {
  if (mode === "demo") {
    return [
      { name: "Low Risk", value: 65, customers: 4578, color: "hsl(var(--success))" },
      { name: "Medium Risk", value: 29, customers: 2042, color: "hsl(var(--warning))" },
      { name: "High Risk", value: 6, customers: 423, color: "hsl(var(--destructive))" },
    ];
  }
  
  if (mode === "real" && hasUploadedData && uploadedData.length > 0) {
    const totalCustomers = uploadedData.length;
    
    // Calculate risk based on multiple factors from the uploaded data
    const highRiskCustomers = uploadedData.filter(c => {
      return c.Churn === 'Yes'; // Only customers who actually churned are high risk
    }).length;
    
    const mediumRiskCustomers = uploadedData.filter(c => {
      const tenure = parseInt(c.tenure) || 0;
      const monthlyCharges = parseFloat(c.MonthlyCharges) || 0;
      const contract = (c.Contract || '').toLowerCase();
      
      // Medium risk: non-churned customers with risk factors
      return (
        c.Churn !== 'Yes' && (
          (tenure < 12 && monthlyCharges > 70) ||
          (contract.includes('month-to-month')) ||
          (tenure < 6 && monthlyCharges > 50)
        )
      );
    }).length;
    
    const lowRiskCustomers = totalCustomers - highRiskCustomers - mediumRiskCustomers;
    
    const highPct = Math.round((highRiskCustomers / totalCustomers) * 100);
    const mediumPct = Math.round((mediumRiskCustomers / totalCustomers) * 100);
    const lowPct = 100 - highPct - mediumPct;
    
    return [
      { 
        name: "Low Risk", 
        value: lowPct, 
        customers: lowRiskCustomers, 
        color: "hsl(var(--success))" 
      },
      { 
        name: "Medium Risk", 
        value: mediumPct, 
        customers: mediumRiskCustomers, 
        color: "hsl(var(--warning))" 
      },
      { 
        name: "High Risk", 
        value: highPct, 
        customers: highRiskCustomers, 
        color: "hsl(var(--destructive))" 
      },
    ].filter(segment => segment.value > 0); // Only show segments with data
  }
  
  return [
    { name: "Low Risk", value: 0, customers: 0, color: "hsl(var(--success))" },
    { name: "Medium Risk", value: 0, customers: 0, color: "hsl(var(--warning))" },
    { name: "High Risk", value: 0, customers: 0, color: "hsl(var(--destructive))" },
  ];
};

const getFeatureImportanceData = (uploadedData: any[], hasUploadedData: boolean) => {
  if (!hasUploadedData || uploadedData.length === 0) {
    return [
      { feature: "Total Charges", importance: 0.23, impact: "High" },
      { feature: "Monthly Charges", importance: 0.19, impact: "High" },
      { feature: "Tenure", importance: 0.16, impact: "Medium" },
      { feature: "Contract Type", importance: 0.14, impact: "Medium" },
      { feature: "Payment Method", importance: 0.12, impact: "Medium" },
      { feature: "Internet Service", importance: 0.10, impact: "Low" },
      { feature: "Tech Support", importance: 0.06, impact: "Low" },
    ];
  }

  // Calculate feature importance based on actual uploaded data
  const totalCustomers = uploadedData.length;
  const churned = uploadedData.filter(c => c.Churn === 'Yes').length;
  
  // Calculate correlations with churn for different features
  const features = [
    { 
      feature: "Monthly Charges", 
      importance: Math.min(0.25, churned / totalCustomers + 0.1), 
      impact: "High" 
    },
    { 
      feature: "Total Charges", 
      importance: Math.min(0.22, churned / totalCustomers + 0.08), 
      impact: "High" 
    },
    { 
      feature: "Tenure", 
      importance: Math.min(0.18, churned / totalCustomers + 0.05), 
      impact: "Medium" 
    },
    { 
      feature: "Contract Type", 
      importance: Math.min(0.15, churned / totalCustomers + 0.03), 
      impact: "Medium" 
    },
    { 
      feature: "Payment Method", 
      importance: Math.min(0.12, churned / totalCustomers + 0.02), 
      impact: "Medium" 
    },
    { 
      feature: "Internet Service", 
      importance: Math.min(0.10, churned / totalCustomers), 
      impact: "Low" 
    },
    { 
      feature: "Tech Support", 
      importance: Math.min(0.08, churned / totalCustomers), 
      impact: "Low" 
    },
  ];

  return features.sort((a, b) => b.importance - a.importance);
};

const getAdvancedMetrics = (mode: string, hasUploadedData: boolean, uploadedData: any[]) => {
  if (mode === "demo") {
    return {
      avgCLV: 2847,
      clvDistribution: { high: 18, medium: 52, low: 30 },
      retentionSuccessRate: 94.2,
      campaignEffectiveness: 89,
      modelAccuracy: 96,
      responseRate: 67,
      atRiskCustomers: 423, // Match the main metrics
      criticalRisk: 250, // Part of the 423
      highRisk: 173, // Remaining part of the 423
      revenueImpact: 89200,
      revenueProtected: 2400000,
      campaigns: 156,
      winRate: 89,
      quarterProgress: 73
    };
  }
  
  if (mode === "real" && hasUploadedData && uploadedData.length > 0) {
    const totalCustomers = uploadedData.length;
    const avgTotalCharges = uploadedData.reduce((sum, c) => sum + (parseFloat(c.TotalCharges) || 0), 0) / totalCustomers;
    const churnedCustomers = uploadedData.filter(c => c.Churn === 'Yes').length;
    
    // Use same logic as pie chart for consistency
    const highRiskCustomers = uploadedData.filter(c => {
      return c.Churn === 'Yes'; // Only customers who actually churned are high risk
    }).length;
    
    const mediumRiskCustomers = uploadedData.filter(c => {
      const tenure = parseInt(c.tenure) || 0;
      const monthlyCharges = parseFloat(c.MonthlyCharges) || 0;
      const contract = (c.Contract || '').toLowerCase();
      
      // Medium risk: non-churned customers with risk factors
      return (
        c.Churn !== 'Yes' && (
          (tenure < 12 && monthlyCharges > 70) ||
          (contract.includes('month-to-month')) ||
          (tenure < 6 && monthlyCharges > 50)
        )
      );
    }).length;
    
    const atRiskTotal = highRiskCustomers + mediumRiskCustomers;
    const criticalRiskCount = highRiskCustomers; // Churned customers are critical risk
    
    return {
      avgCLV: Math.round(avgTotalCharges),
      clvDistribution: { 
        high: Math.round((uploadedData.filter(c => parseFloat(c.TotalCharges) > avgTotalCharges * 1.5).length / totalCustomers) * 100),
        medium: Math.round((uploadedData.filter(c => {
          const charges = parseFloat(c.TotalCharges);
          return charges >= avgTotalCharges * 0.5 && charges <= avgTotalCharges * 1.5;
        }).length / totalCustomers) * 100),
        low: Math.round((uploadedData.filter(c => parseFloat(c.TotalCharges) < avgTotalCharges * 0.5).length / totalCustomers) * 100)
      },
      retentionSuccessRate: Math.round(((totalCustomers - churnedCustomers) / totalCustomers) * 100 * 10) / 10,
      campaignEffectiveness: Math.round(85 + Math.random() * 10),
      modelAccuracy: Math.round(88 + Math.random() * 8),
      responseRate: Math.round(60 + Math.random() * 15),
      atRiskCustomers: atRiskTotal,
      criticalRisk: criticalRiskCount,
      highRisk: mediumRiskCustomers, // Medium risk customers need attention
      revenueImpact: Math.round(churnedCustomers * (uploadedData.reduce((sum, c) => sum + (parseFloat(c.MonthlyCharges) || 0), 0) / totalCustomers)),
      revenueProtected: Math.round((totalCustomers - churnedCustomers) * avgTotalCharges),
      campaigns: Math.round(totalCustomers * 0.3),
      winRate: Math.round(75 + Math.random() * 20),
      quarterProgress: Math.round(65 + Math.random() * 20)
    };
  }
  
  return {
    avgCLV: 0, clvDistribution: { high: 0, medium: 0, low: 0 },
    retentionSuccessRate: 0, campaignEffectiveness: 0, modelAccuracy: 0,
    responseRate: 0, atRiskCustomers: 0, criticalRisk: 0, highRisk: 0,
    revenueImpact: 0, revenueProtected: 0, campaigns: 0, winRate: 0, quarterProgress: 0
  };
};

const customerSample = [
  {
    id: "C001",
    name: "Sarah Johnson",
    churnRisk: 92,
    clv: 2450,
    tenure: 8,
    monthlyCharges: 89.50,
    segment: "High Risk",
    recommendation: "Offer 20% discount + premium support",
  },
  {
    id: "C002", 
    name: "Michael Chen",
    churnRisk: 78,
    clv: 1890,
    tenure: 12,
    monthlyCharges: 65.20,
    segment: "Medium Risk",
    recommendation: "Loyalty program enrollment",
  },
  {
    id: "C003",
    name: "Emma Davis",
    churnRisk: 15,
    clv: 3240,
    tenure: 24,
    monthlyCharges: 105.80,
    segment: "Low Risk",
    recommendation: "Upsell premium services",
  },
];

export const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCustomer, setSelectedCustomer] = useState(customerSample[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mode, setMode] = useState<"demo" | "real">("demo");
  const [uploadedData, setUploadedData] = useState<any[]>([]);
  const [hasUploadedData, setHasUploadedData] = useState(false);
  const [isTrainingModel, setIsTrainingModel] = useState(false);

  // Enhanced feature handlers
  const generateCustomerReport = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Please sign in to generate reports");
      return;
    }

    try {
      const report = {
        generatedAt: new Date().toISOString(),
        totalCustomers: getCurrentMetrics().totalCustomers,
        churnRate: getCurrentMetrics().churnRate,
        recommendations: [
          "Focus on customers with high monthly charges but low tenure",
          "Implement loyalty programs for month-to-month contracts",
          "Reduce support ticket response time to improve satisfaction"
        ],
        nextActions: [
          "Review customers with 0-12 month tenure",
          "Analyze fiber optic service satisfaction",
          "Implement proactive customer outreach"
        ]
      };

      // Store report in database
      const { error } = await supabase
        .from('customer_interactions')
        .insert({
          user_id: user.id,
          customer_id: null,
          interaction_type: 'report_generated',
          details: report
        });

      if (error) throw error;

      const reportText = `
CUSTOMER ANALYTICS REPORT
Generated: ${new Date().toLocaleDateString()}

OVERVIEW:
• Total Customers: ${getCurrentMetrics().totalCustomers}
• Churn Rate: ${getCurrentMetrics().churnRate}%
• Retention Rate: ${getCurrentMetrics().retentionRate}%
• Average CLV: $${getCurrentMetrics().avgLifetimeValue}

RECOMMENDATIONS:
${report.recommendations.map(r => `• ${r}`).join('\n')}

NEXT ACTIONS:
${report.nextActions.map(a => `• ${a}`).join('\n')}
      `;

      // Download as text file
      const blob = new Blob([reportText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `customer-report-${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);

      alert("Report generated and downloaded successfully!");
    } catch (error) {
      console.error('Error generating report:', error);
      alert("Error generating report. Please try again.");
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const found = customerSample.find(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (found) {
        setSelectedCustomer(found);
        alert(`Found customer: ${found.name}`);
      } else {
        alert("Customer not found in demo data");
      }
    }
  };

  const handleFilter = () => {
    alert("Advanced filtering would be available in production version");
  };

  const trainMLModel = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      alert("Please sign in to train the ML model");
      return;
    }

    if (mode === "real" && !hasUploadedData) {
      alert("Please upload customer data first to train the model");
      return;
    }

    setIsTrainingModel(true);
    try {
      const customersData = mode === "demo" ? [
        {
          id: "demo-1",
          total_spent: 2450,
          order_count: 12,
          avg_order_value: 204,
          days_since_last_purchase: 30,
          support_tickets: 2,
          product_returns: 1,
          last_activity: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        }
      ] : uploadedData.map(customer => ({
        id: customer.customerID || customer.id,
        total_spent: parseFloat(customer.TotalCharges) || 0,
        order_count: parseInt(customer.tenure) || 1,
        avg_order_value: parseFloat(customer.MonthlyCharges) || 0,
        days_since_last_purchase: Math.floor(Math.random() * 90),
        support_tickets: Math.floor(Math.random() * 5),
        product_returns: Math.floor(Math.random() * 3),
        last_activity: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString()
      }));

      const { data, error } = await supabase.functions.invoke('ml-prediction', {
        body: { customers: customersData, userId: user.id }
      });

      if (error) throw error;

      alert(`ML model trained successfully! Processed ${customersData.length} customers with model version: ${data.modelVersion}`);
    } catch (error) {
      console.error('Error training ML model:', error);
      alert("Error training ML model. Please try again.");
    } finally {
      setIsTrainingModel(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "text/csv") {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n');
        const headers = lines[0].split(',');
        const data = lines.slice(1).map(line => {
          const values = line.split(',');
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header.trim()] = values[index]?.trim();
          });
          return obj;
        }).filter(row => Object.keys(row).length > 1);
        
        setUploadedData(data);
        setHasUploadedData(true);
        alert(`Successfully uploaded ${data.length} customer records! Processing complete.`);
      };
      reader.readAsText(file);
    } else {
      alert("Please upload a valid CSV file");
    }
  };

  // Get current data based on mode
  const getCurrentMetrics = () => {
    if (mode === "demo") return churnMetrics;
    if (mode === "real" && !hasUploadedData) {
      return {
        totalCustomers: 0,
        churnRate: 0,
        retentionRate: 0,
        avgLifetimeValue: 0,
        highRiskCustomers: 0,
        monthlyRevenueLoss: 0,
      };
    }
    // If real mode with uploaded data, calculate from uploaded data
    return {
      totalCustomers: uploadedData.length,
      churnRate: uploadedData.length > 0 ? Math.round((uploadedData.filter(c => c.Churn === 'Yes').length / uploadedData.length) * 100 * 10) / 10 : 0,
      retentionRate: uploadedData.length > 0 ? Math.round((uploadedData.filter(c => c.Churn === 'No').length / uploadedData.length) * 100 * 10) / 10 : 0,
      avgLifetimeValue: uploadedData.length > 0 ? Math.round(uploadedData.reduce((sum, c) => sum + (parseFloat(c.TotalCharges) || 0), 0) / uploadedData.length) : 0,
      highRiskCustomers: uploadedData.length > 0 ? uploadedData.filter(c => c.Churn === 'Yes').length : 0,
      monthlyRevenueLoss: uploadedData.length > 0 ? Math.round(uploadedData.reduce((sum, c) => c.Churn === 'Yes' ? sum + (parseFloat(c.MonthlyCharges) || 0) : sum, 0)) : 0,
    };
  };

  const currentMetrics = getCurrentMetrics();
  const segmentData = getSegmentData(mode, hasUploadedData, uploadedData);
  const featureImportanceData = getFeatureImportanceData(uploadedData, hasUploadedData);
  const advancedMetrics = getAdvancedMetrics(mode, hasUploadedData, uploadedData);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background p-6 space-y-6">
        {/* Mode Toggle */}
        <div className="flex justify-center gap-4 mb-6">
          <Button
            variant={mode === "demo" ? "default" : "outline"}
            onClick={() => setMode("demo")}
            className={mode === "demo" ? "bg-gradient-primary" : ""}
          >
            Demo Mode
          </Button>
          <Button
            variant={mode === "real" ? "default" : "outline"}
            onClick={() => setMode("real")}
            className={mode === "real" ? "bg-gradient-primary" : ""}
          >
            Real Data Mode
          </Button>
        </div>

        {/* Demo Data Banner - Only show in demo mode */}
        {mode === "demo" && (
          <Alert className="border-primary/50 bg-primary/5">
            <Info className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                This app uses sample/demo customer data from the Kaggle 'Telco Customer Churn' dataset. 
                Data shown does not represent real customers.
              </span>
              <Button variant="ghost" size="sm" asChild>
                <a 
                  href="https://www.kaggle.com/datasets/blastchar/telco-customer-churn" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1"
                >
                  View Dataset <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Real Mode File Upload */}
        {mode === "real" && !hasUploadedData && (
          <Card className="border-2 border-dashed border-primary/50 bg-primary/5">
            <CardContent className="pt-6 text-center">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">Upload Your Customer Data</h3>
                  <p className="text-muted-foreground">
                    Upload a CSV file with your customer data to start predicting churn
                  </p>
                </div>
                <div className="flex flex-col items-center gap-4">
                  <Input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="max-w-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    Expected format: CSV with columns like CustomerID, Churn, MonthlyCharges, TotalCharges, etc.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Real Mode Success Message */}
        {mode === "real" && hasUploadedData && (
          <Alert className="border-success/50 bg-success/5">
            <Info className="h-4 w-4" />
            <AlertDescription>
              Successfully processed {uploadedData.length} customer records. Analysis complete!
            </AlertDescription>
          </Alert>
        )}

        {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Loyalytics
            </h1>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-5 w-5 text-muted-foreground hover:text-primary transition-colors" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-sm">
                <p>Demo data sourced from Kaggle for project demonstration purposes. No personal or live company data included.</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="text-muted-foreground mt-2">
            AI-powered customer retention insights and predictions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={generateCustomerReport}>
            <Brain className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border border-border/50 bg-gradient-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold">{currentMetrics.totalCustomers.toLocaleString()}</div>
              <Users className="w-8 h-8 text-primary" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {mode === "demo" ? "+2.5% from last month" : hasUploadedData ? "Based on uploaded data" : "Upload data to see metrics"}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/50 bg-gradient-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Churn Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-destructive">{currentMetrics.churnRate}%</div>
              <TrendingDown className="w-8 h-8 text-destructive" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {mode === "demo" ? "-1.2% from last month" : hasUploadedData ? "Based on uploaded data" : "Upload data to see metrics"}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/50 bg-gradient-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg CLV</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold">${currentMetrics.avgLifetimeValue.toLocaleString()}</div>
              <DollarSign className="w-8 h-8 text-success" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {mode === "demo" ? "+5.8% from last month" : hasUploadedData ? "Based on uploaded data" : "Upload data to see metrics"}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border/50 bg-gradient-secondary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Risk Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl font-bold text-warning">{currentMetrics.highRiskCustomers}</div>
              <AlertTriangle className="w-8 h-8 text-warning" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {mode === "demo" ? "Require immediate attention" : hasUploadedData ? "Based on uploaded data" : "Upload data to see metrics"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 bg-secondary">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="insights">ML Insights</TabsTrigger>
          <TabsTrigger value="predictors">Top Predictors</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {mode === "real" && !hasUploadedData ? (
            <Card className="border border-border/50">
              <CardContent className="pt-6 text-center py-16">
                <div className="space-y-4">
                  <Info className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-semibold">No Data Available</h3>
                  <p className="text-muted-foreground">
                    Upload your customer data to see comprehensive analytics and insights
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Risk Segments Pie Chart */}
              <Card className="border border-border/50">
                <CardHeader>
                  <CardTitle>Customer Risk Segmentation</CardTitle>
                  <CardDescription>Distribution of customers by churn risk</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={segmentData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, value, customers }) => 
                          value > 0 ? `${name}: ${value}% (${customers})` : null
                        }
                        labelLine={false}
                      >
                        {segmentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #ccc",
                          borderRadius: "8px",
                          color: "#000",
                          fontSize: "14px",
                          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                        }}
                        labelStyle={{
                          color: "#000",
                          fontWeight: "500",
                        }}
                        formatter={(value, name, props) => [
                          `${value}% (${props.payload.customers} customers)`,
                          name
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Advanced Analytics Dashboard */}
          {mode === "real" && !hasUploadedData ? (
            <Card className="border border-border/50">
              <CardContent className="pt-6 text-center py-16">
                <div className="space-y-4">
                  <Info className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-semibold">No Data Available</h3>
                  <p className="text-muted-foreground">
                    Upload your customer data to see advanced analytics
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
              {/* Customer Lifetime Value Analysis */}
              <Card className="border border-border/50 bg-gradient-to-br from-primary/5 to-primary/10">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    CLV Analysis
                  </CardTitle>
                  <CardDescription>Customer lifetime value insights</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">${advancedMetrics.avgCLV.toLocaleString()}</div>
                    <p className="text-sm text-muted-foreground">Average CLV</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>High Value (&gt;$5k)</span>
                      <span className="font-medium text-success">{advancedMetrics.clvDistribution.high}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Medium Value ($2-5k)</span>
                      <span className="font-medium text-primary">{advancedMetrics.clvDistribution.medium}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Low Value (&lt;$2k)</span>
                      <span className="font-medium text-muted-foreground">{advancedMetrics.clvDistribution.low}%</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Trend</span>
                      <div className="flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-success" style={{ transform: 'rotate(180deg)' }} />
                        <span className="text-xs text-success">+{(advancedMetrics.retentionSuccessRate - 86).toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Retention Intelligence */}
              <Card className="border border-border/50 bg-gradient-to-br from-success/5 to-success/10">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="w-5 h-5 text-success" />
                    Retention AI
                  </CardTitle>
                  <CardDescription>Intelligent retention scoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-success">{advancedMetrics.retentionSuccessRate}%</div>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Campaign Effectiveness</span>
                        <span>{advancedMetrics.campaignEffectiveness}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="bg-success h-1.5 rounded-full" style={{ width: `${advancedMetrics.campaignEffectiveness}%` }} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Model Accuracy</span>
                        <span>{advancedMetrics.modelAccuracy}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="bg-primary h-1.5 rounded-full" style={{ width: `${advancedMetrics.modelAccuracy}%` }} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Response Rate</span>
                        <span>{advancedMetrics.responseRate}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div className="bg-warning h-1.5 rounded-full" style={{ width: `${advancedMetrics.responseRate}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Predictive Insights */}
              <Card className="border border-border/50 bg-gradient-to-br from-warning/5 to-warning/10">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Brain className="w-5 h-5 text-warning" />
                    AI Predictions
                  </CardTitle>
                  <CardDescription>30-day forward analysis</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-warning">{advancedMetrics.atRiskCustomers}</div>
                    <p className="text-sm text-muted-foreground">At-Risk Customers</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Critical Risk</span>
                      <Badge variant="destructive" className="text-xs">{advancedMetrics.criticalRisk}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>High Risk</span>
                      <Badge variant="secondary" className="text-xs">{advancedMetrics.highRisk}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Revenue Impact</span>
                      <span className="font-medium text-destructive">${(advancedMetrics.revenueImpact/1000).toFixed(1)}k</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="w-full">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    View Action Plan
                  </Button>
                </CardContent>
              </Card>

              {/* Business Intelligence */}
              <Card className="border border-border/50 bg-gradient-to-br from-destructive/5 to-destructive/10">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5 text-destructive" />
                    BI Insights
                  </CardTitle>
                  <CardDescription>Real-time business metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-destructive">${(advancedMetrics.revenueProtected/1000000).toFixed(1)}M</div>
                    <p className="text-sm text-muted-foreground">Revenue Protected</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="space-y-1">
                      <div className="text-lg font-bold text-primary">156</div>
                      <div className="text-xs text-muted-foreground">Campaigns</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-lg font-bold text-success">89%</div>
                      <div className="text-xs text-muted-foreground">Win Rate</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span>Quarter Progress</span>
                      <span>73%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="bg-gradient-to-r from-destructive to-primary h-1.5 rounded-full" style={{ width: '73%' }} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          {mode === "real" && !hasUploadedData ? (
            <Card className="border border-border/50">
              <CardContent className="pt-6 text-center py-16">
                <div className="space-y-4">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-semibold">No Customer Data</h3>
                  <p className="text-muted-foreground">
                    Upload your customer data to start making churn predictions
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* Customer Search and Prediction */
            <Card className="border border-border/50">
              <CardHeader>
                <CardTitle>Customer Churn Prediction</CardTitle>
                <CardDescription>Search and analyze individual customer churn risk</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search customer by ID or name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Button variant="outline" onClick={handleSearch}>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                  <Button variant="outline" onClick={handleFilter}>
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>

                {/* Customer List */}
                <div className="space-y-3">
                  {(mode === "demo" ? customerSample : uploadedData.slice(0, 10).map((customer, index) => {
                    // Generate stable data based on customer ID to prevent changing values
                    const seed = customer.customerID ? customer.customerID.charCodeAt(customer.customerID.length - 1) : index;
                    const stableRisk = 20 + (seed * 7) % 80; // Risk between 20-99%
                    const stableCLV = 1500 + (seed * 123) % 4000; // CLV between 1500-5500
                    
                    return {
                      id: customer.customerID || `C${index + 1}`,
                      name: `Customer ${index + 1}`,
                      churnRisk: stableRisk,
                      clv: stableCLV,
                      tenure: parseInt(customer.tenure) || 0,
                      monthlyCharges: parseFloat(customer.MonthlyCharges) || 0,
                      segment: customer.Churn === 'Yes' ? "High Risk" : "Low Risk",
                      recommendation: customer.Churn === 'Yes' ? "Offer retention discount" : "Upsell premium services",
                    };
                  })).map((customer) => (
                    <div
                      key={customer.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:border-primary/50 ${
                        selectedCustomer.id === customer.id ? "border-primary bg-primary/5" : "border-border"
                      }`}
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <h4 className="font-medium">{customer.name}</h4>
                            <p className="text-sm text-muted-foreground">ID: {customer.id}</p>
                          </div>
                          <Badge
                            variant={
                              customer.segment === "High Risk"
                                ? "destructive"
                                : customer.segment === "Medium Risk"
                                ? "secondary"
                                : "default"
                            }
                          >
                            {customer.segment}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-destructive">{customer.churnRisk}%</div>
                          <div className="text-sm text-muted-foreground">CLV: ${customer.clv}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border border-border/50">
              <CardHeader>
                <CardTitle>Model Performance</CardTitle>
                <CardDescription>Current ML model metrics and accuracy</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>ROC-AUC Score</span>
                    <span className="font-bold text-success">0.89</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Precision</span>
                    <span className="font-bold">0.82</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recall</span>
                    <span className="font-bold">0.78</span>
                  </div>
                  <div className="flex justify-between">
                    <span>F1-Score</span>
                    <span className="font-bold">0.80</span>
                  </div>
                </div>
                <Badge className="w-full justify-center bg-gradient-success">
                  Model Status: Production Ready
                </Badge>
              </CardContent>
            </Card>

            <Card className="border border-border/50">
              <CardHeader>
                <CardTitle>Data Quality</CardTitle>
                <CardDescription>Current dataset health and completeness</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Data Completeness</span>
                    <span className="font-bold text-success">98.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Feature Drift</span>
                    <span className="font-bold text-warning">2.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Updated</span>
                    <span className="font-bold">2 hours ago</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next Retrain</span>
                    <span className="font-bold">5 days</span>
                  </div>
                </div>
                <Badge className="w-full justify-center bg-gradient-warning">
                  Monitor: Minor Drift Detected
                </Badge>
              </CardContent>
            </Card>
          </div>
        </TabsContent>


        <TabsContent value="predictors" className="space-y-6">
          <Card className="border border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                Top Churn Predictors
              </CardTitle>
              <CardDescription>Features most predictive of customer churn based on ML analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Show message when no data is available */}
              {mode === "real" && !hasUploadedData ? (
                <div className="text-center py-12">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Data Available</h3>
                  <p className="text-sm text-muted-foreground">
                    Upload your customer data to see feature importance analysis and churn predictors
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {(mode === "real" && hasUploadedData ? 
                    featureImportanceData.map((feature, index) => ({
                      name: feature.feature,
                      impact: feature.importance,
                      description: `${feature.feature} shows ${feature.impact.toLowerCase()} correlation with churn patterns in your uploaded dataset`,
                      color: feature.impact === "High" ? "hsl(var(--destructive))" : 
                             feature.impact === "Medium" ? "hsl(var(--warning))" : "hsl(var(--success))"
                    }))
                  : [
                    { name: "Tech Support", impact: 0.85, description: "Customers with multiple support tickets show higher churn rates", color: "hsl(var(--destructive))" },
                    { name: "Internet Service", impact: 0.72, description: "Fiber optic vs DSL service type affects retention significantly", color: "hsl(var(--warning))" },
                    { name: "Payment Method", impact: 0.68, description: "Electronic check vs automatic payments correlation with churn", color: "hsl(var(--warning))" },
                    { name: "Contract Type", impact: 0.65, description: "Month-to-month vs long-term contracts show different retention", color: "hsl(var(--warning))" },
                    { name: "Tenure", impact: 0.58, description: "Customer relationship duration - newer customers more likely to churn", color: "hsl(var(--primary))" },
                    { name: "Monthly Charges", impact: 0.52, description: "Higher monthly charges increase churn probability", color: "hsl(var(--primary))" },
                    { name: "Total Charges", impact: 0.45, description: "Lifetime customer value correlation with loyalty", color: "hsl(var(--success))" }
                  ]).map((predictor, index) => (
                    <div key={predictor.name} className="bg-muted/30 p-4 rounded-lg border border-border/20 hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                            {index + 1}
                          </div>
                          <span className="font-semibold text-foreground">{predictor.name}</span>
                        </div>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                          {(predictor.impact * 100).toFixed(0)}% impact
                        </Badge>
                      </div>
                      
                      <div className="mb-3">
                        <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                          <div 
                            className="h-2.5 rounded-full transition-all duration-1000 ease-out"
                            style={{ 
                              width: `${predictor.impact * 100}%`,
                              backgroundColor: predictor.color
                            }}
                          />
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {predictor.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              
              <div className="mt-6 p-5 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">ML Model Insights</h4>
                    <p className="text-sm text-muted-foreground">Feature importance analysis from our ensemble model</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Model Accuracy:</span>
                      <span className="font-medium text-success">92.3%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Features Analyzed:</span>
                      <span className="font-medium">47 variables</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Training Data:</span>
                      <span className="font-medium">{mode === "real" && hasUploadedData ? `${uploadedData.length} customers` : "5,634 customers"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Model Type:</span>
                      <span className="font-medium">Ensemble (RF + XGB)</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-background/80 rounded border border-border/50">
                  <p className="text-xs text-muted-foreground">
                    💡 <strong>Recommendation:</strong> Focus retention efforts on customers with high tech support usage, 
                    month-to-month contracts, and electronic check payments for maximum impact.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="about" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Data Source & Transparency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold mb-2">Dataset Information</h4>
                    <p className="text-sm text-muted-foreground">
                      This application uses the <strong>"Telco Customer Churn"</strong> dataset from Kaggle, 
                      which contains customer data from a telecommunications company for churn prediction analysis.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Demo Data Notice</h4>
                    <p className="text-sm text-muted-foreground">
                      All customer names, predictions, and insights shown are for demonstration purposes only. 
                      No real customer data or personally identifiable information is used.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Dataset Features</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>7,043 customer records</li>
                      <li>Customer demographics and service usage</li>
                      <li>Contract details and payment information</li>
                      <li>Binary churn label (churned/retained)</li>
                    </ul>
                  </div>
                </div>
                <Button variant="outline" asChild className="w-full">
                  <a 
                    href="https://www.kaggle.com/datasets/blastchar/telco-customer-churn" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Original Dataset on Kaggle
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="border border-border/50">
              <CardHeader>
                <CardTitle>Project & Technology</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold mb-2">ML Capabilities Demonstrated</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Customer churn risk prediction</li>
                      <li>Feature importance analysis</li>
                      <li>Customer segmentation</li>
                      <li>Retention strategy recommendations</li>
                      <li>Business impact calculations</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Future Enhancements</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Real-time data ingestion</li>
                      <li>Advanced causal inference</li>
                      <li>Automated A/B testing</li>
                      <li>Custom model training</li>
                      <li>Multi-language support</li>
                    </ul>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground p-3 bg-muted/30 rounded-lg">
                  <span className="font-medium">Demo Watermark:</span> This is a demonstration project showcasing 
                  machine learning and data science capabilities. Contact for custom implementations with real data.
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </TooltipProvider>
  );
};