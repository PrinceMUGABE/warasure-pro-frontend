/* eslint-disable react/display-name */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faDownload,
  faSearch,
  faUser,
  faFilter,
  faPlus,
  faCheckCircle,
  faTimesCircle,
  faTimes,
  faSpinner,
  faEye,
  faChevronLeft,
  faChevronRight,
  faFile,
  faFileExcel,
  faFileCsv,
  faShield,
  faCertificate,
  faUsers,
  faCalendarAlt,
  faWarehouse,
  faPrint,
  faExclamationTriangle,
  faCheck,
  faUserShield,
  faClock,
  faBan,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://127.0.0.1:8000";
const token = localStorage.getItem("token");
const CHAT_URL = "http://127.0.0.1:8000/chat/";

const ClaimService = {
  // Helper function to get fresh token
  getToken: () => {
    const token = localStorage.getItem("token");
    console.log("User Token: ", token);
    return token;
  },

  // Helper function to handle API responses
  handleResponse: async (response) => {
    if (response.status === 401) {
      console.error("Authentication failed - token may be expired");
      localStorage.removeItem("token");
      throw new Error("Authentication failed");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    return await response.json();
  },

  getAllClaims: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/claims/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await ClaimService.handleResponse(response);
      console.log("Fetched claims: ", data);
      return data;
    } catch (error) {
      console.error("Error fetching claims:", error);
      throw error;
    }
  },

  getClientClaims: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/client/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await ClaimService.handleResponse(response);
      console.log("Fetched claims data:", data);

      // Return the claims array from the response
      return {
        claims: data.claims || [],
        count: data.count || 0,
      };
    } catch (error) {
      console.error("Error fetching client claims:", error);
      throw error;
    }
  },

  getClaimDetail: async (claimId) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/${claimId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await ClaimService.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error fetching claim detail:", error);
      throw error;
    }
  },

  createClaim: async (claimData) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/create/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(claimData),
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in createClaim:", error);
      throw error;
    }
  },

  updateClaimStatus: async (claimId, updateData) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `${API_BASE_URL}/claim/update-status/${claimId}/`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        }
      );

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in updateClaimStatus:", error);
      throw error;
    }
  },

  assignClaim: async (claimId, adminId) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/assign/${claimId}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ admin_id: adminId }),
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in assignClaim:", error);
      throw error;
    }
  },

  getClaimStatistics: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/my-statistics/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching claim statistics:", error);
      throw error;
    }
  },

  getAdmins: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/admins/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching admins:", error);
      throw error;
    }
  },
};

const WarrantyService = {
  // Helper function to get fresh token
  getToken: () => {
    const token = localStorage.getItem("token");
    console.log("User Token: ", token);
    return token;
  },

  // Helper function to handle API responses
  handleResponse: async (response) => {
    if (response.status === 401) {
      console.error("Authentication failed - token may be expired");
      localStorage.removeItem("token");
      throw new Error("Authentication failed");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    return await response.json();
  },

  getAllWarranties: async () => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/warranty/user/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await WarrantyService.handleResponse(response);
      console.log("Fetched warranties: ", data);
      return data;
    } catch (error) {
      console.error("Error fetching warranties:", error);
      throw error;
    }
  },
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-red-100 bg-red-900 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function My_Claims() {
  const { t } = useTranslation();
  const [claimsData, setClaimsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [claimsPerPage, setClaimsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentClaim, setCurrentClaim] = useState(null);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [userRole, setUserRole] = useState("client");
  const [warrantiesData, setWarrantiesData] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    claimType: "",
    assignedTo: "",
    sortBy: "",
    sortOrder: "desc",
  });
  const navigate = useNavigate();

  // Add useEffect to load data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Get user info from localStorage or token
        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("No authentication token found");
        }

        // Decode token to get user info (if needed)
        // You might need to implement getUserInfo or get it from token
        const userInfo = JSON.parse(localStorage.getItem("user") || "{}");
        setCurrentUser(userInfo);
        setUserRole(userInfo.role || "client");

        // Load claims based on user role
        let claimsResponse;
        if (userRole === "admin") {
          claimsResponse = await ClaimService.getAllClaims();
        } else {
          claimsResponse = await ClaimService.getClientClaims();
        }

        // Handle different response formats
        if (claimsResponse.claims) {
          setClaimsData(claimsResponse.claims);
        } else if (Array.isArray(claimsResponse)) {
          setClaimsData(claimsResponse);
        } else {
          setClaimsData([]);
        }

        // Load warranties if user is client
        if (userRole === "client") {
          try {
            const warrantiesResponse = await WarrantyService.getAllWarranties();
            setWarrantiesData(warrantiesResponse.warranties || warrantiesResponse || []);
          } catch (warrantyError) {
            console.error("Error loading warranties:", warrantyError);
            // Don't fail the whole component if warranties fail
          }
        }

        // Load admins if user is admin
        if (userRole === "admin") {
          try {
            const adminsResponse = await ClaimService.getAdmins();
            setAdmins(adminsResponse.admins || adminsResponse || []);
          } catch (adminError) {
            console.error("Error loading admins:", adminError);
          }
        }

      } catch (error) {
        console.error("Error loading data:", error);
        setError(error.message);
        setClaimsData([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [userRole]); // Add userRole as dependency

  const calculateStatistics = (claims) => {
    const statusCounts = {
      pending: 0,
      under_review: 0,
      resolved: 0,
      rejected: 0,
      approved: 0,
    };

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0,
    };

    claims.forEach((claim) => {
      statusCounts[claim.status] = (statusCounts[claim.status] || 0) + 1;
      priorityCounts[claim.priority] =
        (priorityCounts[claim.priority] || 0) + 1;
    });

    return {
      total_claims: claims.length,
      status_breakdown: statusCounts,
      priority_breakdown: priorityCounts,
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "under_review":
        return "bg-blue-100 text-blue-800";
      case "approved":
        return "bg-indigo-100 text-indigo-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "low":
        return "bg-green-100 text-green-800";
      case "medium":
        return "bg-blue-100 text-blue-800";
      case "high":
        return "bg-yellow-100 text-yellow-800";
      case "urgent":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleSendMessage = async (claim) => {
    try {
      console.log("Handling send message for claim:", claim.id);
      
      // First check if the claim has a chat_room property
      if (claim.chat_room?.id) {
        console.log("Chat room exists, navigating to it");
        navigate(`/customer/chat/${claim.chat_room.id}`, {
          state: {
            claimId: claim.id,
            claimTitle: claim.title,
            chatRoomId: claim.chat_room.id,
          },
        });
        return;
      }
  
      // If no chat room exists, try to create one
      try {
        console.log("Creating new chat room for claim:", claim.id);
        const response = await axios.post(
          `${CHAT_URL}rooms/create/${claim.id}/`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
  
        if (response.data?.id) {
          console.log("Successfully created chat room:", response.data.id);
          navigate(`/customer/chat/${response.data.id}`, {
            state: {
              claimId: claim.id,
              claimTitle: claim.title,
              chatRoomId: response.data.id,
            },
          });
        }
      } catch (createError) {
        console.log("Create error:", createError.response?.data);
        
        // If creation fails because room exists, try to fetch existing room
        if (createError.response?.status === 400 && 
            createError.response?.data?.error === "Chat room already exists for this claim") {
          
          // Fetch the existing chat room for this claim
          const roomResponse = await axios.get(
            `${CHAT_URL}rooms/claim/${claim.id}/`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          
          if (roomResponse.data?.id) {
            console.log("Fetched existing chat room:", roomResponse.data.id);
            navigate(`/customer/chat/${roomResponse.data.id}`, {
              state: {
                claimId: claim.id,
                claimTitle: claim.title,
                chatRoomId: roomResponse.data.id,
              },
            });
          }
        } else {
          throw createError;
        }
      }
    } catch (error) {
      console.error("Error accessing chat room:", error);
      setMessage("Failed to access chat room. Please try again.");
      setMessageType("error");
    }
  };

  const summaryData = React.useMemo(() => {
    const stats = calculateStatistics(claimsData);

    return [
      {
        title: t("total_claims"),
        value: stats.total_claims || 0,
        icon: faShield,
        color: "bg-blue-100 text-blue-800",
      },
      {
        title: t("pending"),
        value: stats.status_breakdown.pending || 0,
        icon: faClock,
        color: "bg-yellow-100 text-yellow-800",
      },
      {
        title: t("under_review"),
        value: stats.status_breakdown.under_review || 0,
        icon: faUserShield,
        color: "bg-purple-100 text-purple-800",
      },
      {
        title: t("resolved"),
        value: stats.status_breakdown.resolved || 0,
        icon: faCheck,
        color: "bg-green-100 text-green-800",
      },
      {
        title: t("rejected"),
        value: stats.status_breakdown.rejected || 0,
        icon: faBan,
        color: "bg-red-100 text-red-800",
      },
      {
        title: t("approved"),
        value: stats.status_breakdown.approved || 0,
        icon: faCheck,
        color: "bg-gray-100 text-white",
      },
      ...(userRole === "admin"
        ? [
            {
              title: t("assigned_to_me"),
              value:
                claimsData.filter(
                  (claim) =>
                    claim.assigned_to &&
                    claim.assigned_to.id === currentUser?.id
                ).length || 0,
              icon: faUser,
              color: "bg-indigo-100 text-indigo-800",
            },
          ]
        : []),
    ];
  }, [claimsData, userRole, t, currentUser?.id]);

  const filteredData = claimsData.filter((claim) => {
    const clientMatch = claim.claimant
      ? `${claim.claimant.first_name} ${claim.claimant.last_name}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : false;

    const titleMatch = claim.title
      ? claim.title.toLowerCase().includes(searchQuery.toLowerCase())
      : false;

    const claimNumberMatch = claim.claim_number
      ? claim.claim_number.toLowerCase().includes(searchQuery.toLowerCase())
      : false;

    return clientMatch || titleMatch || claimNumberMatch;
  });

  const currentClaims = filteredData.slice(
    (currentPage - 1) * claimsPerPage,
    currentPage * claimsPerPage
  );

  const renderSummaryCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color} rounded-xl p-4 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300`}
        >
          <div className="flex items-center">
            <div className="p-2 rounded-lg bg-white bg-opacity-50 mr-3">
              <FontAwesomeIcon icon={card.icon} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">
                {card.title}
              </p>
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderClaimCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {currentClaims.map((claim) => {
        const clientName = claim.claimant
          ? `${claim.claimant.first_name || ""} ${
              claim.claimant.last_name || ""
            }`.trim()
          : t("no_client");

        return (
          <div
            key={claim.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300"
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-800">
                  {claim.title || "Untitled Claim"}
                </h3>
                <span className="text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded">
                  {claim.claim_number || "N/A"}
                </span>
              </div>

              {userRole === "admin" && (
                <p className="text-sm text-gray-600 mb-3">
                  <span className="font-medium text-blue-800">{t("client")}:</span>{" "}
                  {clientName}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    claim.status
                  )}`}
                >
                  {t(claim.status?.replace("_", " ") || "unknown")}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                    claim.priority
                  )}`}
                >
                  {t(claim.priority || "unknown")}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                  {t(claim.claim_type?.replace("_", " ") || "unknown")}
                </span>
              </div>

              <p className="text-xs text-gray-500 mb-4">
                {claim.created_at ? new Date(claim.created_at).toLocaleDateString() : "N/A"}
              </p>

              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  <button
                    onClick={async () => {
                      try {
                        setIsLoading(true);
                        const claimDetail = await ClaimService.getClaimDetail(
                          claim.id
                        );
                        setSelectedClaim(claimDetail);
                        setIsViewModalOpen(true);
                      } catch (error) {
                        console.error("Error fetching claim detail:", error);
                        setMessage(t("failed_load_details"));
                        setMessageType("error");
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50"
                    title={t("view_details")}
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </button>

                  {userRole === "client" && (
                    <button
                      onClick={() => handleEditClaim(claim)}
                      className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-lg hover:bg-blue-50"
                      title={t("edit")}
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </button>
                  )}

                  <button
                        onClick={() => handleSendMessage(claim)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Send message
                      </button>
                </div>

                {/* <div className="text-xs text-gray-500">
                  {claim.assigned_to
                    ? `${t("assigned_to")}: ${claim.assigned_to.first_name}`
                    : t("unassigned")}
                </div> */}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderPagination = () => {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    
    return (
      <div className="flex flex-col sm:flex-row justify-between items-center mt-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center space-x-2 mb-3 sm:mb-0">
          <span className="text-sm text-gray-600">{t("items_per_page")}:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="text-sm bg-white text-gray-700 border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500"
          >
            {[5, 10, 15, 20, 25].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className={`p-2 rounded-md ${
              currentPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-blue-50 text-blue-600 hover:bg-blue-100"
            }`}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-md text-sm ${
                    currentPage === pageNum
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <span className="flex items-center px-1">...</span>
            )}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <button
                onClick={() => setCurrentPage(totalPages)}
                className="w-8 h-8 rounded-md text-sm bg-white text-gray-700 hover:bg-gray-100"
              >
                {totalPages}
              </button>
            )}
          </div>
          
          <button
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className={`p-2 rounded-md ${
              currentPage === totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-blue-50 text-blue-600 hover:bg-blue-100"
            }`}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    );
  };



  const handleEditClaim = (claim) => {
    setCurrentClaim(claim);
    setIsModalOpen(true);
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const form = e.target;
      const selectedWarrantyOption =
        form.warranty_id.options[form.warranty_id.selectedIndex];

      // Get the uploaded warranty image file
      const warrantyImageFile = form.evidence_pictures.files[0];

      if (!warrantyImageFile) {
        throw new Error("Warranty image is required");
      }

      // Convert image to base64
      const warrantyCertificate = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(",")[1]);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(warrantyImageFile);
      });

      const formValues = {
        warranty_id: form.warranty_id.value,
        warranty_certificate: warrantyCertificate,
        claim_type: form.claim_type.value,
        title: form.title.value,
        description: form.description.value,
        issue_date: form.issue_date.value,
        priority: form.priority.value,
      };

      const response = await ClaimService.createClaim(formValues);
      setClaimsData((prev) => [...prev, response]);
      setMessage("Claim created successfully");
      setMessageType("success");
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error submitting claim:", err);
      setMessage(err.message || "An error occurred while processing claim");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="flex items-center">
          <FontAwesomeIcon
            icon={faSpinner}
            className="animate-spin text-4xl text-blue-600 mr-3"
          />
          <span className="text-xl text-gray-700">{t("loading_claims")}...</span>
        </div>
      </div>
    );
  }
  
  const renderCreateClaimButton = () => (
    <button
      onClick={() => {
        setCurrentClaim(null);
        setIsModalOpen(true);
      }}
      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
    >
      <FontAwesomeIcon icon={faPlus} className="mr-2" />
      {t("new_claim")}
    </button>
  );

  const renderClaimFormModal = () => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div className="bg-white rounded-xl w-full max-w-2xl p-6 shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {currentClaim ? t("edit_claim") : t("create_new_claim")}
        </h2>
        <button
          onClick={() => {
            setIsModalOpen(false);
            setCurrentClaim(null);
          }}
          className="text-gray-500 hover:text-gray-700 transition-colors"
        >
          <FontAwesomeIcon icon={faTimes} size="lg" />
        </button>
      </div>

      <form onSubmit={handleClaimSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Warranty Selection */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("warranty")} *
            </label>
            <select
              name="warranty_id"
              required
              defaultValue={currentClaim?.warranty_id || ""}
              className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t("select_warranty")}</option>
              {warrantiesData.map((warranty) => (
                <option key={warranty.id} value={warranty.id}>
                  {warranty.device} - {warranty.serial_number}
                </option>
              ))}
            </select>
          </div>

          {/* Claim Type */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("claim_type")} *
            </label>
            <select
              name="claim_type"
              required
              defaultValue={currentClaim?.claim_type || ""}
              className="w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t("select_claim_type")}</option>
              <option value="defect">{t("hardware_defect")}</option>
              {/* <option value="software_issue">{t("software_issue")}</option> */}
              <option value="damage">{t("accidental_damage")}</option>
              <option value="malfunction">{t("manufacturing_defect")}</option>
              <option value="other">{t("other")}</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("title")} *
            </label>
            <input
              type="text"
              name="title"
              required
              defaultValue={currentClaim?.title || ""}
              className="w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={t("enter_claim_title")}
            />
          </div>

          {/* Issue Date */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("issue_date")} *
            </label>
            <input
              type="date"
              name="issue_date"
              required
              defaultValue={currentClaim?.issue_date || ""}
              className="w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("priority")} *
            </label>
            <select
              name="priority"
              required
              defaultValue={currentClaim?.priority || "medium"}
              className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">{t("low")}</option>
              <option value="medium">{t("medium")}</option>
              <option value="high">{t("high")}</option>
              <option value="urgent">{t("urgent")}</option>
            </select>
          </div>

          {/* Evidence Pictures */}
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">
              {t("warranty_evidence")} *
            </label>
            <input
              type="file"
              name="evidence_pictures"
              accept="image/*"
              required={!currentClaim}
              className="w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {t("upload_warranty_certificate")}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-2">
            {t("description")} *
          </label>
          <textarea
            name="description"
            required
            rows="4"
            defaultValue={currentClaim?.description || ""}
            className="w-full text-gray-700 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={t("describe_the_issue")}
          />
        </div>

        <div className="flex justify-end space-x-4 pt-4">
          <button
            type="button"
            onClick={() => {
              setIsModalOpen(false);
              setCurrentClaim(null);
            }}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-70 flex items-center justify-center"
          >
            {isSubmitting ? (
              <>
                <FontAwesomeIcon
                  icon={faSpinner}
                  className="animate-spin mr-2"
                />
                {t("processing")}...
              </>
            ) : currentClaim ? (
              t("update")
            ) : (
              t("create")
            )}
          </button>
        </div>
      </form>
    </div>
  </div>
);



   const renderFilterModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl w-full max-w-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-800">
            {t("filter_claims")}
          </h2>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              {t("status")}
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t("all_statuses")}</option>
              <option value="pending">{t("pending")}</option>
              <option value="approved">{t("approved")}</option>
              <option value="under_review">{t("under_review")}</option>
              <option value="resolved">{t("resolved")}</option>
              <option value="rejected">{t("rejected")}</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              {t("priority")}
            </label>
            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters({ ...filters, priority: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">{t("all_priorities")}</option>
              <option value="low">{t("low")}</option>
              <option value="medium">{t("medium")}</option>
              <option value="high">{t("high")}</option>
              <option value="urgent">{t("urgent")}</option>
            </select>
          </div>

          {userRole === "admin" && (
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">
                {t("assigned_to")}
              </label>
              <select
                value={filters.assignedTo}
                onChange={(e) =>
                  setFilters({ ...filters, assignedTo: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{t("all_admins")}</option>
                {admins.map((admin) => (
                  <option key={admin.id} value={admin.id}>
                    {admin.first_name} {admin.last_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-4 flex space-x-3">
            <button
              onClick={() => {
                setFilters({
                  status: "",
                  priority: "",
                  claimType: "",
                  assignedTo: "",
                  sortBy: "",
                  sortOrder: "desc",
                });
              }}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              {t("reset")}
            </button>
            <button
              onClick={() => setIsFilterModalOpen(false)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {t("apply_filters")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderClaimDetailsModal = () =>
    selectedClaim && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              {t("claim_details")}
            </h2>
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-gray-600">
                  {t("claim_number")}
                </p>
                <p className="font-mono text-gray-800">
                  {selectedClaim.claim_number}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">{t("status")}</p>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    selectedClaim.status
                  )}`}
                >
                  {t(selectedClaim.status.replace("_", " "))}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-600">{t("priority")}</p>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                    selectedClaim.priority
                  )}`}
                >
                  {t(selectedClaim.priority)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-600">{t("claim_type")}</p>
                <p className="text-gray-800">
                  {t(selectedClaim.claim_type.replace("_", " "))}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">{t("created_at")}</p>
                <p className="text-gray-800">
                  {new Date(selectedClaim.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">
                  {t("last_updated")}
                </p>
                <p className="text-gray-800">
                  {new Date(selectedClaim.updated_at).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-semibold text-gray-600 mb-2">
                {t("claim_information")}
              </h3>
              <div className="space-y-2">
                <div>
                  <p className="font-semibold text-gray-600">{t("title")}</p>
                  <p className="text-gray-800">{selectedClaim.title}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">
                    {t("description")}
                  </p>
                  <div className="flex items-start">
                    <p className="text-gray-800">
                      {selectedClaim.description.length > 20
                        ? `${selectedClaim.description.substring(0, 20)}...`
                        : selectedClaim.description}
                    </p>
                    {selectedClaim.description.length > 20 && (
                      <button
                        onClick={() => setIsDescriptionModalOpen(true)}
                        className="ml-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        {t("read_more")}
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">
                    {t("issue_date")}
                  </p>
                  <p className="text-gray-800">
                    {new Date(selectedClaim.issue_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-semibold text-gray-600 mb-2">
                {t("client_information")}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-gray-600">
                    {t("client_name")}
                  </p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.first_name}{" "}
                    {selectedClaim.claimant.last_name}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">
                    {t("phone_number")}
                  </p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.phone_number}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">{t("email")}</p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.email}
                  </p>
                </div>
              </div>
            </div>

            {selectedClaim.warranty && (
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-600 mb-2">
                  {t("warranty_information")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-gray-600">{t("device")}</p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.device}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("serial_number")}
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.serial_number}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("purchase_date")}
                    </p>
                    <p className="text-gray-800">
                      {new Date(
                        selectedClaim.warranty.purchase_date
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("warranty_period")}
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.warranty_period}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {userRole === "admin" && (
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-600 mb-2">
                  {t("admin_information")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("assigned_to")}
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.assigned_to
                        ? `${selectedClaim.assigned_to.first_name} ${selectedClaim.assigned_to.last_name}`
                        : t("unassigned")}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("admin_notes")}
                    </p>
                    <p className="text-gray-800 whitespace-pre-line">
                      {selectedClaim.admin_notes || t("no_notes_available")}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("resolution_notes")}
                    </p>
                    <p className="text-gray-800 whitespace-pre-line">
                      {selectedClaim.resolution_notes ||
                        t("no_resolution_notes")}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      {t("approved_amount")}
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.approved_amount
                        ? `$${selectedClaim.approved_amount.toFixed(2)}`
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded max-w-md text-center">
          <FontAwesomeIcon icon={faExclamationTriangle} className="text-2xl mb-2" />
          <h3 className="font-bold">Error Loading Claims</h3>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-blue-800 mb-2">
              {t("claim_management")}
            </h1>
            <p className="text-blue-600">
              {t("view_and_manage_all_claims")}
            </p>
          </div>

          {renderSummaryCards()}

          {/* Main Content */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div className="relative w-full md:w-96">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder={t("search_claims_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex space-x-3 w-full md:w-auto">
                <button
                  onClick={() => setIsFilterModalOpen(true)}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <FontAwesomeIcon icon={faFilter} className="mr-2" />
                  {t("filters")}
                </button>
                {userRole === "client" && renderCreateClaimButton()}
              </div>
            </div>

            {/* Message Display */}
            {message && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  messageType === "success"
                    ? "bg-green-100 text-green-800 border border-green-200"
                    : "bg-red-100 text-red-800 border border-red-200"
                }`}
              >
                <div className="flex items-center">
                  <FontAwesomeIcon
                    icon={messageType === "success" ? faCheckCircle : faTimesCircle}
                    className="mr-2"
                  />
                  {message}
                </div>
              </div>
            )}

            {/* Claims Cards */}
            {filteredData.length > 0 ? (
              <>
                {renderClaimCards()}
                {renderPagination()}
              </>
            ) : (
              <div className="text-center py-12">
                <FontAwesomeIcon
                  icon={faShield}
                  className="text-5xl text-gray-300 mb-4"
                />
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  {t("no_claims_found")}
                </h3>
                <p className="text-gray-500">
                  {searchQuery
                    ? t("try_adjusting_search")
                    : t("no_claims_registered")}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Claim Form Modal */}
        {isModalOpen && renderClaimFormModal()}

        {/* View Claim Details Modal */}
        {isViewModalOpen && renderClaimDetailsModal()}

        {/* Filter Modal */}
        {isFilterModalOpen && renderFilterModal()}

        {/* Description Modal */}
        {isDescriptionModalOpen && selectedClaim && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-800">
                  {t("full_description")}
                </h2>
                <button
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="whitespace-pre-line text-gray-800">
                {selectedClaim.description}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {t("close")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default My_Claims;