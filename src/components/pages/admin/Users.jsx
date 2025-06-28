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
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t("warrantyUsersManagement")}</h1>
          <p className="text-gray-600 mt-2">{t("manageAllWarrantyUsers")}</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-50 text-blue-600 mr-4">
                <Users size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">{t("totalUsers")}</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-50 text-green-600 mr-4">
                <User size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">{t("activeUsers")}</p>
                <p className="text-2xl font-bold">{stats.active}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-50 text-orange-600 mr-4">
                <ShieldCheck size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">{t("admins")}</p>
                <p className="text-2xl font-bold">{stats.admins}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-50 text-purple-600 mr-4">
                <Users size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">{t("clients")}</p>
                <p className="text-2xl font-bold">{stats.clients}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="text-gray-400" size={18} />
              </div>
              <input
                type="text"
                placeholder={t("searchUsers")}
                className="pl-10 w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <button 
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                  onClick={() => document.getElementById('filterDropdown').classList.toggle('hidden')}
                >
                  <Filter size={18} />
                  <span>{t("filters")}</span>
                </button>
                
                <div id="filterDropdown" className="hidden absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg z-10 border border-gray-200 p-4">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t("role")}</label>
                    <select
                      className="w-full p-2 text-gray-700 border border-gray-300 rounded-md"
                      value={filters.role}
                      onChange={(e) => setFilters({...filters, role: e.target.value})}
                    >
                      <option value="">{t("allRoles")}</option>
                      <option value="admin">{t("admin")}</option>
                      <option value="client">{t("client")}</option>
                    </select>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">{t("status")}</label>
                    <select
                      className="w-full p-2 text-gray-700 border border-gray-300 rounded-md"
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t("from")}</label>
                      <input
                        type="date"
                        className="w-full p-2 border text-gray-700 border-gray-300 rounded-md"
                        value={filters.dateFrom}
                        onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t("to")}</label>
                      <input
                        type="date"
                        className="w-full p-2 text-gray-700 border border-gray-300 rounded-md"
                        value={filters.dateTo}
                        onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <button
                    className="mt-4 w-full py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    onClick={() => document.getElementById('filterDropdown').classList.add('hidden')}
                  >
                    {t("apply")}
                  </button>
                </div>
              </div>
              
              <div className="relative">
                <button 
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                  onClick={() => document.getElementById('exportDropdown').classList.toggle('hidden')}
                >
                  <Download size={18} />
                  <span>{t("export")}</span>
                </button>
                
                <div id="exportDropdown" className="hidden absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => { handleExport("pdf"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    PDF
                  </button>
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => { handleExport("excel"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    Excel
                  </button>
                  <button 
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => { handleExport("csv"); document.getElementById('exportDropdown').classList.add('hidden'); }}
                  >
                    CSV
                  </button>
                </div>
              </div>
              
              <Link
                to="/admin/users/create"
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                <Plus size={18} />
                <span>{t("addUser")}</span>
              </Link>
            </div>
          </div>
          
          {/* Active filters */}
          {(filters.role || filters.status || filters.dateFrom || filters.dateTo) && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.role && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {t("role")}: {t(filters.role)}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-200 hover:bg-blue-300"
                    onClick={() => setFilters({...filters, role: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.status && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {t("status")}: {t(filters.status)}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-green-200 hover:bg-green-300"
                    onClick={() => setFilters({...filters, status: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.dateFrom && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  {t("from")}: {new Date(filters.dateFrom).toLocaleDateString()}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-purple-200 hover:bg-purple-300"
                    onClick={() => setFilters({...filters, dateFrom: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              {filters.dateTo && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                  {t("to")}: {new Date(filters.dateTo).toLocaleDateString()}
                  <button 
                    className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-orange-200 hover:bg-orange-300"
                    onClick={() => setFilters({...filters, dateTo: ""})}
                  >
                    ×
                  </button>
                </span>
              )}
              <button 
                className="text-sm text-blue-600 hover:text-blue-800"
                onClick={() => setFilters({ role: "", status: "", dateFrom: "", dateTo: "" })}
              >
                {t("clearAll")}
              </button>
            </div>
          )}
        </div>

        {/* Users Table */}
        <div className="bg-white shadow rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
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
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("contact")}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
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
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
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
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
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
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t("actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {currentUsers.length > 0 ? (
                  currentUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <User className="text-gray-500" size={20} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.phone}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <Link
                            to={`/admin/users/edit/${user.id}`}
                            className="text-blue-600 hover:text-blue-900"
                            title={t("edit")}
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="text-red-600 hover:text-red-900"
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
                    <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                      {t("noUsersFound")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredUsers.length > usersPerPage && (
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                    currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t("previous")}
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredUsers.length / usersPerPage)))}
                  disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                  className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                    currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {t("next")}
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    {t("showing")} <span className="font-medium">{(currentPage - 1) * usersPerPage + 1}</span> {t("to")} <span className="font-medium">
                      {Math.min(currentPage * usersPerPage, filteredUsers.length)}
                    </span> {t("of")} <span className="font-medium">{filteredUsers.length}</span> {t("results")}
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">{t("first")}</span>
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      <ChevronLeft className="h-5 w-5 -ml-2" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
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
                              ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredUsers.length / usersPerPage)))}
                      disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                      className={`relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">{t("next")}</span>
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(Math.ceil(filteredUsers.length / usersPerPage))}
                      disabled={currentPage === Math.ceil(filteredUsers.length / usersPerPage)}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === Math.ceil(filteredUsers.length / usersPerPage) ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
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
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">{t("userRolesDistribution")}</h3>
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

            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">{t("userGrowth")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsLineChart
                    data={chartData.lineData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" stroke="#6B7280" />
                    <YAxis stroke="#6B7280" />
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