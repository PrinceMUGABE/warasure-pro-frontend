/* eslint-disable no-unused-vars */
// feedbackApp/FeedbackManagement.js
import React, { useState, useEffect } from "react";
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
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

// Add these constants at the top of your component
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

const FeedbackManagement = () => {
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

  const API_BASE_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    fetchFeedbacks();
    fetchWarranties();
    fetchClaims();
  }, [activeTab]);

  const fetchFeedbacks = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE_URL}/feedback/my-feedbacks/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("My feedbacks response status:", response.status);
      const data = await response.json();

      // Log the complete data structure
      console.log("My feedbacks data:", data);

      // Log specific arrays
      console.log("Warranty feedbacks:", data.warranty_feedbacks);
      console.log("Claim feedbacks:", data.claim_feedbacks);

      // Log counts
      console.log(
        "Number of warranty feedbacks:",
        data.warranty_feedbacks?.length || 0
      );
      console.log(
        "Number of claim feedbacks:",
        data.claim_feedbacks?.length || 0
      );

      setFeedbacks(
        activeTab === "warranty"
          ? data.warranty_feedbacks
          : data.claim_feedbacks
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

      console.log("My warranties response status:", response.status);
      const data = await response.json();

      // Log the complete data structure
      console.log("My warranties data:", data);

      // Log specific warranty array
      console.log("Warranties array:", data.warranties);

      // Log count and first item details
      console.log("Number of warranties:", data.warranties?.length || 0);
      if (data.warranties?.length > 0) {
        console.log("First warranty details:", data.warranties[0]);
      }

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

      console.log("My warranty claims response status:", response.status);
      const data = await response.json();

      // Log the complete data structure
      console.log("My warranty claims data:", data);

      // Log specific claims array
      console.log("Claims array:", data.claims);

      // Log count and first item details
      console.log("Number of claims:", data.claims?.length || 0);
      if (data.claims?.length > 0) {
        console.log("First claim details:", data.claims[0]);
      }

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

    // Validate selection
    if (
      (selectedFeedbackType === "warranty" && !selectedWarranty) ||
      (selectedFeedbackType === "claim" && !selectedClaim)
    ) {
      setMessage(t("please_select_item"));
      setMessageType("error");
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData(e.target);

      // Prepare base payload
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

      // Add the selected warranty or claim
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

      console.log("Submitting feedback payload:", payload);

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
        console.error("Backend validation errors:", errorData);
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
        return "bg-green-100 text-green-800";
      case "satisfied":
        return "bg-blue-100 text-blue-800";
      case "neutral":
        return "bg-yellow-100 text-yellow-800";
      case "dissatisfied":
        return "bg-orange-100 text-orange-800";
      case "very_dissatisfied":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const renderFeedbackCard = (feedback) => (
    <div
      key={feedback.feedback_id}
      className="bg-white rounded-lg shadow-md p-6 mb-4"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg text-blue-700 font-semibold">{feedback.title}</h3>
        <span
          className={`px-2 py-1 rounded-full text-xs ${getSatisfactionColor(
            feedback.overall_satisfaction
          )}`}
        >
          {t(feedback.overall_satisfaction.replace("_", " "))}
        </span>
      </div>

      <div className="flex items-center mb-2">
        {[...Array(5)].map((_, i) => (
          <FontAwesomeIcon
            key={i}
            icon={faStar}
            className={`${
              i < Math.round(feedback.average_rating)
                ? "text-yellow-400"
                : "text-gray-300"
            } mr-1`}
          />
        ))}
        <span className="ml-2 text-sm text-gray-600">
          {feedback.average_rating.toFixed(1)} {t("out_of_5")}
        </span>
      </div>

      <p className="text-gray-700 mb-4">{feedback.message}</p>

      <div className="flex justify-between items-center">
        <div>
          <span
            className={`px-2 py-1 rounded-full text-xs ${
              feedback.visibility === "public"
                ? "bg-blue-100 text-blue-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {t(feedback.visibility)}
          </span>
          <span className="ml-2 text-sm text-gray-500">
            {new Date(feedback.created_at).toLocaleDateString()}
          </span>
        </div>

        {/* <div>
          <button
            onClick={() => handleDeleteFeedback(feedback.feedback_id)}
            className="text-red-600 hover:text-red-800 p-2"
            title={t("delete")}
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div> */}
      </div>

      {feedback.admin_response && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="font-semibold text-gray-600 mb-2">
            {t("admin_response")}
          </h4>
          <div className="bg-gray-50 p-3 rounded">
            <p className="text-gray-700">{feedback.admin_response}</p>
            <p className="text-sm text-gray-500 mt-2">
              {new Date(feedback.responded_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderFeedbackForm = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">
            {t("provide_feedback_for")}{" "}
            {selectedFeedbackType === "warranty" ? t("warranty") : t("claim")}
          </h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <form onSubmit={handleSubmitFeedback}>
          <div className="space-y-4">
            <div className="mb-4">
              <label className="block font-medium mb-1 text-black">
                {t("feedback_type")}
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setSelectedFeedbackType("warranty")}
                  className={`px-4 py-2 rounded ${
                    selectedFeedbackType === "warranty"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200"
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
                      : "bg-gray-200"
                  }`}
                >
                  {t("claim_feedback")}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block font-medium mb-1 text-black">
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
                    className="w-full text-left text-gray-700 p-2 border rounded bg-white flex justify-between items-center"
                  >
                    {selectedWarranty ? (
                      <>
                        <span>
                          {selectedWarranty.device} (SN:{" "}
                          {selectedWarranty.serial_number})
                        </span>
                        <span className="text-sm text-gray-500">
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
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg max-h-60 overflow-auto">
                      {warranties.map((warranty) => (
                        <div
                          key={warranty.id}
                          className="p-2 text-gray-700 hover:bg-gray-100 cursor-pointer border-b"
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
                    className="w-full text-gray-700 text-left p-2 border rounded bg-white flex justify-between items-center"
                  >
                    {selectedClaim ? (
                      <>
                        <span>
                          {selectedClaim.title} (#{selectedClaim.claim_number})
                        </span>
                        <span className="text-sm text-gray-500">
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
                    <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg max-h-60 overflow-auto">
                      {claims.map((claim) => (
                        <div
                          key={claim.id}
                          className="p-2 text-gray-700 hover:bg-gray-100 cursor-pointer border-b"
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
              <label className="block text-black font-medium mb-1">
                {t("title")}
              </label>
              <input
                type="text"
                name="title"
                required
                className="w-full p-2 text-gray-700 border rounded"
                placeholder={t("feedback_title_placeholder")}
              />
            </div>

            <div>
              <label className="block text-black font-medium mb-1">
                {t("message")}
              </label>
              <textarea
                name="message"
                required
                rows="4"
                className="w-full text-gray-700 p-2 border rounded"
                placeholder={t("feedback_message_placeholder")}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-black font-medium mb-1">
                  {t("service_rating")}
                </label>
                <select
                  name="service_rating"
                  required
                  className="w-full text-gray-700 p-2 border rounded"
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
                    <label className="block text-black font-medium mb-1">
                      {t("product_rating")}
                    </label>
                    <select
                      name="product_rating"
                      required
                      className="w-full text-gray-700 p-2 border rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-black font-medium mb-1">
                      {t("documentation_rating")}
                    </label>
                    <select
                      name="documentation_rating"
                      required
                      className="w-full text-gray-700 p-2 border rounded"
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
                    <label className="block text-black font-medium mb-1">
                      {t("resolution_rating")}
                    </label>
                    <select
                      name="resolution_rating"
                      required
                      className="w-full text-gray-700 p-2 border rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-black font-medium mb-1">
                      {t("communication_rating")}
                    </label>
                    <select
                      name="communication_rating"
                      required
                      className="w-full text-gray-700 p-2 border rounded"
                    >
                      {[1, 2, 3, 4, 5].map((num) => (
                        <option key={num} value={num}>
                          {num} {t("stars")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-black font-medium mb-1">
                      {t("timeliness_rating")}
                    </label>
                    <select
                      name="timeliness_rating"
                      required
                      className="w-full text-gray-700 p-2 border rounded"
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
                <label className="block  text-black font-medium mb-1">
                  {t("overall_satisfaction")}
                </label>
                <select
                  name="overall_satisfaction"
                  required
                  className="w-full text-gray-700 p-2 border rounded"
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
                  className="mr-2 text-gray-700"
                />
                <label className="text-black" htmlFor="would_recommend">
                  {t("would_recommend")}
                </label>
              </div>

              <div>
                <label className="block text-black font-medium mb-1">
                  {t("visibility")}
                </label>
                <select
                  name="visibility"
                  required
                  className="w-full text-gray-700 p-2 border rounded"
                  defaultValue="private"
                >
                  <option value="public">{t("public")}</option>
                  <option value="private">{t("private")}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-black font-medium mb-1">
                {t("improvement_suggestions")}
              </label>
              <textarea
                name="improvement_suggestions"
                rows="3"
                className="w-full text-gray-700 p-2 border rounded"
                placeholder={t("suggestions_placeholder")}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-gray-700 rounded"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded"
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

  if (isLoading && feedbacks.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <FontAwesomeIcon icon={faSpinner} spin className="text-2xl mr-2" />
        <span>{t("loading")}...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold mb-6">{t("my_feedbacks")}</h1>

        {message && (
          <div
            className={`mb-6 p-4 rounded ${
              messageType === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {message}
          </div>
        )}

        <div className="flex border-b mb-6">
          <button
            className={`px-4 py-2 font-medium ${
              activeTab === "warranty"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500"
            }`}
            onClick={() => setActiveTab("warranty")}
          >
            <FontAwesomeIcon icon={faCertificate} className="mr-2" />
            {t("warranty_feedbacks")}
          </button>
          <button
            className={`px-4 py-2 font-medium ${
              activeTab === "claim"
                ? "border-b-2 border-blue-500 text-blue-600"
                : "text-gray-500"
            }`}
            onClick={() => setActiveTab("claim")}
          >
            <FontAwesomeIcon icon={faShield} className="mr-2" />
            {t("claim_feedbacks")}
          </button>
        </div>

        <div className="flex justify-end mb-4 space-x-4">
          <button
            onClick={() => handleOpenFeedbackModal("warranty")}
            className="bg-blue-600 text-white px-4 py-2 rounded flex items-center"
          >
            <FontAwesomeIcon icon={faCertificate} className="mr-2" />
            {t("new_warranty_feedback")}
          </button>
          <button
            onClick={() => handleOpenFeedbackModal("claim")}
            className="bg-green-600 text-white px-4 py-2 rounded flex items-center"
          >
            <FontAwesomeIcon icon={faShield} className="mr-2" />
            {t("new_claim_feedback")}
          </button>
        </div>

        {feedbacks.length === 0 ? (
          <div className="text-center py-8">
            <FontAwesomeIcon
              icon={faComment}
              className="text-4xl text-gray-400 mb-4"
            />
            <h3 className="text-lg font-medium text-gray-500">
              {t("no_feedbacks_found")}
            </h3>
            <p className="text-gray-400 mt-2">
              {t("no_feedbacks_description")}
            </p>
          </div>
        ) : (
          <div className="space-y-4">{feedbacks.map(renderFeedbackCard)}</div>
        )}
      </div>

      {isModalOpen && renderFeedbackForm()}
    </div>
  );
};

export default FeedbackManagement;
