/* eslint-disable no-undef */
/* eslint-disable react/jsx-no-undef */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { 
  ShieldCheck, Settings, FileSearch, ClipboardCheck, Headphones, 
  Database, AlertCircle, Users, ChevronLeft, ChevronRight, Eye, EyeOff,
  User, Mail, Phone, Calendar, Filter, Download, Plus, Edit, Trash2,
  Search, PieChart as PieChartIcon, LineChart as LineChartIcon, ArrowUp, ArrowDown
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { 
  ResponsiveContainer, 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  LineChart as RechartsLineChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Line 
} from "recharts";

const WarrantyUsers = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    role: "",
    status: "",
    dateFrom: "",
    dateTo: ""
  });
  const [sortConfig, setSortConfig] = useState({
    key: "created_at",
    direction: "desc"
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Transform API data to match component expectations
  const transformUserData = (apiUsers) => {
    return apiUsers.map(user => ({
      id: user.id,
      name: `${user.first_name} ${user.middle_name ? user.middle_name + ' ' : ''}${user.last_name}`.trim(),
      email: user.email,
      phone: user.phone_number,
      role: user.role,
      status: user.status === "Non-Active" ? "inactive" : "active",
      created_at: user.created_at,
      first_name: user.first_name,
      last_name: user.last_name,
      middle_name: user.middle_name,
      phone_number: user.phone_number
    }));
  };

  // Fetch users data
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/users", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        
        console.log("API Response:", response.data);
        
        let userData = [];
        if (Array.isArray(response.data)) {
          userData = response.data;
        } else if (response.data.users && Array.isArray(response.data.users)) {
          userData = response.data.users;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          userData = response.data.data;
        }
        
        const transformedUsers = transformUserData(userData);
        setUsers(transformedUsers);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError(t("failedToLoadUsers"));
        setLoading(false);
        setUsers([]);
      }
    };

    fetchUsers();
  }, [t]);

  // Apply filters, search and sorting
  useEffect(() => {
    let result = [...users];

    // Apply search
    if (searchTerm) {
      result = result.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    if (filters.role) {
      result = result.filter(user => user.role === filters.role);
    }
    if (filters.status) {
      result = result.filter(user => user.status === filters.status);
    }
    if (filters.dateFrom) {
      result = result.filter(user => new Date(user.created_at) >= new Date(filters.dateFrom));
    }
    if (filters.dateTo) {
      result = result.filter(user => new Date(user.created_at) <= new Date(filters.dateTo));
    }

    // Apply sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        if (sortConfig.key === 'created_at') {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        
        if (aVal < bVal) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (aVal > bVal) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredUsers(result);
  }, [users, searchTerm, filters, sortConfig]);

  // Handle sort request
  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  // Delete user
  const handleDelete = async (userId) => {
    if (!window.confirm(t("confirmDeleteUser"))) return;
    
    try {
      await axios.delete(`http://127.0.0.1:8000/delete/${userId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });
      setUsers(users.filter(user => user.id !== userId));
      setSuccess(t("userDeletedSuccessfully"));
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      console.error("Error deleting user:", err);
      setError(t("failedToDeleteUser"));
      setTimeout(() => setError(""), 5000);
    }
  };

  // Handle export (placeholder function)
  const handleExport = (format) => {
    console.log(`Exporting as ${format}`);
    // Add your export logic here
  };

  // Calculate statistics
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter(u => u.status === "active").length;
    const admins = users.filter(u => u.role === "admin").length;
    const clients = users.filter(u => u.role === "client").length;

    return { total, active, admins, clients };
  }, [users]);

  // Get current users for pagination
  const currentUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * usersPerPage;
    return filteredUsers.slice(startIndex, startIndex + usersPerPage);
  }, [filteredUsers, currentPage, usersPerPage]);

  // Role badge styling
  const getRoleBadge = (role) => {
    const roles = {
      admin: { bg: "bg-blue-100", text: "text-blue-800", icon: <ShieldCheck size={14} /> },
      client: { bg: "bg-green-100", text: "text-green-800", icon: <User size={14} /> }
    };
    return roles[role] || { bg: "bg-gray-100", text: "text-gray-800", icon: <User size={14} /> };
  };

  // Status badge styling
  const getStatusBadge = (status) => {
    const statuses = {
      active: { bg: "bg-green-100", text: "text-green-800" },
      inactive: { bg: "bg-gray-100", text: "text-gray-800" },
      suspended: { bg: "bg-red-100", text: "text-red-800" }
    };
    return statuses[status] || { bg: "bg-gray-100", text: "text-gray-800" };
  };

  // Prepare chart data
  const chartData = useMemo(() => {
    // Pie chart data
    const pieData = [
      { name: t("admins"), value: stats.admins, color: "#3B82F6" },
      { name: t("clients"), value: stats.clients, color: "#10B981" }
    ];

    // Line chart data
    const lineData = Object.entries(
      users.reduce((acc, user) => {
        const date = new Date(user.created_at).toLocaleDateString();
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {})
    )
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

    return { pieData, lineData };
  }, [users, stats, t]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-blue-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-blue-900 min-h-screen">
      {/* Mobile top padding to account for hamburger menu */}
      <div className="p-4 md:p-6 pt-16 md:pt-6">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-800 text-green-100 border border-green-700 rounded-lg">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-800 text-red-100 border border-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white">{t("warrantyUsersManagement")}</h1>
          <p className="text-blue-200 mt-2 text-sm md:text-base">{t("manageAllWarrantyUsers")}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-blue-800 p-4 md:p-6 rounded-xl shadow border border-blue-700">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-full bg-blue-700 text-blue-200 mr-3 md:mr-4">
                <Users size={20} className="md:w-6 md:h-6" />
              </div>
              <div>
                <p className="text-blue-300 text-xs md:text-sm">{t("totalUsers")}</p>
                <p className="text-xl md:text-2xl font-bold text-white">{stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-800 p-4 md:p-6 rounded-xl shadow border border-blue-700">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-full bg-green-700 text-green-200 mr-3 md:mr-4">
                <User size={20} className="md:w-6 md:h-6" />
              </div>
              <div>
                <p className="text-blue-300 text-xs md:text-sm">{t("activeUsers")}</p>
                <p className="text-xl md:text-2xl font-bold text-white">{stats.active}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-800 p-4 md:p-6 rounded-xl shadow border border-blue-700">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-full bg-indigo-700 text-indigo-200 mr-3 md:mr-4">
                <ShieldCheck size={20} className="md:w-6 md:h-6" />
              </div>
              <div>
                <p className="text-blue-300 text-xs md:text-sm">{t("admins")}</p>
                <p className="text-xl md:text-2xl font-bold text-white">{stats.admins}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-800 p-4 md:p-6 rounded-xl shadow border border-blue-700">
            <div className="flex items-center">
              <div className="p-2 md:p-3 rounded-full bg-purple-700 text-purple-200 mr-3 md:mr-4">
                <Users size={20} className="md:w-6 md:h-6" />
              </div>
              <div>
                <p className="text-blue-300 text-xs md:text-sm">{t("clients")}</p>
                <p className="text-xl md:text-2xl font-bold text-white">{stats.clients}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-blue-800 p-4 md:p-6 rounded-xl shadow border border-blue-700 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="text-blue-400" size={18} />
              </div>
              <input
                type="text"
                placeholder={t("searchUsers")}
                className="pl-10 w-full text-white p-2 bg-blue-900 border border-blue-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <div className="relative">
                <button 
                  className="flex items-center space-x-2 px-3 md:px-4 py-2 bg-blue-700 text-blue-200 rounded-lg hover:bg-blue-600 text-sm md:text-base"
                  onClick={() => document.getElementById('filterDropdown').classList.toggle('hidden')}
                >
                  <Filter size={16} className="md:w-5 md:h-5" />
                  <span>{t("filters")}</span>
                </button>
                
                <div id="filterDropdown" className="hidden absolute right-0 mt-2 w-64 bg-blue-800 rounded-lg shadow-lg z-10 border border-blue-700 p-4">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-blue-300 mb-1">{t("role")}</label>
                    <select
                      className="w-full p-2 text-white bg-blue-900 border border-blue-700 rounded-lg text-sm"
                      value={filters.role}
                      onChange={(e) => setFilters({...filters, role: e.target.value})}
                    >
                      <option value="">{t("allRoles")}</option>
                      <option value="admin">{t("admin")}</option>
                      <option value="client">{t("client")}</option>
                    </select>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-blue-300 mb-1">{t("status")}</label>
                    <select
                      className="w-full p-2 text-white bg-blue-900 border border-blue-700 rounded-lg text-sm"
                      value={filters.status}
                      onChange={(e) => setFilters({...filters, status: e.target.value})}
                    >
                      <option value="">{t("allStatuses")}</option>
                      <option value="active">{t("active")}</option>
                      <option value="inactive">{t("inactive")}</option>
                      <option value="suspended">{t("suspended")}</option>
                    </select>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-blue-300 mb-1">{t("from")}</label>
                      <input
                        type="date"
                        className="w-full p-2 border text-white bg-blue-900 border-blue-700 rounded-lg text-sm"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-blue-300 mb-1">{t("to")}</label>
                      <input
                        type="date"
                        className="w-full p-2 text-white bg-blue-900 border border-blue-700 rounded-lg text-sm"
                        value={filters.dateTo}
                        onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <button
                    className="mt-4 w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    onClick={() => document.getElementById('filterDropdown').classList.add('hidden')}
                  >
                    {t("apply")}
                  </button>
                </div>
              </div>
              
              <div className="relative">
                <button 
                  className="flex items-center space-x-2 px-3 md:px-4 py-2 bg-blue-700 text-blue-200 rounded-lg hover:bg-blue-600 text-sm md:text-base"
                  onClick={() => document.getElementById('exportDropdown').classList.toggle('hidden')}
                >
                  <Download size={16} className="md:w-5 md:h-5" />
                  <span>{t("export")}</span>
                </button>
                
                <div id="exportDropdown" className="hidden absolute right-0 mt-2 w-40 bg-blue-800 rounded-lg shadow-lg z-10 border border-blue-700">
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-blue-200 hover:bg-blue-700"
                    onClick={() => { handleExport("pdf"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    PDF
                  </button>
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-blue-200 hover:bg-blue-700"
                    onClick={() => { handleExport("excel"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    Excel
                  </button>
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-blue-200 hover:bg-blue-700"
                    onClick={() => { handleExport("csv"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    CSV
                  </button>
                </div>
              </div>
              
              <Link
                to="/admin/users/create"
                className="flex items-center space-x-2 px-3 md:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm md:text-base"
              >
                <Plus size={16} className="md:w-5 md:h-5" />
                <span>{t("addUser")}</span>
              </Link>
            </div>
          </div>
          
          {/* Active filters */}
          {(filters.role || filters.status || filters.dateFrom || filters.dateTo) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.role && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-700 text-blue-200">
                  {t("role")}: {t(filters.role)}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-600 hover:bg-blue-500"
                    onClick={() => setFilters({...filters, role: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.status && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-700 text-green-200">
                  {t("status")}: {t(filters.status)}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-green-600 hover:bg-green-500"
                    onClick={() => setFilters({...filters, status: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.dateFrom && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-700 text-purple-200">
                  {t("from")}: {new Date(filters.dateFrom).toLocaleDateString()}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-purple-600 hover:bg-purple-500"
                    onClick={() => setFilters({...filters, dateFrom: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.dateTo && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-700 text-indigo-200">
                  {t("to")}: {new Date(filters.dateTo).toLocaleDateString()}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-indigo-600 hover:bg-indigo-500"
                    onClick={() => setFilters({...filters, dateTo: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              <button 
                className="text-sm text-blue-300 hover:text-white"
                onClick={() => setFilters({ role: "", status: "", dateFrom: "", dateTo: "" })}
              >
                {t("clearAll")}
              </button>
            </div>
          )}
        </div>

        {/* Users Table */}
        <div className="bg-blue-800 shadow rounded-xl border border-blue-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-blue-700">
              <thead className="bg-blue-900">
                <tr>
                  <th 
                    scope="col" 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("name")}
                  >
                    <div className="flex items-center">
                      {t("name")}
                      {sortConfig.key === "name" && (
                        sortConfig.direction === "asc" ? 
                        <ArrowUp className="ml-1" size={14} /> : 
                        <ArrowDown className="ml-1" size={14} />
                      )}
                    </div>
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider">
                    {t("contact")}
                  </th>
                  <th 
                    scope="col" 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("role")}
                  >
                    <div className="flex items-center">
                      {t("role")}
                      {sortConfig.key === "role" && (
                        sortConfig.direction === "asc" ? 
                        <ArrowUp className="ml-1" size={14} /> : 
                        <ArrowDown className="ml-1" size={14} />
                      )}
                    </div>
                  </th>
                  <th 
                    scope="col" 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("status")}
                  >
                    <div className="flex items-center">
                      {t("status")}
                      {sortConfig.key === "status" && (
                        sortConfig.direction === "asc" ? 
                        <ArrowUp className="ml-1" size={14} /> : 
                        <ArrowDown className="ml-1" size={14} />
                      )}
                    </div>
                  </th>
                  <th 
                    scope="col" 
                    className="px-4 md:px-6 py-3 text-left text-xs font-medium text-blue-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort("created_at")}
                  >
                    <div className="flex items-center">
                      {t("createdAt")}
                      {sortConfig.key === "created_at" && (
                        sortConfig.direction === "asc" ? 
                        <ArrowUp className="ml-1" size={14} /> : 
                        <ArrowDown className="ml-1" size={14} />
                      )}
                    </div>
                  </th>
                  <th scope="col" className="px-4 md:px-6 py-3 text-right text-xs font-medium text-blue-300 uppercase tracking-wider">
                    {t("actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-blue-800 divide-y divide-blue-700">
                {currentUsers.length > 0 ? (
                  currentUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-blue-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-700 flex items-center justify-center">
                            <User className="text-blue-300" size={20} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-white">{user.name}</div>
                            <div className="text-sm text-blue-300">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-white">{user.phone}</div>
                        <div className="text-sm text-blue-300">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadge(user.role).bg} ${getRoleBadge(user.role).text}`}>
                          {getRoleBadge(user.role).icon}
                          <span className="ml-1">{t(user.role)}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(user.status).bg} ${getStatusBadge(user.status).text}`}>
                          {t(user.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-300">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link
                            to={`/admin/users/edit/${user.id}`}
                            className="text-blue-400 hover:text-blue-300"
                            title={t("edit")}
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="text-red-400 hover:text-red-300"
                            title={t("delete")}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-4 text-center text-sm text-blue-300">
                      {t("noUsersFound")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredUsers.length > usersPerPage && (
            <div className="bg-blue-900 px-4 py-3 flex items-center justify-between border-t border-blue-700 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-4 py-2 border border-blue-700 text-sm font-medium rounded-lg ${
                    currentPage === 1 ? 'bg-blue-800 text-blue-500' : 'bg-blue-800 text-blue-300 hover:bg-blue-700'
                  }`}
                >
                  {t("previous")}
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredUsers.length / usersPerPage)))}
                  disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                  className={`ml-3 relative inline-flex items-center px-4 py-2 border border-blue-700 text-sm font-medium rounded-lg ${
                    currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'bg-blue-800 text-blue-500' : 'bg-blue-800 text-blue-300 hover:bg-blue-700'
                  }`}
                >
                  {t("next")}
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-blue-300">
                    {t("showing")} <span className="font-medium text-white">{(currentPage - 1) * usersPerPage + 1}</span> {t("to")} <span className="font-medium text-white">
                      {Math.min(currentPage * usersPerPage, filteredUsers.length)}
                    </span> {t("of")} <span className="font-medium text-white">{filteredUsers.length}</span> {t("results")}
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-lg border border-blue-700 bg-blue-800 text-sm font-medium ${
                        currentPage === 1 ? 'text-blue-500' : 'text-blue-300 hover:bg-blue-700'
                      }`}
                    >
                      <span className="sr-only">{t("first")}</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      <ChevronLeft className="h-5 w-5 -ml-2" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 border border-blue-700 bg-blue-800 text-sm font-medium ${
                        currentPage === 1 ? 'text-blue-500' : 'text-blue-300 hover:bg-blue-700'
                      }`}
                    >
                      <span className="sr-only">{t("previous")}</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>

                    {/* Page numbers */}
                    {Array.from({ length: Math.min(5, Math.ceil(filteredUsers.length / usersPerPage)) }, (_, i) => {
                      let pageNum;
                      if (Math.ceil(filteredUsers.length / usersPerPage) <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= Math.ceil(filteredUsers.length / usersPerPage) - 2) {
                        pageNum = Math.ceil(filteredUsers.length / usersPerPage) - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNum 
                              ? 'z-10 bg-blue-600 border-blue-500 text-white' 
                              : 'bg-blue-800 border-blue-700 text-blue-300 hover:bg-blue-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredUsers.length / usersPerPage)))}
                      disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                      className={`relative inline-flex items-center px-2 py-2 border border-blue-700 bg-blue-800 text-sm font-medium ${
                        currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'text-blue-500' : 'text-blue-300 hover:bg-blue-700'
                      }`}
                    >
                      <span className="sr-only">{t("next")}</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(Math.ceil(filteredUsers.length / usersPerPage))}
                      disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-lg border border-blue-700 bg-blue-800 text-sm font-medium ${
                        currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'text-blue-500' : 'text-blue-300 hover:bg-blue-700'
                      }`}
                    >
                      <span className="sr-only">{t("last")}</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      <ChevronRight className="h-5 w-5 -ml-2" aria-hidden="true" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Analytics Section */}
        {users.length > 0 && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-blue-800 p-6 rounded-xl shadow border border-blue-700">
              <h3 className="text-lg font-medium text-white mb-4">{t("userRolesDistribution")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={chartData.pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {chartData.pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-blue-800 p-6 rounded-xl shadow border border-blue-700">
              <h3 className="text-lg font-medium text-white mb-4">{t("userGrowth")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLineChart
                    data={chartData.lineData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E3A8A" />
                    <XAxis dataKey="date" stroke="#93C5FD" />
                    <YAxis stroke="#93C5FD" />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      name={t("newUsers")}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarrantyUsers;