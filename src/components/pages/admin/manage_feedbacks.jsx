/* eslint-disable no-unused-vars */
// feedbackApp/FeedbackManagement.js
import React, { useState, useEffect, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faSearch,
  faPlus,
  faCheckCircle,
  faTimesCircle,
  faSpinner,
  faEye,
  faChevronLeft,
  faChevronRight,
  faShield,
  faCertificate,
  faComment,
  faStar,
  faTimes,
  faChevronUp,
  faChevronDown,
  faUser,
  faFile,
  faFileExcel,
  faFileCsv,
  faFilter,
  faClock,
  faUserShield,
  faBan,
  faCheck,
  faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";
import Logo from "../../../assets/pictures/logo.jpg";


import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const API_BASE_URL = "http://127.0.0.1:8000";

const FEEDBACK_TYPES = {
  WARRANTY: {
    choices: [
      { value: "purchase", label: "Purchase Experience" },
      { value: "documentation", label: "Documentation Quality" },
      { value: "customer_service", label: "Customer Service" },
      { value: "product_quality", label: "Product Quality" },
      { value: "warranty_terms", label: "Warranty Terms" },
      { value: "general", label: "General Feedback" },
    ],
    requiredRatings: ["product_rating", "documentation_rating"],
  },
  CLAIM: {
    choices: [
      { value: "service", label: "Service Quality" },
      { value: "resolution", label: "Resolution Satisfaction" },
      { value: "communication", label: "Communication" },
      { value: "timeliness", label: "Response Timeliness" },
      { value: "overall", label: "Overall Experience" },
    ],
    requiredRatings: [
      "resolution_rating",
      "communication_rating",
      "timeliness_rating",
    ],
  },
};

const Admin_Manage_Feedbacks = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("warranty");
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [feedbackType, setFeedbackType] = useState("warranty");
  const [warranties, setWarranties] = useState([]);
  const [claims, setClaims] = useState([]);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [selectedFeedbackType, setSelectedFeedbackType] = useState("warranty");
  const [feedbackSubType, setFeedbackSubType] = useState("purchase");
  const [showWarrantyDropdown, setShowWarrantyDropdown] = useState(false);
  const [showClaimDropdown, setShowClaimDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    feedbackType: "",
    visibility: "",
    satisfaction: "",
  });

  useEffect(() => {
    fetchFeedbacks();
    fetchWarranties();
    fetchClaims();
  }, [activeTab]);

  const fetchFeedbacks = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/feedback/admin/all-feedbacks/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch feedbacks");
      }

      const data = await response.json();
      console.log("Fetched feedbacks:", data);

      setFeedbacks(
        activeTab === "warranty"
          ? data.warranty_feedbacks || []
          : data.claim_feedbacks || []
      );
    } catch (error) {
      console.error("Error fetching feedbacks:", error);
      setMessage(t("failed_load_feedbacks"));
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWarranties = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/warranty/user/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      setWarranties(data.warranties || []);
    } catch (error) {
      console.error("Error fetching warranties:", error);
    }
  };

  const fetchClaims = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/claim/client/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      setClaims(data.claims || []);
    } catch (error) {
      console.error("Error fetching claims:", error);
    }
  };

  const handleOpenFeedbackModal = (type) => {
    setFeedbackType(type);
    setSelectedFeedbackType(type);
    setIsModalOpen(true);
    setCurrentFeedback(null);
    setSelectedWarranty(null);
    setSelectedClaim(null);
    setShowWarrantyDropdown(false);
    setShowClaimDropdown(false);
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData(e.target);

      const payload = {
        feedback_type: feedbackSubType,
        title: formData.get("title"),
        message: formData.get("message"),
        service_rating: formData.get("service_rating"),
        overall_satisfaction: formData.get("overall_satisfaction"),
        would_recommend: formData.get("would_recommend") === "on",
        improvement_suggestions: formData.get("improvement_suggestions"),
        visibility: formData.get("visibility"),
      };

      if (selectedFeedbackType === "warranty") {
        payload.warranty = selectedWarranty.id;
        payload.product_rating = formData.get("product_rating");
        payload.documentation_rating = formData.get("documentation_rating");
      } else {
        payload.claim = selectedClaim.id;
        payload.resolution_rating = formData.get("resolution_rating");
        payload.communication_rating = formData.get("communication_rating");
        payload.timeliness_rating = formData.get("timeliness_rating");
      }

      const response = await fetch(`${API_BASE_URL}/feedback/my-feedbacks/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || t("failed_submit_feedback"));
      }

      setMessage(t("feedback_submitted_success"));
      setMessageType("success");
      setIsModalOpen(false);
      fetchFeedbacks();
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setMessage(error.message || t("failed_submit_feedback"));
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm(t("confirm_delete_feedback"))) return;

    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/feedback/${feedbackId}/${activeTab}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete feedback");
      }

      setMessage(t("feedback_deleted_success"));
      setMessageType("success");
      fetchFeedbacks();
    } catch (error) {
      console.error("Error deleting feedback:", error);
      setMessage(t("failed_delete_feedback"));
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const getSatisfactionColor = (satisfaction) => {
    switch (satisfaction) {
      case "very_satisfied":
        return "bg-green-900 text-green-400";
      case "satisfied":
        return "bg-blue-900 text-blue-400";
      case "neutral":
        return "bg-yellow-900 text-yellow-400";
      case "dissatisfied":
        return "bg-orange-900 text-orange-400";
      case "very_dissatisfied":
        return "bg-red-900 text-red-400";
      default:
        return "bg-gray-900 text-gray-400";
    }
  };

  const getVisibilityColor = (visibility) => {
    return visibility === "public" 
      ? "bg-blue-900 text-blue-400" 
      : "bg-gray-900 text-gray-400";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-900 text-yellow-400";
      case "responded":
        return "bg-green-900 text-green-400";
      case "resolved":
        return "bg-purple-900 text-purple-400";
      default:
        return "bg-gray-900 text-gray-400";
    }
  };

  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter((feedback) => {
      // Search query filter
      const searchMatch =
        searchQuery === "" ||
        feedback.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        feedback.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (feedback.client &&
          `${feedback.client.first_name} ${feedback.client.last_name}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase()));

      // Status filter
      const statusMatch =
        filters.status === "" ||
        feedback.status === filters.status;

      // Feedback type filter
      const typeMatch =
        filters.feedbackType === "" ||
        feedback.feedback_type === filters.feedbackType;

      // Visibility filter
      const visibilityMatch =
        filters.visibility === "" ||
        feedback.visibility === filters.visibility;

      // Satisfaction filter
      const satisfactionMatch =
        filters.satisfaction === "" ||
        feedback.overall_satisfaction === filters.satisfaction;

      return (
        searchMatch &&
        statusMatch &&
        typeMatch &&
        visibilityMatch &&
        satisfactionMatch
      );
    });
  }, [feedbacks, searchQuery, filters]);

  const currentFeedbacks = filteredFeedbacks.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const renderFeedbackCard = (feedback) => (
    <div
      key={feedback.feedback_id}
      className="bg-blue-900 rounded-lg shadow-md p-6 mb-4 border border-blue-700 hover:border-blue-500 transition duration-200"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg text-blue-300 font-semibold">{feedback.title}</h3>
        <div className="flex space-x-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
              feedback.status
            )}`}
          >
            {t(feedback.status.replace("_", " "))}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${getSatisfactionColor(
              feedback.overall_satisfaction
            )}`}
          >
            {t(feedback.overall_satisfaction.replace("_", " "))}
          </span>
        </div>
      </div>

      <div className="flex items-center mb-2">
        {[...Array(5)].map((_, i) => (
          <FontAwesomeIcon
            key={i}
            icon={faStar}
            className={`${
              i < Math.round(feedback.average_rating)
                ? "text-yellow-400"
                : "text-gray-500"
            } mr-1`}
          />
        ))}
        <span className="ml-2 text-sm text-gray-400">
          {feedback.average_rating?.toFixed(1) || "0.0"} {t("out_of_5")}
        </span>
      </div>

      <p className="text-gray-300 mb-4">{feedback.message}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-400">Feedback Type</p>
          <p className="text-gray-300 capitalize">
            {feedback.feedback_type?.replace("_", " ")}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Visibility</p>
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${getVisibilityColor(
              feedback.visibility
            )}`}
          >
            {t(feedback.visibility)}
          </span>
        </div>
        <div>
          <p className="text-sm text-gray-400">Client</p>
          <p className="text-gray-300 flex items-center">
            <FontAwesomeIcon icon={faUser} className="mr-2" />
            {feedback.client
              ? `${feedback.client.first_name} ${feedback.client.last_name}`
              : "Unknown"}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-400">Submitted</p>
          <p className="text-gray-300">
            {new Date(feedback.created_at).toLocaleString()}
          </p>
        </div>
      </div>

      {feedback.admin_response && (
        <div className="mt-4 pt-4 border-t border-blue-700">
          <h4 className="font-semibold text-blue-300 mb-2">
            {t("admin_response")}
          </h4>
          <div className="bg-blue-800 p-3 rounded border border-blue-700">
            <p className="text-gray-300">{feedback.admin_response}</p>
            <p className="text-sm text-gray-400 mt-2">
              Responded: {new Date(feedback.responded_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      )}

      {/* <div className="flex justify-end mt-4 space-x-2">
        <button
          onClick={() => handleDeleteFeedback(feedback.feedback_id)}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          title={t("delete")}
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
      </div> */}
    </div>
  );

  const renderFeedbackForm = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-blue-900 rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto border border-blue-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-300">
            {t("provide_feedback_for")}{" "}
            {selectedFeedbackType === "warranty" ? t("warranty") : t("claim")}
          </h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-400 hover:text-gray-200"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <form onSubmit={handleSubmitFeedback}>
          <div className="space-y-4">
            <div className="mb-4">
              <label className="block font-medium mb-1 text-blue-300">
                {t("feedback_type")}
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackType("warranty")}
                  className={`px-4 py-2 rounded ${
                    selectedFeedbackType === "warranty"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300"
                  }`}
                >
                  {t("warranty_feedback")}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackType("claim")}
                  className={`px-4 py-2 rounded ${
                    selectedFeedbackType === "claim"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-700 text-gray-300"
                  }`}
                >
                  {t("claim_feedback")}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block font-medium mb-1 text-blue-300">
                {selectedFeedbackType === "warranty"
                  ? t("select_warranty")
                  : t("select_claim")}
              </label>

              {selectedFeedbackType === "warranty" ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setShowWarrantyDropdown(!showWarrantyDropdown)
                    }
                    className="w-full text-left text-gray-300 p-2 border border-blue-700 rounded bg-blue-800 flex justify-between items-center"
                  >
                    {selectedWarranty ? (
                      <>
                        <span>
                          {selectedWarranty.device} (SN:{" "}
                          {selectedWarranty.serial_number})
                        </span>
                        <span className="text-sm text-gray-400">
                          Expires:{" "}
                          {new Date(
                            selectedWarranty.expiry_date
                          ).toLocaleDateString()}
                        </span>
                      </>
                    ) : (
                      t("select_warranty_placeholder")
                    )}
                    <FontAwesomeIcon
                      icon={showWarrantyDropdown ? faChevronUp : faChevronDown}
                    />
                  </button>

                  {showWarrantyDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-blue-900 border border-blue-700 rounded shadow-lg max-h-60 overflow-auto">
                      {warranties.map((warranty) => (
                        <div
                          key={warranty.id}
                          className="p-2 text-gray-300 hover:bg-blue-800 cursor-pointer border-b border-blue-700"
                          onClick={() => {
                            setSelectedWarranty(warranty);
                            setShowWarrantyDropdown(false);
                          }}
                        >
                          <div className="font-medium">{warranty.device}</div>
                          <div className="text-sm">
                            SN: {warranty.serial_number} | Purchased:{" "}
                            {new Date(
                              warranty.purchase_date
                            ).toLocaleDateString()}{" "}
                            | Expires:{" "}
                            {new Date(
                              warranty.expiry_date
                            ).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowClaimDropdown(!showClaimDropdown)}
                    className="w-full text-gray-300 text-left p-2 border border-blue-700 rounded bg-blue-800 flex justify-between items-center"
                  >
                    {selectedClaim ? (
                      <>
                        <span>
                          {selectedClaim.title} (#{selectedClaim.claim_number})
                        </span>
                        <span className="text-sm text-gray-400">
                          Status: {selectedClaim.status}
                        </span>
                      </>
                    ) : (
                      t("select_claim_placeholder")
                    )}
                    <FontAwesomeIcon
                      icon={showClaimDropdown ? faChevronUp : faChevronDown}
                    />
                  </button>

                  {showClaimDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-blue-900 border border-blue-700 rounded shadow-lg max-h-60 overflow-auto">
                      {claims.map((claim) => (
                        <div
                          key={claim.id}
                          className="p-2 text-gray-300 hover:bg-blue-800 cursor-pointer border-b border-blue-700"
                          onClick={() => {
                            setSelectedClaim(claim);
                            setShowClaimDropdown(false);
                          }}
                        >
                          <div className="font-medium">{claim.title}</div>
                          <div className="text-sm">
                            #{claim.claim_number} | Status: {claim.status} |
                            Created:{" "}
                            {new Date(claim.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-blue-300 font-medium mb-1">
                {t("title")}
              </label>
              <input
                type="text"
                name="title"
                required
                className="w-full p-2 text-gray-300 bg-blue-800 border border-blue-700 rounded"
                placeholder={t("feedback_title_placeholder")}
              />
            </div>

            <div>
              <label className="block text-blue-300 font-medium mb-1">
                {t("message")}
              </label>
              <textarea
                name="message"
                required
                rows="4"
                className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                placeholder={t("feedback_message_placeholder")}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-blue-300 font-medium mb-1">
                  {t("service_rating")}
                </label>
                <select
                  name="service_rating"
                  required
                  className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num} {t("stars")}
                    </option>
                  ))}
                </select>
              </div>

              {feedbackType === "warranty" ? (
                <>
                  <div>
                    <label className="block text-blue-300 font-medium mb-1">
                      {t("product_rating")}
                    </label>
                    <select
                      name="product_rating"
                      required
                      className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-blue-300 font-medium mb-1">
                      {t("documentation_rating")}
                    </label>
                    <select
                      name="documentation_rating"
                      required
                      className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-blue-300 font-medium mb-1">
                      {t("resolution_rating")}
                    </label>
                    <select
                      name="resolution_rating"
                      required
                      className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-blue-300 font-medium mb-1">
                      {t("communication_rating")}
                    </label>
                    <select
                      name="communication_rating"
                      required
                      className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-blue-300 font-medium mb-1">
                      {t("timeliness_rating")}
                    </label>
                    <select
                      name="timeliness_rating"
                      required
                      className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-blue-300 font-medium mb-1">
                  {t("overall_satisfaction")}
                </label>
                <select
                  name="overall_satisfaction"
                  required
                  className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                >
                  <option value="very_satisfied">{t("very_satisfied")}</option>
                  <option value="satisfied">{t("satisfied")}</option>
                  <option value="neutral">{t("neutral")}</option>
                  <option value="dissatisfied">{t("dissatisfied")}</option>
                  <option value="very_dissatisfied">
                    {t("very_dissatisfied")}
                  </option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="would_recommend"
                  id="would_recommend"
                  className="mr-2 text-blue-500"
                />
                <label className="text-blue-300" htmlFor="would_recommend">
                  {t("would_recommend")}
                </label>
              </div>

              <div>
                <label className="block text-blue-300 font-medium mb-1">
                  {t("visibility")}
                </label>
                <select
                  name="visibility"
                  required
                  className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                  defaultValue="private"
                >
                  <option value="public">{t("public")}</option>
                  <option value="private">{t("private")}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-blue-300 font-medium mb-1">
                {t("improvement_suggestions")}
              </label>
              <textarea
                name="improvement_suggestions"
                rows="3"
                className="w-full text-gray-300 p-2 bg-blue-800 border border-blue-700 rounded"
                placeholder={t("suggestions_placeholder")}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                  {t("submitting")}...
                </>
              ) : (
                t("submit_feedback")
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );



  const renderFilterModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-blue-900 rounded-lg w-full max-w-md p-6 border border-blue-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-blue-300">Filter Feedbacks</h2>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="text-gray-400 hover:text-gray-200"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-blue-300 text-sm font-medium mb-1">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full px-3 py-2 bg-blue-800 border border-blue-700 rounded text-blue-300"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="responded">Responded</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-blue-300 text-sm font-medium mb-1">
              Feedback Type
            </label>
            <select
              value={filters.feedbackType}
              onChange={(e) =>
                setFilters({ ...filters, feedbackType: e.target.value })
              }
              className="w-full px-3 py-2 bg-blue-800 border border-blue-700 rounded text-blue-300"
            >
              <option value="">All Types</option>
              {FEEDBACK_TYPES[activeTab.toUpperCase()]?.choices.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-blue-300 text-sm font-medium mb-1">
              Visibility
            </label>
            <select
              value={filters.visibility}
              onChange={(e) =>
                setFilters({ ...filters, visibility: e.target.value })
              }
              className="w-full px-3 py-2 bg-blue-800 border border-blue-700 rounded text-blue-300"
            >
              <option value="">All Visibility</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div>
            <label className="block text-blue-300 text-sm font-medium mb-1">
              Satisfaction Level
            </label>
            <select
              value={filters.satisfaction}
              onChange={(e) =>
                setFilters({ ...filters, satisfaction: e.target.value })
              }
              className="w-full px-3 py-2 bg-blue-800 border border-blue-700 rounded text-blue-300"
            >
              <option value="">All Levels</option>
              <option value="very_satisfied">Very Satisfied</option>
              <option value="satisfied">Satisfied</option>
              <option value="neutral">Neutral</option>
              <option value="dissatisfied">Dissatisfied</option>
              <option value="very_dissatisfied">Very Dissatisfied</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => {
                setFilters({
                  status: "",
                  feedbackType: "",
                  visibility: "",
                  satisfaction: "",
                });
              }}
              className="flex-1 px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
            >
              Clear Filters
            </button>
            <button
              onClick={() => setIsFilterModalOpen(false)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );


  const generateAnalytics = (feedbacks, activeTab) => {
  const analytics = {
    total: feedbacks.length,
    byStatus: {},
    bySatisfaction: {},
    byVisibility: {},
    byType: {},
    averageRating: 0,
    responseRate: 0,
  };

  let totalRating = 0;
  let ratedCount = 0;
  let respondedCount = 0;

  feedbacks.forEach(feedback => {
    // Status analytics
    analytics.byStatus[feedback.status] = (analytics.byStatus[feedback.status] || 0) + 1;
    
    // Satisfaction analytics
    analytics.bySatisfaction[feedback.overall_satisfaction] = 
      (analytics.bySatisfaction[feedback.overall_satisfaction] || 0) + 1;
    
    // Visibility analytics
    analytics.byVisibility[feedback.visibility] = 
      (analytics.byVisibility[feedback.visibility] || 0) + 1;
    
    // Type analytics
    analytics.byType[feedback.feedback_type] = 
      (analytics.byType[feedback.feedback_type] || 0) + 1;
    
    // Rating analytics
    if (feedback.average_rating) {
      totalRating += feedback.average_rating;
      ratedCount++;
    }
    
    // Response rate
    if (feedback.admin_response) {
      respondedCount++;
    }
  });

  analytics.averageRating = ratedCount > 0 ? (totalRating / ratedCount).toFixed(2) : 0;
  analytics.responseRate = feedbacks.length > 0 ? 
    ((respondedCount / feedbacks.length) * 100).toFixed(1) : 0;

  return analytics;
};



const formatFeedbackData = (feedbacks) => {
  return feedbacks.map(feedback => ({
    'Feedback ID': feedback.feedback_id,
    'Title': feedback.title,
    'Client Name': feedback.client ? 
      `${feedback.client.first_name} ${feedback.client.last_name}` : 'Unknown',
    'Type': feedback.feedback_type?.replace('_', ' ') || 'N/A',
    'Status': feedback.status,
    'Satisfaction': feedback.overall_satisfaction?.replace('_', ' ') || 'N/A',
    'Average Rating': feedback.average_rating?.toFixed(1) || '0.0',
    'Visibility': feedback.visibility,
    'Would Recommend': feedback.would_recommend ? 'Yes' : 'No',
    'Created Date': new Date(feedback.created_at).toLocaleDateString(),
    'Message': feedback.message,
    'Admin Response': feedback.admin_response || 'No response yet',
    'Response Date': feedback.responded_at ? 
      new Date(feedback.responded_at).toLocaleDateString() : 'N/A'
  }));
};


const downloadPDF = async () => {
  try {
    const doc = new jsPDF();
    const analytics = generateAnalytics(filteredFeedbacks, activeTab);
    
    // Add logo
    const logoData = Logo; // Your imported logo
    doc.addImage(logoData, 'JPEG', 15, 15, 30, 20);
    
    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('Feedback Management Report', 50, 25);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 50, 32);
    doc.text(`Report Type: ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feedbacks`, 50, 38);
    
    // Analytics Summary
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Executive Summary', 15, 55);
    
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    
    const summaryData = [
      ['Total Feedbacks', analytics.total.toString()],
      ['Average Rating', `${analytics.averageRating}/5.0`],
      ['Response Rate', `${analytics.responseRate}%`],
      ['Most Common Status', Object.keys(analytics.byStatus).reduce((a, b) => 
        analytics.byStatus[a] > analytics.byStatus[b] ? a : b, 'N/A')],
      ['Most Common Satisfaction', Object.keys(analytics.bySatisfaction).reduce((a, b) => 
        analytics.bySatisfaction[a] > analytics.bySatisfaction[b] ? a : b, 'N/A')]
    ];
    
    doc.autoTable({
      head: [['Metric', 'Value']],
      body: summaryData,
      startY: 62,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 15, right: 15 }
    });
    
    // Status Distribution
    const statusData = Object.entries(analytics.byStatus).map(([status, count]) => [
      status.charAt(0).toUpperCase() + status.slice(1),
      count.toString(),
      `${((count / analytics.total) * 100).toFixed(1)}%`
    ]);
    
    doc.text('Status Distribution', 15, doc.lastAutoTable.finalY + 15);
    doc.autoTable({
      head: [['Status', 'Count', 'Percentage']],
      body: statusData,
      startY: doc.lastAutoTable.finalY + 22,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 15, right: 15 }
    });
    
    // Detailed Feedback Data
    doc.addPage();
    doc.text('Detailed Feedback Records', 15, 25);
    
    const formattedData = formatFeedbackData(filteredFeedbacks);
    const tableData = formattedData.map(feedback => [
      feedback['Feedback ID'],
      feedback['Title'].substring(0, 30) + (feedback['Title'].length > 30 ? '...' : ''),
      feedback['Client Name'],
      feedback['Type'],
      feedback['Status'],
      feedback['Average Rating'],
      feedback['Created Date']
    ]);
    
    doc.autoTable({
      head: [['ID', 'Title', 'Client', 'Type', 'Status', 'Rating', 'Date']],
      body: tableData,
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
      margin: { left: 15, right: 15 },
      styles: { fontSize: 8 }
    });
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Page ${i} of ${pageCount} | Feedback Management System | Confidential`,
        15,
        doc.internal.pageSize.height - 10
      );
    }
    
    doc.save(`feedback-report-${activeTab}-${new Date().toISOString().split('T')[0]}.pdf`);
    setDownloadMenuVisible(false);
    setMessage('PDF report downloaded successfully!');
    setMessageType('success');
  } catch (error) {
    console.error('Error generating PDF:', error);
    setMessage('Failed to download PDF report');
    setMessageType('error');
  }
};

