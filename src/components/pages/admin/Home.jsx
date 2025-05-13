/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  ChartBar,
  Activity,
  ThumbsUp,
  ThumbsDown,
  Clock,
  FileText,
  Scale,
  UserCheck,
  BarChart2,
  PieChart as PieChartIcon,
  Info,
  HelpCircle,
  Calendar,
  Award,
  Briefcase,
} from "lucide-react";
import {
  LineChart,
  BarChart,
  PieChart,
  Legend,
  Tooltip,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
  Line,
  Bar,
} from "recharts";
import PropTypes from "prop-types";

// Color palette for charts - professional legal theme
const COLORS = [
  "#3366CC", // Primary Blue
  "#DC3912", // Red
  "#FF9900", // Orange
  "#109618", // Green
  "#990099", // Purple
  "#0099C6", // Sky Blue
  "#DD4477", // Pink
  "#66AA00", // Green
  "#B82E2E", // Burgundy
  "#316395", // Dark Blue
];

// Status color scheme based on legal terminology
const STATUS_COLORS = {
  active: "#2E7D32", // Forest Green
  inactive: "#C62828", // Deep Red
  pending: "#F57F17", // Amber
  completed: "#1565C0", // Royal Blue
  inProgress: "#6A1B9A", // Purple
  canceled: "#616161", // Gray
  accepted: "#00695C", // Teal
  assigned: "#EF6C00", // Orange
  "non-active": "#D32F2F", // Red
};

const BASE_URL = "http://127.0.0.1:8000";

