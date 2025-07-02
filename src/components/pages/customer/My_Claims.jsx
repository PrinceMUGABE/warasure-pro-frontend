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

const API_BASE_URL = "http://127.0.0.1:8000";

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
      console.log("Fetched claims data:", data); // Log full response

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
      // Optionally redirect to login or refresh token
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
  const [warrantiesData, setWarrantiesData] = useState();
  const [currentUser, setCurrentUser] = useState(null);
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);

  const calculateStatistics = (claims) => {
    const statusCounts = {
      pending: 0,
      under_review: 0,
      resolved: 0,
      rejected: 0,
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

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        if (token) {
          const payload = JSON.parse(atob(token.split(".")[1]));
          setUserRole(payload.role);
          setCurrentUser(payload); // Make sure to set current user if needed
        }

        let claimsRes;
        if (userRole === "admin") {
          claimsRes = await ClaimService.getAllClaims();
        } else {
          try {
            claimsRes = await ClaimService.getClientClaims();
            console.log("Client claims response:", claimsRes);
          } catch (error) {
            if (error.message.includes("Client access required")) {
              claimsRes = await ClaimService.getAllClaims();
            } else {
              throw error;
            }
          }
        }

        const adminsRes =
          userRole === "admin"
            ? await ClaimService.getAdmins()
            : { admins: [] };

        setClaimsData(claimsRes?.claims || []);
        setAdmins(adminsRes?.admins || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage(error.message || t("failed_load_data"));
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [userRole, t]);

  useEffect(() => {
    const myWarranties = async () => {
      try {
        setIsLoading(true);
        const [warrantiesRes] = await Promise.all([
          WarrantyService.getAllWarranties(),
        ]);
        console.log("My fetched warranties: ", warrantiesRes.warranties.data);

        setWarrantiesData(warrantiesRes.warranties || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage("Failed to load data");
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };

    myWarranties();
  }, []);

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
        warranty_certificate: warrantyCertificate, // Use the uploaded image
        claim_type: form.claim_type.value,
        title: form.title.value,
        description: form.description.value,
        issue_date: form.issue_date.value,
        priority: form.priority.value,
      };

      // Display submitted data on console (excluding warranty certificate)
      console.log("\n" + "=".repeat(50));
      console.log("📋 CLAIM SUBMISSION DATA");
      console.log("=".repeat(50));

      const displayData = {
        warranty_id: formValues.warranty_id,
        warranty_info: {
          selected_text: selectedWarrantyOption.text,
          selected_value: selectedWarrantyOption.value,
        },
        claim_type: formValues.claim_type,
        title: formValues.title,
        description: formValues.description,
        issue_date: formValues.issue_date,
        priority: formValues.priority,
        warranty_certificate_info: {
          file_name: warrantyImageFile.name,
          file_size: `${(warrantyImageFile.size / 1024).toFixed(2)} KB`,
          file_type: warrantyImageFile.type,
          base64_length: warrantyCertificate.length,
        },
        submission_timestamp: new Date().toISOString(),
      };

      console.log("Form Data:", displayData);
      console.log("=".repeat(50) + "\n");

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
  const handleEditClaim = (claim) => {
    setCurrentClaim(claim);
    setIsModalOpen(true);
  };

  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    claimType: "",
    assignedTo: "",
    sortBy: "",
    sortOrder: "desc",
  });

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
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const claimNumberMatch = claim.claim_number
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return clientMatch || titleMatch || claimNumberMatch;
  });

  const currentClaims = filteredData.slice(
    (currentPage - 1) * claimsPerPage,
    currentPage * claimsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "under_review":
        return "bg-purple-100 text-purple-800";
      case "approved":
        return "bg-blue-100 text-blue-800";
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

  const renderSummaryCards = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 mb-8">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color} rounded-xl p-5 shadow-sm border border-gray-200 hover:shadow-md transition-all duration-300 flex items-center`}
        >
          <div className="mr-4 p-3 rounded-full bg-white">
            <FontAwesomeIcon icon={card.icon} className="text-xl" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider">
              {card.title}
            </p>
            <p className="text-2xl font-bold">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );

  const renderClaimCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {currentClaims.map((claim) => {
        const clientName = claim.claimant
          ? `${claim.claimant.first_name || ""} ${
              claim.claimant.last_name || ""
            }`.trim()
          : t("no_client");

        return (
          <div
            key={claim.id}
            className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
          >
            <div className="p-5">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-800">
                  {claim.title}
                </h3>
                <span className="text-sm font-mono text-blue-600">
                  {claim.claim_number}
                </span>
              </div>

              {userRole === "admin" && (
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">{t("client")}:</span>{" "}
                  {clientName}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    claim.status
                  )}`}
                >
                  {t(claim.status.replace("_", " "))}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                    claim.priority
                  )}`}
                >
                  {t(claim.priority)}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                  {t(claim.claim_type.replace("_", " "))}
                </span>
              </div>

              <p className="text-sm text-gray-500 mb-4">
                {new Date(claim.created_at).toLocaleDateString()}
              </p>

              <div className="flex justify-between items-center">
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
                  className="text-blue-600 hover:text-blue-800 transition-colors p-2 rounded-full hover:bg-blue-50"
                  title={t("view_details")}
                >
                  <FontAwesomeIcon icon={faEye} />
                </button>

                {userRole === "client" && (
                  <button
                    onClick={() => handleEditClaim(claim)}
                    className="text-yellow-600 hover:text-yellow-800 transition-colors p-2 rounded-full hover:bg-yellow-50"
                    title={t("edit")}
                  >
                    <FontAwesomeIcon icon={faEdit} />
                  </button>
                )}

                <div className="text-sm text-gray-500">
                  {claim.assigned_to
                    ? `${t("assigned_to")}: ${claim.assigned_to.first_name}`
                    : t("unassigned")}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderPagination = () => (
    <div className="flex justify-between items-center mt-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="flex items-center space-x-2">
        <span className="text-gray-600">{t("items_per_page")}:</span>
        <select
          value={itemsPerPage}
          onChange={(e) => setItemsPerPage(Number(e.target.value))}
          className="bg-white text-gray-800 border border-gray-300 rounded px-2 py-1"
        >
          {[5, 10, 15, 20, 25].map((num) => (
            <option key={num} value={num}>
              {num}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center space-x-4">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
          className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <span className="text-gray-600">
          {t("page")} {currentPage} {t("of")}{" "}
          {Math.ceil(filteredData.length / claimsPerPage)}
        </span>
        <button
          onClick={() =>
            setCurrentPage((prev) =>
              Math.min(Math.ceil(filteredData.length / claimsPerPage), prev + 1)
            )
          }
          disabled={
            currentPage === Math.ceil(filteredData.length / claimsPerPage)
          }
          className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>
    </div>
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
            <div className="col-span-2">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("select_warranty")} *
              </label>
              <select
                name="warranty_id"
                required
                className="w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                defaultValue={currentClaim?.warranty_id || ""}
              >
                <option value="">{t("select_warranty")}</option>
                {warrantiesData?.map((warranty) => (
                  <option
                    key={warranty.id}
                    value={warranty.id}
                    data-certificate={warranty.certificate}
                  >
                    {warranty.device} - Purchased:{" "}
                    {new Date(warranty.purchase_date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("claim_type")} *
              </label>
              <select
                name="claim_type"
                required
                className="w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                defaultValue={currentClaim?.claim_type || ""}
              >
                <option value="">{t("select_claim_type")}</option>
                <option value="defect">{t("product_defect")}</option>
                <option value="damage">{t("accidental_damage")}</option>
                <option value="malfunction">{t("malfunction")}</option>
                <option value="other">{t("other")}</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("priority")} *
              </label>
              <select
                name="priority"
                required
                className="w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                defaultValue={currentClaim?.priority || "medium"}
              >
                <option value="medium">{t("medium")}</option>
                <option value="low">{t("low")}</option>
                <option value="high">{t("high")}</option>
                <option value="urgent">{t("urgent")}</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("title")} *
              </label>
              <input
                type="text"
                name="title"
                required
                className="w-full px-4 text-gray-700 py-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t("enter_claim_title")}
                defaultValue={currentClaim?.title || ""}
              />
            </div>

            <div className="col-span-2">
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("description")} *
              </label>
              <textarea
                name="description"
                required
                rows="5"
                className="w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t("describe_issue_detail")}
                defaultValue={currentClaim?.description || ""}
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("issue_date")} *
              </label>
              <input
                type="date"
                name="issue_date"
                required
                className="w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                defaultValue={
                  currentClaim?.issue_date
                    ? new Date(currentClaim.issue_date)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                {t("Warranty Certificate Image")} *
              </label>
              <input
                type="file"
                name="evidence_pictures"
                accept="image/*"
                required
                className="w-full px-4 text-gray-700 py-3 bg-gray-50 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-500 file:text-white hover:file:bg-blue-600"
              />
            </div>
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-white">
        <FontAwesomeIcon
          icon={faSpinner}
          className="animate-spin text-4xl text-blue-500"
        />
        <span className="ml-2 text-lg text-gray-700">
          {t("loading_claims")}...
        </span>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto p-4 bg-white min-h-screen">
        {renderSummaryCards()}

        <div className="bg-white rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-gray-800">
              {t("claim_management")}
            </h2>
            <div className="flex space-x-4">
              {userRole === "client" && renderCreateClaimButton()}
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder={t("search_claims_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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
                  icon={
                    messageType === "success" ? faCheckCircle : faTimesCircle
                  }
                  className="mr-2"
                />
                {message}
              </div>
            </div>
          )}

          {/* Claims Cards */}
          {renderClaimCards()}

          <div className="flex space-x-4">{renderCreateClaimButton()}</div>

          {/* Pagination */}
          {renderPagination()}
        </div>

        {/* Claim Form Modal */}
        {isModalOpen && renderClaimFormModal()}

        {/* View Claim Details Modal */}
        {isViewModalOpen && renderClaimDetailsModal()}

        {isDescriptionModalOpen && selectedClaim && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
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