const downloadExcel = () => {
  try {
    const analytics = generateAnalytics(filteredFeedbacks, activeTab);
    const formattedData = formatFeedbackData(filteredFeedbacks);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    
    // Summary sheet
    const summaryData = [
      ['Feedback Management Report'],
      [`Generated on: ${new Date().toLocaleDateString()}`],
      [`Report Type: ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feedbacks`],
      [],
      ['EXECUTIVE SUMMARY'],
      ['Total Feedbacks', analytics.total],
      ['Average Rating', `${analytics.averageRating}/5.0`],
      ['Response Rate', `${analytics.responseRate}%`],
      [],
      ['STATUS DISTRIBUTION'],
      ...Object.entries(analytics.byStatus).map(([status, count]) => [
        status.charAt(0).toUpperCase() + status.slice(1),
        count,
        `${((count / analytics.total) * 100).toFixed(1)}%`
      ]),
      [],
      ['SATISFACTION DISTRIBUTION'],
      ...Object.entries(analytics.bySatisfaction).map(([satisfaction, count]) => [
        satisfaction.replace('_', ' ').charAt(0).toUpperCase() + satisfaction.replace('_', ' ').slice(1),
        count,
        `${((count / analytics.total) * 100).toFixed(1)}%`
      ])
    ];
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Detailed data sheet
    const detailSheet = XLSX.utils.json_to_sheet(formattedData);
    XLSX.utils.book_append_sheet(workbook, detailSheet, 'Detailed Data');
    
    // Save file
    XLSX.writeFile(workbook, `feedback-report-${activeTab}-${new Date().toISOString().split('T')[0]}.xlsx`);
    setDownloadMenuVisible(false);
    setMessage('Excel report downloaded successfully!');
    setMessageType('success');
  } catch (error) {
    console.error('Error generating Excel:', error);
    setMessage('Failed to download Excel report');
    setMessageType('error');
  }
};

