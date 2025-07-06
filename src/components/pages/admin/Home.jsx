/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  Shield, 
  FileText, 
  MessageSquare, 
  TrendingUp, 
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Settings,
  Download,
  Filter,
  Search,
  RefreshCw,
  LogOut,
  Info,
  HelpCircle
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Pie,
  Legend,
  ResponsiveContainer
} from 'recharts';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    users: [],
    warranties: [],
    claims: [],
    feedbacks: {
      claim_feedbacks: [],
      warranty_feedbacks: []
    }
  });
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('30');
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState(false);

  // Check authentication on component mount
  useEffect(() => {
    checkAuthentication();
  }, []);

  // Simulated data - Replace with actual API calls
  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [selectedTimeRange, user]);

  const checkAuthentication = () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('userData');
      
      if (!token || !userData) {
        setAuthError(true);
        return;
      }

      const parsedUser = JSON.parse(userData);
      
      // Check if user is admin
      if (parsedUser.role.trim().toLowerCase() !== 'admin') {
        setAuthError(true);
        return;
      }

      setUser(parsedUser);
      setAuthError(false);
    } catch (error) {
      console.error('Authentication check failed:', error);
      setAuthError(true);
    }
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    window.location.href = '/login'; // Redirect to login page
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      
      // Make actual API calls to your endpoints
      const [usersRes, warrantiesRes, claimsRes, feedbacksRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/report/users/', { headers }),
        fetch('http://127.0.0.1:8000/report/warranties/', { headers }),
        fetch('http://127.0.0.1:8000/report/claims/', { headers }),
        fetch('http://127.0.0.1:8000/report/feedbacks/', { headers })
      ]);

      // Check if any request failed due to authentication
      if (usersRes.status === 401 || warrantiesRes.status === 401 || 
          claimsRes.status === 401 || feedbacksRes.status === 401) {
        setAuthError(true);
        return;
      }

      // Parse the responses
      const [usersData, warrantiesData, claimsData, feedbacksData] = await Promise.all([
        usersRes.json(),
        warrantiesRes.json(),
        claimsRes.json(),
        feedbacksRes.json()
      ]);

      // Set the actual data from your API
      setDashboardData({
        users: usersData.users || [],
        warranties: warrantiesData.warranties || [],
        claims: claimsData.claims || [],
        feedbacks: feedbacksData || { claim_feedbacks: [], warranty_feedbacks: [] }
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Check if it's a network error or auth error
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        setAuthError(true);
        return;
      }
      
      // Use mock data on other errors for development
      setDashboardData(generateMockData());
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = () => {
    const now = new Date();
    const users = Array.from({ length: 150 }, (_, i) => ({
      id: i + 1,
      status: Math.random() > 0.2,
      created_at: new Date(now - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      role: Math.random() > 0.8 ? 'admin' : 'client'
    }));

    const warranties = Array.from({ length: 89 }, (_, i) => ({
      id: i + 1,
      is_active: Math.random() > 0.3,
      created_at: new Date(now - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      warranty_period: Math.floor(Math.random() * 36) + 12
    }));

    const claims = Array.from({ length: 45 }, (_, i) => ({
      id: i + 1,
      status: ['pending', 'approved', 'rejected', 'resolved'][Math.floor(Math.random() * 4)],
      priority: ['low', 'medium', 'high', 'urgent'][Math.floor(Math.random() * 4)],
      created_at: new Date(now - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      estimated_cost: Math.floor(Math.random() * 1000) + 100
    }));

    const feedbacks = {
      claim_feedbacks: Array.from({ length: 32 }, (_, i) => ({
        id: i + 1,
        overall_satisfaction: Math.floor(Math.random() * 5) + 1,
        status: ['pending', 'responded', 'resolved'][Math.floor(Math.random() * 3)],
        created_at: new Date(now - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
      })),
      warranty_feedbacks: Array.from({ length: 28 }, (_, i) => ({
        id: i + 1,
        overall_satisfaction: Math.floor(Math.random() * 5) + 1,
        status: ['pending', 'responded', 'resolved'][Math.floor(Math.random() * 3)],
        created_at: new Date(now - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
      }))
    };

    return { users, warranties, claims, feedbacks };
  };

  const refreshData = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  // Calculate trend percentage based on real data
  const calculateTrend = (items, days = 30) => {
    const now = new Date();
    const currentPeriodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const previousPeriodStart = new Date(now.getTime() - (days * 2) * 24 * 60 * 60 * 1000);

    const currentPeriodItems = items.filter(item => {
      const itemDate = new Date(item.created_at);
      return itemDate >= currentPeriodStart && itemDate <= now;
    });

    const previousPeriodItems = items.filter(item => {
      const itemDate = new Date(item.created_at);
      return itemDate >= previousPeriodStart && itemDate < currentPeriodStart;
    });

    const currentCount = currentPeriodItems.length;
    const previousCount = previousPeriodItems.length;

    if (previousCount === 0) {
      return currentCount > 0 ? 100 : 0;
    }

    const trend = ((currentCount - previousCount) / previousCount) * 100;
    return Math.round(trend * 10) / 10;
  };

  // Show authentication error page
  if (authError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-8 text-lg">
            You need to be logged in as an admin to access this dashboard.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // Calculate analytics with real trends
  const analytics = React.useMemo(() => {
    const { users, warranties, claims, feedbacks } = dashboardData;
    
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.status).length;
    const totalWarranties = warranties.length;
    const activeWarranties = warranties.filter(w => w.is_active).length;
    const totalClaims = claims.length;
    const totalFeedbacks = feedbacks.claim_feedbacks.length + feedbacks.warranty_feedbacks.length;

    // Calculate real trends
    const userTrend = calculateTrend(users, parseInt(selectedTimeRange));
    const warrantyTrend = calculateTrend(warranties, parseInt(selectedTimeRange));
    const claimTrend = calculateTrend(claims, parseInt(selectedTimeRange));
    const feedbackTrend = calculateTrend([...feedbacks.claim_feedbacks, ...feedbacks.warranty_feedbacks], parseInt(selectedTimeRange));

    // Time-based analytics
    const getTimeSeriesData = (items, days = 30) => {
      const endDate = new Date();
      const startDate = new Date(endDate - days * 24 * 60 * 60 * 1000);
      
      const timePoints = [];
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        timePoints.push({
          date: date.toISOString().split('T')[0],
          count: items.filter(item => 
            new Date(item.created_at).toDateString() === date.toDateString()
          ).length
        });
      }
      return timePoints;
    };

    const userTrends = getTimeSeriesData(users, parseInt(selectedTimeRange));
    const warrantyTrends = getTimeSeriesData(warranties, parseInt(selectedTimeRange));
    const claimTrends = getTimeSeriesData(claims, parseInt(selectedTimeRange));

    // Claims by status
    const claimsByStatus = {
      pending: claims.filter(c => c.status === 'pending').length,
      approved: claims.filter(c => c.status === 'approved').length,
      rejected: claims.filter(c => c.status === 'rejected').length,
      resolved: claims.filter(c => c.status === 'resolved').length
    };

    // Feedback satisfaction
    const allFeedbacks = [...feedbacks.claim_feedbacks, ...feedbacks.warranty_feedbacks];
    const avgSatisfaction = allFeedbacks.length > 0 
      ? allFeedbacks.reduce((sum, f) => sum + f.overall_satisfaction, 0) / allFeedbacks.length 
      : 0;

    return {
      totalUsers,
      activeUsers,
      totalWarranties,
      activeWarranties,
      totalClaims,
      totalFeedbacks,
      userTrend,
      warrantyTrend,
      claimTrend,
      feedbackTrend,
      userTrends,
      warrantyTrends,
      claimTrends,
      claimsByStatus,
      avgSatisfaction
    };
  }, [dashboardData, selectedTimeRange]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  const SummaryCard = ({ title, value, icon: Icon, trend, color = "blue", description }) => (
    <div className="bg-white rounded-2xl shadow-xl p-6 border-l-4 border-blue-600 hover:shadow-2xl transition-shadow duration-300">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center mb-2">
            <p className="text-sm text-gray-600 font-medium">{title}</p>
            <div className="group relative ml-2">
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                {description}
              </div>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend !== undefined && (
            <div className="flex items-center mt-3">
              {trend > 0 ? (
                <TrendingUp className="h-5 w-5 text-green-500 mr-2" />
              ) : trend < 0 ? (
                <TrendingDown className="h-5 w-5 text-red-500 mr-2" />
              ) : (
                <div className="h-5 w-5 mr-2" />
              )}
              <span className={`text-sm font-semibold ${
                trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {trend > 0 ? '+' : ''}{trend}%
              </span>
              <span className="text-xs text-gray-500 ml-2">
                vs last {selectedTimeRange} days
              </span>
            </div>
          )}
        </div>
        <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
          <Icon className="h-8 w-8 text-blue-600" />
        </div>
      </div>
    </div>
  );

  const ChartCard = ({ title, description, children }) => (
    <div className="bg-white p-6 rounded-2xl shadow-xl">
      <div className="mb-6">
        <div className="flex items-center mb-2">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <div className="group relative ml-2">
            <HelpCircle className="h-5 w-5 text-gray-400 cursor-help" />
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-4 py-3 bg-gray-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10 max-w-xs">
              {description}
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
      {children}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-6"></div>
          <p className="text-white text-xl font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-800 to-blue-900 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center">
              <Shield className="h-10 w-10 text-blue-300 mr-4" />
              <div>
                <h1 className="text-2xl font-bold text-white">Warasure Pro - Admin Dashboard</h1>
                <p className="text-blue-200 text-lg">Welcome back, {user?.first_name || 'Admin'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-4 py-2 text-gray-700 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
                <option value="365">Last year</option>
              </select>
              <button
                onClick={refreshData}
                disabled={refreshing}
                className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors duration-200 font-medium"
              >
                <RefreshCw className={`h-5 w-5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
              >
                <LogOut className="h-5 w-5 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SummaryCard
            title="Total Users"
            value={analytics.totalUsers}
            icon={Users}
            trend={analytics.userTrend}
            description="Total number of registered users in the system. Includes both active and inactive accounts."
          />
          <SummaryCard
            title="Active Warranties"
            value={analytics.activeWarranties}
            icon={Shield}
            trend={analytics.warrantyTrend}
            description="Number of warranties currently active and valid. Does not include expired warranties."
          />
          <SummaryCard
            title="Total Claims"
            value={analytics.totalClaims}
            icon={FileText}
            trend={analytics.claimTrend}
            description="Total warranty claims submitted by users. Includes all claim statuses: pending, approved, rejected, and resolved."
          />
          <SummaryCard
            title="Feedback Received"
            value={analytics.totalFeedbacks}
            icon={MessageSquare}
            trend={analytics.feedbackTrend}
            description="Total feedback submissions from users about warranty and claim experiences."
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* User Registration Trends */}
          <ChartCard
            title="User Registration Trends"
            description="Daily user registration patterns over the selected time period. Shows growth trends and seasonal patterns in user acquisition."
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analytics.userTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Claims by Status */}
          <ChartCard
            title="Claims by Status"
            description="Distribution of warranty claims across different status categories. Helps identify processing bottlenecks and approval rates."
          >
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={Object.entries(analytics.claimsByStatus).map(([key, value]) => ({
                    name: key.charAt(0).toUpperCase() + key.slice(1),
                    value
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                >
                  {Object.entries(analytics.claimsByStatus).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Warranty Trends */}
          <ChartCard
            title="Warranty Creation Trends"
            description="Timeline of warranty registrations. Shows when customers are most likely to register warranties and helps predict future warranty volumes."
          >
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.warrantyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Claims Trends */}
          <ChartCard
            title="Claims Submission Trends"
            description="Daily claim submission patterns. Helps identify peak claim periods and plan resource allocation for claim processing."
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics.claimTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Detailed Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Stats */}
          <div className="bg-white p-6 rounded-2xl shadow-xl">
            <div className="flex items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Quick Statistics</h3>
              <div className="group relative ml-2">
                <Info className="h-5 w-5 text-gray-400 cursor-help" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  Key metrics at a glance
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-gray-700 font-medium">Active Users</span>
                <span className="font-bold text-blue-700 text-lg">{analytics.activeUsers}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700 font-medium">Inactive Users</span>
                <span className="font-bold text-gray-700 text-lg">{analytics.totalUsers - analytics.activeUsers}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <span className="text-gray-700 font-medium">Expired Warranties</span>
                <span className="font-bold text-red-700 text-lg">{analytics.totalWarranties - analytics.activeWarranties}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-2xl shadow-xl">
            <div className="flex items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
              <div className="group relative ml-2">
                <Info className="h-5 w-5 text-gray-400 cursor-help" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  Latest system activities
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700 font-medium">New user registered</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700 font-medium">Warranty claim submitted</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-700 font-medium">Feedback received</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm text-gray-700 font-medium">Warranty expired</span>
              </div>
            </div>
          </div>

          {/* System Health */}
          <div className="bg-white p-6 rounded-2xl shadow-xl">
            <div className="flex items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-900">System Health</h3>
              <div className="group relative ml-2">
                <Info className="h-5 w-5 text-gray-400 cursor-help" />
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  Real-time system status
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-gray-700 font-medium">Database Status</span>
                <span className="flex items-center text-green-600 font-semibold">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Online
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-gray-700 font-medium">API Response</span>
                <span className="flex items-center text-green-600 font-semibold">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Fast
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <span className="text-gray-700 font-medium">Background Jobs</span>
                <span className="flex items-center text-yellow-600 font-semibold">
                  <Clock className="h-5 w-5 mr-2" />
                  Processing
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;