function AdminDashboard() {
  const navigate = useNavigate();

  // Adapter functions to normalize data from the backend
  const adaptUsersData = (backendUsers) => {
    // Handle both array and nested object structures
    const usersArray = Array.isArray(backendUsers)
      ? backendUsers
      : backendUsers?.users || [];

    return usersArray.map((user) => ({
      id: user.id,
      role: user.role || "user",
      status: user.status || "inactive",
      email: user.email || "",
      phone_number: user.phone_number || "",
      created_at:
        user.created_at || user.date_joined || new Date().toISOString(),
    }));
  };

  const adaptSpecializationsData = (backendSpecializations) => {
    // Handle both array and nested object structures
    const specializationsArray = Array.isArray(backendSpecializations)
      ? backendSpecializations
      : backendSpecializations?.data || [];

    return specializationsArray.map((spec) => ({
      id: spec.id,
      name: spec.name || "",
      description: spec.description || "",
      active: spec.active || false,
      created_at: spec.created_at || new Date().toISOString(),
    }));
  };

  const adaptLawyersData = (backendLawyers) => {
    // Handle both array and nested object structures
    const lawyersArray = Array.isArray(backendLawyers)
      ? backendLawyers
      : backendLawyers?.data || [];

    return lawyersArray.map((lawyer) => ({
      id: lawyer.id,
      full_name:
        lawyer.full_name ||
        `${lawyer.first_name || ""} ${lawyer.last_name || ""}`,
      first_name: lawyer.first_name || "",
      last_name: lawyer.last_name || "",
      status: lawyer.status || "inactive",
      specializations: lawyer.specializations || [],
      gender: lawyer.gender || "",
      created_at: lawyer.created_at || new Date().toISOString(),
      user: lawyer.user || {},
    }));
  };

  const adaptClientsData = (backendClients) => {
    // Handle both array and nested object structures
    const clientsArray = Array.isArray(backendClients)
      ? backendClients
      : backendClients?.data || [];

    return clientsArray.map((client) => ({
      id: client.id,
      full_name:
        client.full_name ||
        `${client.first_name || ""} ${client.last_name || ""}`,
      first_name: client.first_name || "",
      last_name: client.last_name || "",
      status: client.status || client.availability_status || "inactive",
      created_at: client.created_at || new Date().toISOString(),
      user: client.user || {},
    }));
  };

  const adaptCasesData = (backendCases) => {
    // Handle both array and nested object structures
    const casesArray = Array.isArray(backendCases)
      ? backendCases
      : backendCases?.data || [];

    return casesArray.map((caseItem) => ({
      id: caseItem.id,
      title: caseItem.title || "",
      case_number: caseItem.case_number || "",
      description: caseItem.description || "",
      status: caseItem.status || "pending",
      created_at: caseItem.created_at || new Date().toISOString(),
      client: caseItem.client || {},
      lawyer: caseItem.lawyer || {},
      specialization: caseItem.specialization || {},
    }));
  };

  const adaptFeedbackData = (backendFeedbacks) => {
    // Handle both array and nested object structures
    const feedbacksArray = Array.isArray(backendFeedbacks)
      ? backendFeedbacks
      : backendFeedbacks?.data || [];

    return feedbacksArray.map((feedback) => {
      // More robust rating extraction
      let rating = 0;
      if (typeof feedback.rating === "number") {
        rating = feedback.rating;
      } else if (
        typeof feedback.rating === "string" &&
        !isNaN(parseFloat(feedback.rating))
      ) {
        rating = parseFloat(feedback.rating);
      } else if (typeof feedback.rate === "number") {
        rating = feedback.rate;
      } else if (
        typeof feedback.rate === "string" &&
        !isNaN(parseFloat(feedback.rate))
      ) {
        rating = parseFloat(feedback.rate);
      }

      return {
        id: feedback.id,
        rating,
        comment: feedback.comment || "",
        created_at: feedback.created_at || new Date().toISOString(),
        created_by: feedback.created_by || {},
        case: feedback.case || {},
      };
    });
  };

  // State Management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState([]);
  const [specializationData, setSpecializationData] = useState([]);
  const [lawyerData, setLawyerData] = useState([]);
  const [clientData, setClientData] = useState([]);
  const [caseData, setCaseData] = useState([]);
  const [feedbackData, setFeedbackData] = useState([]);

  // Dashboard view options
  const [selectedTimePeriod, setSelectedTimePeriod] = useState("weekly");
  const [showInfoTooltip, setShowInfoTooltip] = useState({});

  // Analytics state
  const [timeMetrics, setTimeMetrics] = useState({
    daily: {
      users: [],
      specializations: [],
      clients: [],
      lawyers: [],
      cases: [],
      feedbacks: [],
    },
    weekly: {
      users: [],
      specializations: [],
      clients: [],
      lawyers: [],
      cases: [],
      feedbacks: [],
    },
    monthly: {
      users: [],
      specializations: [],
      clients: [],
      lawyers: [],
      cases: [],
      feedbacks: [],
    },
  });

  const [statusDistribution, setStatusDistribution] = useState({
    users: [],
    specializations: [],
    clients: [],
    lawyers: [],
    cases: [],
  });

  const [feedbackMetrics, setFeedbackMetrics] = useState({
    overallRating: 0,
    positiveCount: 0,
    negativeCount: 0,
    ratingDistribution: [],
    ratingTrend: [],
  });

  const [roleDistribution, setRoleDistribution] = useState([]);
  const [specializationDistribution, setSpecializationDistribution] = useState(
    []
  );
  const [genderDistribution, setGenderDistribution] = useState([]);

  // Process time metrics function
  const processTimeMetrics = (
    users,
    specializations,
    clients,
    lawyers,
    cases,
    feedbacks
  ) => {
    try {
      // Helper function to get date strings
      const getDateString = (dateObj) => {
        if (!dateObj) return null;
        const date = new Date(dateObj);
        if (isNaN(date.getTime())) return null;
        return date.toISOString().split("T")[0];
      };

      // Helper function to create date buckets
      const createDateBuckets = (daysAgo) => {
        const dates = [];
        for (let i = daysAgo; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          dates.push(getDateString(date));
        }
        return dates;
      };

      // Generic helper for counting items by date
      const countItemsByDate = (items, dates, dateField = "created_at") => {
        if (!items || !Array.isArray(items))
          return dates.map((date) => ({ date, count: 0 }));

        return dates.map((date) => {
          // More robust checking for various date field names
          const count = items.filter((item) => {
            // Check different possible date field names
            const itemDateRaw =
              item[dateField] ||
              item.created_date ||
              item.date_created ||
              item.date_joined;
            if (!itemDateRaw) return false;

            const itemDate = getDateString(new Date(itemDateRaw));
            return itemDate === date;
          }).length;

          return {
            date,
            count,
          };
        });
      };

      // Create daily, weekly, and monthly date buckets
      const dailyDates = createDateBuckets(6); // Last 7 days
      const weeklyDates = createDateBuckets(28); // Last 4 weeks
      const monthlyDates = createDateBuckets(180); // Last 6 months

      // Process metrics for each time period
      const daily = {
        users: countItemsByDate(users, dailyDates),
        specializations: countItemsByDate(specializations, dailyDates),
        clients: countItemsByDate(clients, dailyDates),
        lawyers: countItemsByDate(lawyers, dailyDates),
        cases: countItemsByDate(cases, dailyDates),
        feedbacks: countItemsByDate(feedbacks, dailyDates),
      };

      const weekly = {
        users: countItemsByDate(users, weeklyDates),
        specializations: countItemsByDate(specializations, weeklyDates),
        clients: countItemsByDate(clients, weeklyDates),
        lawyers: countItemsByDate(lawyers, weeklyDates),
        cases: countItemsByDate(cases, weeklyDates),
        feedbacks: countItemsByDate(feedbacks, weeklyDates),
      };

      const monthly = {
        users: countItemsByDate(users, monthlyDates),
        specializations: countItemsByDate(specializations, monthlyDates),
        clients: countItemsByDate(clients, monthlyDates),
        lawyers: countItemsByDate(lawyers, monthlyDates),
        cases: countItemsByDate(cases, monthlyDates),
        feedbacks: countItemsByDate(feedbacks, monthlyDates),
      };

      return { daily, weekly, monthly };
    } catch (error) {
      console.error("Error processing time metrics:", error);
      return {
        daily: {
          users: [],
          specializations: [],
          clients: [],
          lawyers: [],
          cases: [],
          feedbacks: [],
        },
        weekly: {
          users: [],
          specializations: [],
          clients: [],
          lawyers: [],
          cases: [],
          feedbacks: [],
        },
        monthly: {
          users: [],
          specializations: [],
          clients: [],
          lawyers: [],
          cases: [],
          feedbacks: [],
        },
      };
    }
  };

  // Process status distribution
  const processStatusDistribution = (
    users,
    specializations,
    clients,
    lawyers,
    cases
  ) => {
    try {
      // Helper function with improved status detection
      const countByStatus = (
        items,
        statusField = "status",
        defaultValue = "unknown"
      ) => {
        if (!items || !Array.isArray(items) || items.length === 0) return [];

        const statusCounts = {};
        items.forEach((item) => {
          let status;

          if (statusField === "active") {
            // For specializations
            status = item.active ? "active" : "inactive";
          } else {
            status = item[statusField] || defaultValue;
          }

          // Normalize status to lowercase for consistency
          status = String(status).toLowerCase();

          statusCounts[status] = (statusCounts[status] || 0) + 1;
        });

        return Object.entries(statusCounts).map(([status, count]) => ({
          status,
          count,
          percentage: items.length
            ? Math.round((count / items.length) * 100)
            : 0,
        }));
      };

      // Process with improved status detection
      return {
        users: countByStatus(users, "status", "inactive"),
        specializations: countByStatus(specializations, "active", "inactive"),
        clients: countByStatus(clients, "status", "inactive"),
        lawyers: countByStatus(lawyers, "status", "inactive"),
        cases: countByStatus(cases, "status", "pending"),
      };
    } catch (error) {
      console.error("Error processing status distribution:", error);
      return {
        users: [],
        specializations: [],
        clients: [],
        lawyers: [],
        cases: [],
      };
    }
  };

  // Process feedback metrics
  const processFeedbackMetrics = (feedbacks) => {
    try {
      // Skip processing if no feedback data
      if (!feedbacks || !Array.isArray(feedbacks) || feedbacks.length === 0) {
        return {
          overallRating: 0,
          positiveCount: 0,
          negativeCount: 0,
          ratingDistribution: [],
          ratingTrend: [],
        };
      }

      // Calculate overall rating
      const validRatings = feedbacks
        .filter((fb) => fb.rating > 0)
        .map((fb) => fb.rating);
      const overallRating =
        validRatings.length > 0
          ? (
              validRatings.reduce((sum, rating) => sum + rating, 0) /
              validRatings.length
            ).toFixed(1)
          : 0;

      // Count positive (≥3) and negative (<3) feedbacks
      const positiveCount = validRatings.filter((rating) => rating >= 3).length;
      const negativeCount = validRatings.filter(
        (rating) => rating > 0 && rating < 3
      ).length;

      // Create rating distribution
      const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      validRatings.forEach((rating) => {
        const roundedRating = Math.round(rating);
        if (roundedRating >= 1 && roundedRating <= 5) {
          ratingCounts[roundedRating]++;
        }
      });

      const ratingDistribution = Object.entries(ratingCounts).map(
        ([rating, count]) => ({
          rating: parseInt(rating),
          count,
          percentage: validRatings.length
            ? Math.round((count / validRatings.length) * 100)
            : 0,
        })
      );

      // Create rating trend (monthly)
      const ratingByMonth = {};
      const countByMonth = {};

      feedbacks.forEach((feedback) => {
        if (!feedback.created_at) return;

        const date = new Date(feedback.created_at);
        if (isNaN(date.getTime())) return;

        const monthKey = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`;
        const rating = feedback.rating;
        if (rating <= 0) return;

        if (!ratingByMonth[monthKey]) {
          ratingByMonth[monthKey] = 0;
          countByMonth[monthKey] = 0;
        }

        ratingByMonth[monthKey] += rating;
        countByMonth[monthKey]++;
      });

      const ratingTrend = Object.entries(ratingByMonth)
        .map(([month, totalRating]) => ({
          month,
          avgRating: (totalRating / countByMonth[month]).toFixed(1),
          count: countByMonth[month],
        }))
        .sort((a, b) => a.month.localeCompare(b.month));

      return {
        overallRating,
        positiveCount,
        negativeCount,
        ratingDistribution,
        ratingTrend,
      };
    } catch (error) {
      console.error("Error processing feedback metrics:", error);
      return {
        overallRating: 0,
        positiveCount: 0,
        negativeCount: 0,
        ratingDistribution: [],
        ratingTrend: [],
      };
    }
  };

  // Process role distribution
  const processRoleDistribution = (users) => {
    try {
      if (!users || !Array.isArray(users) || users.length === 0) return [];

      const roleCounts = {};
      users.forEach((user) => {
        const role = user.role || "unknown";
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      });

      return Object.entries(roleCounts).map(([role, count]) => ({
        role,
        count,
        percentage: users.length ? Math.round((count / users.length) * 100) : 0,
      }));
    } catch (error) {
      console.error("Error processing role distribution:", error);
      return [];
    }
  };

  // Process specialization distribution
  const processSpecializationDistribution = (specializations) => {
    try {
      if (
        !specializations ||
        !Array.isArray(specializations) ||
        specializations.length === 0
      ) {
        return [];
      }

      return specializations.map((spec) => ({
        name: spec.name,
        count: 1, // Each specialization counts as 1
        active: spec.active,
      }));
    } catch (error) {
      console.error("Error processing specialization distribution:", error);
      return [];
    }
  };

  // Process gender distribution
  const processGenderDistribution = (lawyers) => {
    try {
      if (!lawyers || !Array.isArray(lawyers) || lawyers.length === 0)
        return [];

      const genderCounts = {
        male: 0,
        female: 0,
        other: 0,
      };

      lawyers.forEach((lawyer) => {
        const gender = lawyer.gender?.toLowerCase() || "other";
        if (gender === "male" || gender === "female") {
          genderCounts[gender]++;
        } else {
          genderCounts.other++;
        }
      });

      return Object.entries(genderCounts).map(([gender, count]) => ({
        gender,
        count,
        percentage: lawyers.length
          ? Math.round((count / lawyers.length) * 100)
          : 0,
      }));
    } catch (error) {
      console.error("Error processing gender distribution:", error);
      return [];
    }
  };

  // Fetch Data
  useEffect(() => {
    const fetchAllData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      setLoading(true);
      setError(null);

      try {
        // Fetch all data from endpoints
        const [
          usersRes,
          specializationsRes,
          lawyersRes,
          clientsRes,
          casesRes,
          feedbacksRes,
        ] = await Promise.all([
          fetch(`${BASE_URL}/users/`, { headers }),
          fetch(`${BASE_URL}/specialization/specializations/`, { headers }),
          fetch(`${BASE_URL}/lawyer/lawyers/`, { headers }),
          fetch(`${BASE_URL}/client/clients/`, { headers }),
          fetch(`${BASE_URL}/case/cases/`, { headers }),
          fetch(`${BASE_URL}/feedback/feedbacks/`, { headers }),
        ]);

        // Parse the JSON responses
        const [
          usersData,
          specializationsData,
          lawyersData,
          clientsData,
          casesData,
          feedbacksData,
        ] = await Promise.all([
          usersRes.json(),
          specializationsRes.json(),
          lawyersRes.json(),
          clientsRes.json(),
          casesRes.json(),
          feedbacksRes.json(),
        ]);

        // Use adapter functions to normalize data
        const adaptedUsers = adaptUsersData(usersData);
        const adaptedSpecializations =
          adaptSpecializationsData(specializationsData);
        const adaptedLawyers = adaptLawyersData(lawyersData);
        const adaptedClients = adaptClientsData(clientsData);
        const adaptedCases = adaptCasesData(casesData);
        const adaptedFeedbacks = adaptFeedbackData(feedbacksData);

        // Set state with the adapted data
        setUserData(adaptedUsers);
        setSpecializationData(adaptedSpecializations);
        setLawyerData(adaptedLawyers);
        setClientData(adaptedClients);
        setCaseData(adaptedCases);
        setFeedbackData(adaptedFeedbacks);

        // Process metrics
        const timeMetricsData = processTimeMetrics(
          adaptedUsers,
          adaptedSpecializations,
          adaptedClients,
          adaptedLawyers,
          adaptedCases,
          adaptedFeedbacks
        );
        setTimeMetrics(timeMetricsData);

        const statusDistData = processStatusDistribution(
          adaptedUsers,
          adaptedSpecializations,
          adaptedClients,
          adaptedLawyers,
          adaptedCases
        );
        setStatusDistribution(statusDistData);

        const feedbackMetricsData = processFeedbackMetrics(adaptedFeedbacks);
        setFeedbackMetrics(feedbackMetricsData);

        // Additional distribution analytics
        const roleDistData = processRoleDistribution(adaptedUsers);
        setRoleDistribution(roleDistData);

        const specializationDistData = processSpecializationDistribution(
          adaptedSpecializations
        );
        setSpecializationDistribution(specializationDistData);

        const genderDistData = processGenderDistribution(adaptedLawyers);
        setGenderDistribution(genderDistData);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.message || "An error occurred while fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [navigate]);

  // Helper functions
  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const toggleInfoTooltip = (id) => {
    setShowInfoTooltip((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Get counts for summary cards
  const getUserRoleCount = (role) => {
    return userData.filter(
      (user) => user.role?.toLowerCase() === role.toLowerCase()
    ).length;
  };

  const getStatusCount = (collection, status) => {
    return collection.filter(
      (item) => item.status?.toLowerCase() === status.toLowerCase()
    ).length;
  };

  // Format growth indicators
  const calculateGrowth = (data, days = 7) => {
    if (!Array.isArray(data) || data.length < days + 1)
      return { value: 0, isPositive: true };

    const recentCount = data
      .slice(-days)
      .reduce((sum, day) => sum + day.count, 0);
    const previousCount = data
      .slice(-days * 2, -days)
      .reduce((sum, day) => sum + day.count, 0);

    if (previousCount === 0)
      return { value: recentCount > 0 ? 100 : 0, isPositive: recentCount > 0 };

    const growthRate = ((recentCount - previousCount) / previousCount) * 100;
    return {
      value: Math.abs(Math.round(growthRate)),
      isPositive: growthRate >= 0,
    };
  };

  // Get active metrics based on selected time period
  const activeMetrics = timeMetrics[selectedTimePeriod] || {
    users: [],
    specializations: [],
    clients: [],
    lawyers: [],
    feedbacks: [],
    cases: [],
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="p-8 rounded-lg shadow-lg bg-white">
          <div className="flex flex-col items-center">
            <Scale className="h-16 w-16 text-blue-600 mb-4 animate-pulse" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Loading Legal Dashboard
            </h2>
            <p className="text-gray-500">
              Retrieving case information and analytics...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="p-8 rounded-lg shadow-lg bg-white border-l-4 border-red-500">
          <div className="flex flex-col">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Dashboard Error
            </h2>
            <p className="text-red-600">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Dashboard Header */}
      <div className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white shadow-lg">
        <div className="container mx-auto py-6 px-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Legal Practice Dashboard</h1>
              <p className="mt-1 text-blue-100">
                Real-time analytics and case management overview
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedTimePeriod("daily")}
                className={`px-4 py-2 rounded-md transition ${
                  selectedTimePeriod === "daily"
                    ? "bg-white text-blue-800 font-medium shadow-md"
                    : "bg-blue-700 bg-opacity-50 text-white hover:bg-blue-600"
                }`}
              >
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>Daily</span>
                </div>
              </button>
              <button
                onClick={() => setSelectedTimePeriod("weekly")}
                className={`px-4 py-2 rounded-md transition ${
                  selectedTimePeriod === "weekly"
                    ? "bg-white text-blue-800 font-medium shadow-md"
                    : "bg-blue-700 bg-opacity-50 text-white hover:bg-blue-600"
                }`}
              >
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  <span>Weekly</span>
                </div>
              </button>
              <button
                onClick={() => setSelectedTimePeriod("monthly")}
                className={`px-4 py-2 rounded-md transition ${
                  selectedTimePeriod === "monthly"
                    ? "bg-white text-blue-800 font-medium shadow-md"
                    : "bg-blue-700 bg-opacity-50 text-white hover:bg-blue-600"
                }`}
              >
                <div className="flex items-center">
                  <ChartBar className="h-4 w-4 mr-1" />
                  <span>Monthly</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Overview Cards Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
            <Activity className="h-5 w-5 mr-2 text-blue-600" />
            System Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Users Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="rounded-full bg-blue-100 p-3">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-500">Total Users</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {userData.length}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => toggleInfoTooltip("users")}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                    {showInfoTooltip["users"] && (
                      <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                        <p className="text-sm text-gray-700">
                          Total number of registered users in the system,
                          including admins, lawyers, and clients.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                      {getUserRoleCount("admin")} Admin
                    </span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                      {getUserRoleCount("lawyer")} Lawyers
                    </span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                      {getUserRoleCount("customer")} Clients
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lawyers Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="rounded-full bg-green-100 p-3">
                      <UserCheck className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-500">Lawyers</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {lawyerData.length}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => toggleInfoTooltip("lawyers")}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                    {showInfoTooltip["lawyers"] && (
                      <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                        <p className="text-sm text-gray-700">
                          Legal professionals registered in the system,
                          including their specialization areas.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                      {getStatusCount(lawyerData, "Active")} Active
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded">
                      {getStatusCount(lawyerData, "Non-Active")} Inactive
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clients Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="rounded-full bg-purple-100 p-3">
                      <Briefcase className="h-6 w-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-500">Clients</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {clientData.length}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => toggleInfoTooltip("clients")}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                    {showInfoTooltip["clients"] && (
                      <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                        <p className="text-sm text-gray-700">
                          Clients seeking legal services, categorized by their
                          case types and status.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                      {getStatusCount(clientData, "active")} Active
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded">
                      {getStatusCount(clientData, "Non-Active")} Inactive
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cases Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="rounded-full bg-orange-100 p-3">
                      <FileText className="h-6 w-6 text-orange-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-500">Active Cases</p>
                      <p className="text-2xl font-bold text-gray-800">
                        {caseData.length}
                      </p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => toggleInfoTooltip("cases")}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <HelpCircle className="h-5 w-5" />
                    </button>
                    {showInfoTooltip["cases"] && (
                      <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                        <p className="text-sm text-gray-700">
                          Legal cases currently being handled, including their
                          status and assigned lawyers.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex space-x-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                      {getStatusCount(caseData, "assigned")} Assigned
                    </span>
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                      {getStatusCount(caseData, "pending")} Pending
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
            <BarChart2 className="h-5 w-5 mr-2 text-blue-600" />
            System Analytics
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* User Growth Chart */}
            <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-600" />
                  User Registration Trend
                </h3>
                <div className="relative">
                  <button
                    onClick={() => toggleInfoTooltip("userGrowth")}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </button>
                  {showInfoTooltip["userGrowth"] && (
                    <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                      <p className="text-sm text-gray-700">
                        Shows the growth of user registrations over time,
                        helping identify peak registration periods.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={activeMetrics.users}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="colorUsers"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3366CC"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3366CC"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(date) => formatDisplayDate(date)}
                    />
                    <YAxis />
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <Tooltip
                      formatter={(value) => [`${value} users`, "Count"]}
                      labelFormatter={(date) =>
                        `Date: ${formatDisplayDate(date)}`
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#3366CC"
                      fillOpacity={1}
                      fill="url(#colorUsers)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Case Status Distribution */}
            <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                  <Scale className="h-5 w-5 mr-2 text-blue-600" />
                  Case Status Distribution
                </h3>
                <div className="relative">
                  <button
                    onClick={() => toggleInfoTooltip("caseStatus")}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </button>
                  {showInfoTooltip["caseStatus"] && (
                    <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                      <p className="text-sm text-gray-700">
                        Distribution of cases by their current status, showing
                        how many are pending, assigned, or completed.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution.cases}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="status"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {statusDistribution.cases.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            STATUS_COLORS[entry.status.toLowerCase()] ||
                            COLORS[index % COLORS.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      // eslint-disable-next-line react/prop-types
                      formatter={(value, name, props) => [
                        value,
                        props.payload.status,
                        `Percentage: ${props.payload.percentage}%`,
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* User Role Distribution */}
            <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                  <UserCheck className="h-5 w-5 mr-2 text-blue-600" />
                  User Roles
                </h3>
                <div className="relative">
                  <button
                    onClick={() => toggleInfoTooltip("userRoles")}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </button>
                  {showInfoTooltip["userRoles"] && (
                    <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                      <p className="text-sm text-gray-700">
                        Breakdown of user accounts by their role in the system
                        (Admin, Lawyer, Client).
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="role"
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {roleDistribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      // eslint-disable-next-line react/prop-types
                      formatter={(value, name, props) => [
                        value,
                        props.payload.role,
                        `Percentage: ${props.payload.percentage}%`,
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Specialization Distribution */}
            <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                  <Award className="h-5 w-5 mr-2 text-blue-600" />
                  Legal Specializations
                </h3>
                <div className="relative">
                  <button
                    onClick={() => toggleInfoTooltip("specializations")}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </button>
                  {showInfoTooltip["specializations"] && (
                    <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                      <p className="text-sm text-gray-700">
                        Shows the different legal specializations available in
                        the system and their activity status.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={specializationDistribution}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis type="number" />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={100}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="count"
                      name="Specializations"
                      fill="#3366CC"
                      radius={[0, 4, 4, 0]}
                    >
                      {specializationDistribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.active ? "#109618" : "#C62828"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Feedback Ratings */}
            <div className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                  <ThumbsUp className="h-5 w-5 mr-2 text-blue-600" />
                  Client Feedback
                </h3>
                <div className="relative">
                  <button
                    onClick={() => toggleInfoTooltip("feedback")}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <HelpCircle className="h-5 w-5" />
                  </button>
                  {showInfoTooltip["feedback"] && (
                    <div className="absolute right-0 mt-2 w-64 p-3 bg-white shadow-lg rounded-md border border-gray-200 z-10">
                      <p className="text-sm text-gray-700">
                        Shows client satisfaction ratings and feedback trends
                        over time.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={feedbackMetrics.ratingDistribution}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="rating" />
                    <YAxis />
                    <Tooltip
                      formatter={(value) => [`${value} feedbacks`, "Count"]}
                      labelFormatter={(rating) => `Rating: ${rating} stars`}
                    />
                    <Legend />
                    <Bar
                      dataKey="count"
                      name="Feedback Count"
                      fill="#3366CC"
                      radius={[4, 4, 0, 0]}
                    >
                      {feedbackMetrics.ratingDistribution.map(
                        (entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={
                              entry.rating >= 4
                                ? "#109618"
                                : entry.rating >= 3
                                ? "#FF9900"
                                : "#DC3912"
                            }
                          />
                        )
                      )}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex justify-between items-center">
                <div className="flex items-center">
                  <ThumbsUp className="h-4 w-4 text-green-600 mr-1" />
                  <span className="text-sm font-medium text-gray-700">
                    {feedbackMetrics.positiveCount} Positive
                  </span>
                </div>
                <div className="flex items-center">
                  <ThumbsDown className="h-4 w-4 text-red-600 mr-1" />
                  <span className="text-sm font-medium text-gray-700">
                    {feedbackMetrics.negativeCount} Negative
                  </span>
                </div>
                <div className="flex items-center">
                  <Award className="h-4 w-4 text-blue-600 mr-1" />
                  <span className="text-sm font-medium text-gray-700">
                    Avg: {feedbackMetrics.overallRating}/5
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center">
              <Activity className="h-5 w-5 mr-2 text-blue-600" />
              Recent Activity
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Cases */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                <div className="p-5 border-b border-gray-200">
                  <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-blue-600" />
                    Recent Cases
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {caseData.slice(0, 5).map((caseItem) => (
                    <div
                      key={caseItem.id}
                      className="p-4 hover:bg-gray-50 transition"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-800">
                            {caseItem.title}
                          </h4>
                          <p className="text-sm text-gray-500 mt-1">
                            Case #{caseItem.case_number} • {caseItem.status}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded ${
                            caseItem.status === "assigned"
                              ? "bg-blue-100 text-blue-800"
                              : caseItem.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {caseItem.status}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500">
                        <span>
                          Client: {caseItem.client?.full_name || "Unknown"}
                        </span>
                        <span className="mx-2">•</span>
                        <span>
                          Lawyer: {caseItem.lawyer?.full_name || "Unassigned"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {caseData.length === 0 && (
                    <div className="p-4 text-center text-gray-500">
                      No recent cases found
                    </div>
                  )}
                </div>
                {caseData.length > 5 && (
                  <div className="p-4 border-t border-gray-200 text-center">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View All Cases
                    </button>
                  </div>
                )}
              </div>

              {/* Recent Feedback */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                <div className="p-5 border-b border-gray-200">
                  <h3 className="font-semibold text-lg text-gray-800 flex items-center">
                    <ThumbsUp className="h-5 w-5 mr-2 text-blue-600" />
                    Recent Feedback
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {feedbackData.slice(0, 5).map((feedback) => (
                    <div
                      key={feedback.id}
                      className="p-4 hover:bg-gray-50 transition"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`h-4 w-4 ${
                                  i < feedback.rating
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {feedback.comment || "No comment provided"}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(feedback.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-gray-500">
                        Case: {feedback.case?.title || "Unknown case"}
                      </div>
                    </div>
                  ))}
                  {feedbackData.length === 0 && (
                    <div className="p-4 text-center text-gray-500">
                      No recent feedback found
                    </div>
                  )}
                </div>
                {feedbackData.length > 5 && (
                  <div className="p-4 border-t border-gray-200 text-center">
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View All Feedback
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default AdminDashboard;