const downloadCSV = () => {
  try {
    const analytics = generateAnalytics(filteredFeedbacks, activeTab);
    const formattedData = formatFeedbackData(filteredFeedbacks);
    
    // Create CSV content with analytics
    let csvContent = `Feedback Management Report - ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Feedbacks\n`;
    csvContent += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    
    csvContent += `EXECUTIVE SUMMARY\n`;
    csvContent += `Total Feedbacks,${analytics.total}\n`;
    csvContent += `Average Rating,${analytics.averageRating}/5.0\n`;
    csvContent += `Response Rate,${analytics.responseRate}%\n\n`;
    
    csvContent += `STATUS DISTRIBUTION\n`;
    csvContent += `Status,Count,Percentage\n`;
    Object.entries(analytics.byStatus).forEach(([status, count]) => {
      csvContent += `${status.charAt(0).toUpperCase() + status.slice(1)},${count},${((count / analytics.total) * 100).toFixed(1)}%\n`;
    });
    
    csvContent += `\nDETAILED FEEDBACK DATA\n`;
    
    // Add headers
    const headers = Object.keys(formattedData[0] || {});
    csvContent += headers.join(',') + '\n';
    
    // Add data rows
    formattedData.forEach(row => {
      const values = headers.map(header => {
        const value = row[header] || '';
        // Escape commas and quotes in CSV
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvContent += values.join(',') + '\n';
    });
    
    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `feedback-report-${activeTab}-${new Date().toISOString().split('T')[0]}.csv`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setDownloadMenuVisible(false);
    setMessage('CSV report downloaded successfully!');
    setMessageType('success');
  } catch (error) {
    console.error('Error generating CSV:', error);
    setMessage('Failed to download CSV report');
    setMessageType('error');
  }
};


const renderDownloadDropdown = () => (
  <div className="relative">
    <button
      onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
      className="bg-blue-700 text-white px-4 py-2 rounded flex items-center hover:bg-blue-600"
    >
      <FontAwesomeIcon icon={faDownload} className="mr-2" />
      Export ({filteredFeedbacks.length} records)
    </button>
    {downloadMenuVisible && (
      <div className="absolute right-0 mt-2 w-48 bg-blue-900 border border-blue-700 rounded-lg shadow-lg z-50">
        <button
          onClick={downloadPDF}
          disabled={isLoading}
          className="w-full text-left px-4 py-2 hover:bg-blue-800 text-white flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FontAwesomeIcon icon={faFile} className="mr-2" /> 
          {isLoading ? 'Generating...' : 'PDF Report'}
        </button>
        <button
          onClick={downloadExcel}
          disabled={isLoading}
          className="w-full text-left px-4 py-2 hover:bg-blue-800 text-white flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FontAwesomeIcon icon={faFileExcel} className="mr-2" /> 
          {isLoading ? 'Generating...' : 'Excel Report'}
        </button>
        <button
          onClick={downloadCSV}
          disabled={isLoading}
          className="w-full text-left px-4 py-2 hover:bg-blue-800 text-white flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FontAwesomeIcon icon={faFileCsv} className="mr-2" /> 
          {isLoading ? 'Generating...' : 'CSV Report'}
        </button>
      </div>
    )}
  </div>
);

  if (isLoading && feedbacks.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <FontAwesomeIcon icon={faSpinner} spin className="text-2xl mr-2 text-blue-500" />
        <span className="text-blue-300">{t("loading")}...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 bg-blue-900 min-h-screen">
      <div className="bg-blue-950 rounded-xl shadow-lg p-6 mb-6 border border-blue-700">
        <h1 className="text-2xl font-bold mb-6 text-blue-300">{t("feedback_management")}</h1>

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              messageType === "success"
                ? "bg-green-900 text-green-300 border border-green-700"
                : "bg-red-900 text-red-300 border border-red-700"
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

        <div className="flex border-b border-blue-700 mb-6">
          <button
            className={`px-4 py-2 font-medium flex items-center ${
              activeTab === "warranty"
                ? "border-b-2 border-blue-500 text-blue-300"
                : "text-gray-400"
            }`}
            onClick={() => setActiveTab("warranty")}
          >
            <FontAwesomeIcon icon={faCertificate} className="mr-2" />
            {t("warranty_feedbacks")}
          </button>
          <button
            className={`px-4 py-2 font-medium flex items-center ${
              activeTab === "claim"
                                ? "border-b-2 border-blue-500 text-blue-300"
                : "text-gray-400"
            }`}
            onClick={() => setActiveTab("claim")}
          >
            <FontAwesomeIcon icon={faShield} className="mr-2" />
            {t("claim_feedbacks")}
          </button>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder={t("search_feedbacks")}
              className="pl-10 w-full p-2 bg-blue-800 border border-blue-700 rounded text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex space-x-3 w-full md:w-auto">
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="bg-blue-700 text-white px-4 py-2 rounded flex items-center hover:bg-blue-600"
            >
              <FontAwesomeIcon icon={faFilter} className="mr-2" />
              Filter
            </button>
            {renderDownloadDropdown()}
          </div>
        </div>

        <div className="mb-4 flex justify-between items-center">
          <div className="text-blue-300">
            {t("showing")} {Math.min(currentFeedbacks.length, itemsPerPage)} {t("of")}{" "}
            {filteredFeedbacks.length} {t("feedbacks")}
          </div>
          <div className="flex items-center">
            <label htmlFor="itemsPerPage" className="mr-2 text-blue-300">
              {t("items_per_page")}:
            </label>
            <select
              id="itemsPerPage"
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-blue-800 border border-blue-700 rounded text-gray-300 p-1"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>

        {currentFeedbacks.length === 0 ? (
          <div className="bg-blue-900 rounded-lg p-8 text-center border border-blue-700">
            <FontAwesomeIcon
              icon={activeTab === "warranty" ? faCertificate : faShield}
              className="text-4xl text-gray-500 mb-4"
            />
            <h3 className="text-xl font-medium text-gray-400 mb-2">
              {t("no_feedbacks_found")}
            </h3>
            <p className="text-gray-500">
              {t("no_feedbacks_message")}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {currentFeedbacks.map((feedback) => renderFeedbackCard(feedback))}
          </div>
        )}

        {filteredFeedbacks.length > itemsPerPage && (
          <div className="flex justify-between items-center mt-6">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded flex items-center ${
                currentPage === 1
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                  : "bg-blue-700 text-white hover:bg-blue-600"
              }`}
            >
              <FontAwesomeIcon icon={faChevronLeft} className="mr-2" />
              {t("previous")}
            </button>

            <div className="flex space-x-1">
              {Array.from(
                { length: Math.ceil(filteredFeedbacks.length / itemsPerPage) },
                (_, i) => i + 1
              )
                .slice(
                  Math.max(0, currentPage - 3),
                  Math.min(
                    Math.ceil(filteredFeedbacks.length / itemsPerPage),
                    currentPage + 2
                  )
                )
                .map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "bg-blue-800 text-gray-300 hover:bg-blue-700"
                    }`}
                  >
                    {page}
                  </button>
                ))}
            </div>

            <button
              onClick={() =>
                setCurrentPage((prev) =>
                  Math.min(
                    prev + 1,
                    Math.ceil(filteredFeedbacks.length / itemsPerPage)
                  )
                )
              }
              disabled={
                currentPage === Math.ceil(filteredFeedbacks.length / itemsPerPage)
              }
              className={`px-4 py-2 rounded flex items-center ${
                currentPage === Math.ceil(filteredFeedbacks.length / itemsPerPage)
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                  : "bg-blue-700 text-white hover:bg-blue-600"
              }`}
            >
              {t("next")}
              <FontAwesomeIcon icon={faChevronRight} className="ml-2" />
            </button>
          </div>
        )}
      </div>

      {isModalOpen && renderFeedbackForm()}
      {isFilterModalOpen && renderFilterModal()}
    </div>
  );
};

export default Admin_Manage_Feedbacks;