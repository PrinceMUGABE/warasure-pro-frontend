/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, User, Mail, Phone, ShieldCheck, 
  ChevronDown, Save, X 
} from "lucide-react";
import { useTranslation } from "react-i18next";

const EditUser = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [data, setData] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    role: "client",
    status: "active"
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  // Fetch the user data by ID
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setErrorMessage(t("noTokenFound"));
      return;
    }

    setLoading(true);
    axios
      .get(`http://127.0.0.1:8000/user/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        if (res.data) {
          // Transform status to match our system
          const transformedData = {
            ...res.data,
            status: res.data.status === "Non-Active" ? "inactive" : "active"
          };
          setData(transformedData);
        }
      })
      .catch((err) => {
        console.error("Error fetching user data:", err);
        setErrorMessage(err.response?.data?.message || t("errorFetchingUser"));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id, t]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
  
    if (!token) {
      setErrorMessage(t("noTokenFound"));
      return;
    }
  
    setLoading(true);
    setErrorMessage("");
    
    // Transform status back to API format
    const apiData = {
      ...data,
      status: data.status === "inactive" ? "Non-Active" : "Active"
    };

    axios
      .put(`http://127.0.0.1:8000/update/${id}/`, apiData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        if (res.data) {
          setSuccessMessage(t("userUpdatedSuccessfully"));
          setTimeout(() => {
            navigate("/admin/users");
          }, 1500);
        }
      })
      .catch((err) => {
        console.error("Error updating user:", err);
        const backendMessage = err.response?.data?.message || 
                             err.response?.data?.detail || 
                             t("errorUpdatingUser");
        setErrorMessage(backendMessage);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Role badge styling
  const getRoleBadge = (role) => {
    const roles = {
      admin: { 
        bg: "bg-blue-100", 
        text: "text-blue-800", 
        icon: <ShieldCheck size={16} className="text-blue-600" /> 
      },
      client: { 
        bg: "bg-green-100", 
        text: "text-green-800", 
        icon: <User size={16} className="text-green-600" /> 
      }
    };
    return roles[role] || { 
      bg: "bg-gray-100", 
      text: "text-gray-800", 
      icon: <User size={16} className="text-gray-600" /> 
    };
  };

  // Status badge styling
  const getStatusBadge = (status) => {
    const statuses = {
      active: { 
        bg: "bg-green-100", 
        text: "text-green-800",
        icon: <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
      },
      inactive: { 
        bg: "bg-gray-100", 
        text: "text-gray-800",
        icon: <div className="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
      }
    };
    return statuses[status] || { 
      bg: "bg-gray-100", 
      text: "text-gray-800",
      icon: <div className="w-2 h-2 rounded-full bg-gray-500 mr-2"></div>
    };
  };

  if (loading && !data.id) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-blue-50 min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header with back button */}
        <div className="mb-8">
          <Link
            to="/admin/users"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-6"
          >
            <ArrowLeft className="mr-2" size={18} />
            {t("backToUsers")}
          </Link>
          
          <div className="bg-white rounded-xl shadow-md p-6">
            <h1 className="text-2xl font-bold text-gray-800">{t("editUser")}</h1>
            <p className="text-gray-600 mt-1">{t("updateUserDetails")}</p>
          </div>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>{successMessage}</span>
            </div>
          </div>
        )}
        
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 bg-blue-800 text-white">
            <h2 className="text-xl font-semibold">{t("userInformation")}</h2>
            <p className="text-blue-100 opacity-90 mt-1">{t("updateRequiredFields")}</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* First Name */}
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("firstName")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="text-gray-400" size={18} />
                  </div>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={data.first_name || ""}
                    onChange={handleChange}
                    required
                    className="pl-10 w-full text-gray-700 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="John"
                  />
                </div>
              </div>

              {/* Middle Name */}
              <div>
                <label htmlFor="middle_name" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("middleName")}
                </label>
                <input
                  id="middle_name"
                  name="middle_name"
                  type="text"
                  value={data.middle_name || ""}
                  onChange={handleChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="(Optional)"
                />
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("lastName")} <span className="text-red-500">*</span>
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  value={data.last_name || ""}
                  onChange={handleChange}
                  required
                  className="w-full p-3 text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("email")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="text-gray-400" size={18} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={data.email || ""}
                    onChange={handleChange}
                    required
                    className="pl-10 w-full text-gray-700 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="user@example.com"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("phoneNumber")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="text-gray-400" size={18} />
                  </div>
                  <input
                    id="phone_number"
                    name="phone_number"
                    type="text"
                    value={data.phone_number || ""}
                    onChange={handleChange}
                    required
                    className="pl-10 w-full text-gray-700 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0781234567"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Role */}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("role")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="role"
                    name="role"
                    value={data.role || "client"}
                    onChange={handleChange}
                    required
                    className="appearance-none w-full p-3 text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                  >
                    <option value="admin">{t("admin")}</option>
                    <option value="client">{t("client")}</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown className="text-gray-400" size={18} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getRoleBadge(data.role).bg} ${getRoleBadge(data.role).text}`}>
                    {getRoleBadge(data.role).icon}
                    <span className="ml-1.5">{t(data.role)}</span>
                  </span>
                </div>
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  {t("status")} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="status"
                    name="status"
                    value={data.status || "active"}
                    onChange={handleChange}
                    required
                    className="appearance-none w-full p-3 text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10"
                  >
                    <option value="active">{t("active")}</option>
                    <option value="inactive">{t("inactive")}</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <ChevronDown className="text-gray-400" size={18} />
                  </div>
                </div>
                <div className="mt-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(data.status).bg} ${getStatusBadge(data.status).text}`}>
                    {getStatusBadge(data.status).icon}
                    <span className="ml-1.5">{t(data.status)}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="flex items-center px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <X className="mr-2" size={16} />
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-5 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t("updating")}...
                  </>
                ) : (
                  <>
                    <Save className="mr-2" size={16} />
                    {t("saveChanges")}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditUser;