/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { 
  ArrowLeft, User, Mail, Phone, ShieldCheck, 
  ChevronDown, ChevronUp, Save, X 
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
      admin: { bg: "bg-blue-100", text: "text-blue-800", icon: <ShieldCheck size={16} /> },
      client: { bg: "bg-green-100", text: "text-green-800", icon: <User size={16} /> }
    };
    return roles[role] || { bg: "bg-gray-100", text: "text-gray-800", icon: <User size={16} /> };
  };

  // Status badge styling
  const getStatusBadge = (status) => {
    const statuses = {
      active: { bg: "bg-green-100", text: "text-green-800" },
      inactive: { bg: "bg-gray-100", text: "text-gray-800" }
    };
    return statuses[status] || { bg: "bg-gray-100", text: "text-gray-800" };
  };

  if (loading && !data.id) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t("editUser")}</h1>
            <p className="text-gray-600 mt-2">{t("updateUserDetails")}</p>
          </div>
          <Link
            to="/admin/users"
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="mr-1" size={18} />
            {t("backToUsers")}
          </Link>
        </div>

        {/* Messages */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">{t("userInformation")}</h2>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("firstName")} *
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
                    className="pl-10 w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="middle_name" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("middleName")}
                </label>
                <input
                  id="middle_name"
                  name="middle_name"
                  type="text"
                  value={data.middle_name || ""}
                  onChange={handleChange}
                  className="w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("lastName")} *
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  value={data.last_name || ""}
                  onChange={handleChange}
                  required
                  className="w-full p-2 text-gray-700 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("email")} *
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
                    className="pl-10 w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("phoneNumber")} *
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
                    className="pl-10 w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("role")} *
                </label>
                <select
                  id="role"
                  name="role"
                  value={data.role || "client"}
                  onChange={handleChange}
                  required
                  className="w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="admin">{t("admin")}</option>
                  <option value="client">{t("client")}</option>
                </select>
                <div className="mt-2">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadge(data.role).bg} ${getRoleBadge(data.role).text}`}>
                    {getRoleBadge(data.role).icon}
                    <span className="ml-1">{t(data.role)}</span>
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                  {t("status")} *
                </label>
                <select
                  id="status"
                  name="status"
                  value={data.status || "active"}
                  onChange={handleChange}
                  required
                  className="w-full text-gray-700 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">{t("active")}</option>
                  <option value="inactive">{t("inactive")}</option>
                </select>
                <div className="mt-2">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(data.status).bg} ${getStatusBadge(data.status).text}`}>
                    {t(data.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate("/admin/users")}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <X className="mr-2" size={16} />
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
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