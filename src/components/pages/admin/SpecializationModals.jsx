/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faTimes, faSave, faPlus, faEdit, 
  faExclamationTriangle, faCheck
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

// Add Specialization Modal Component
export const AddSpecializationModal = ({ isOpen, onClose, onSuccess, token }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    active: true
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    // Reset form when modal opens
    if (isOpen) {
      setFormData({
        name: "",
        description: "",
        active: true
      });
      setErrors({});
      setApiError("");
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
    
    // Clear validation error when field is edited
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t("nameRequired");
    } else if (formData.name.trim().length < 3) {
      newErrors.name = t("nameMinLength", { length: 3 });
    }
    
    if (formData.description && formData.description.length > 500) {
      newErrors.description = t("descriptionMaxLength", { length: 500 });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setApiError("");
    
    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/specialization/create/",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.status === "success") {
        onSuccess(response.data.data);
        onClose();
      } else {
        setApiError(response.data.message || t("errorCreatingSpecialization"));
      }
    } catch (error) {
      console.error("Error creating specialization:", error);
      setApiError(
        error.response?.data?.message || 
        error.response?.data?.errors?.name || 
        t("errorCreatingSpecialization")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-lg w-full border border-gray-700 animate-fadeIn">
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-orange-500 flex items-center">
            <FontAwesomeIcon icon={faPlus} className="mr-3" />
            {t("addNewSpecialization")}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close"
          >
            <FontAwesomeIcon icon={faTimes} size="lg" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {apiError && (
            <div className="mb-4 p-3 bg-red-900 text-red-100 rounded-md flex items-center">
              <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
              {apiError}
            </div>
          )}
          
          <div className="mb-4">
            <label className="block text-gray-300 font-medium mb-2" htmlFor="name">
              {t("name")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-700 border rounded-md text-white ${
                errors.name ? "border-red-500" : "border-gray-600"
              } focus:outline-none focus:ring-2 focus:ring-orange-500`}
              placeholder={t("enterSpecializationName")}
            />
            {errors.name && (
              <p className="text-red-500 mt-1 text-sm">{errors.name}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-300 font-medium mb-2" htmlFor="description">
              {t("description")}
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className={`w-full px-4 py-2 bg-gray-700 border rounded-md text-white ${
                errors.description ? "border-red-500" : "border-gray-600"
              } focus:outline-none focus:ring-2 focus:ring-orange-500`}
              placeholder={t("enterSpecializationDescription")}
            ></textarea>
            {errors.description && (
              <p className="text-red-500 mt-1 text-sm">{errors.description}</p>
            )}
            <p className="text-gray-400 text-xs mt-1">
              {formData.description?.length || 0}/500 {t("characters")}
            </p>
          </div>
          
          <div className="mb-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="active"
                name="active"
                checked={formData.active}
                onChange={handleChange}
                className="w-4 h-4 text-orange-600 bg-gray-700 border-gray-600 rounded focus:ring-orange-500"
              />
              <label className="ml-2 text-gray-300" htmlFor="active">
                {t("active")}
              </label>
            </div>
            <p className="text-gray-400 text-xs mt-1">
              {t("activeSpecializationNote")}
            </p>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600 transition"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition flex items-center justify-center min-w-[100px]"
              disabled={loading}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <>
                  <FontAwesomeIcon icon={faSave} className="mr-2" />
                  {t("save")}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit Specialization Modal Component
export const EditSpecializationModal = ({ isOpen, onClose, onSuccess, specialization, token }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    active: true
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    // Initialize form data when specialization is provided
    if (isOpen && specialization) {
      setFormData({
        name: specialization.name || "",
        description: specialization.description || "",
        active: specialization.active !== undefined ? specialization.active : true
      });
      setErrors({});
      setApiError("");
    }
  }, [isOpen, specialization]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
    
    // Clear validation error when field is edited
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ""
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t("nameRequired");
    } else if (formData.name.trim().length < 3) {
      newErrors.name = t("nameMinLength", { length: 3 });
    }
    
    if (formData.description && formData.description.length > 500) {
      newErrors.description = t("descriptionMaxLength", { length: 500 });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    setApiError("");
    
    try {
      const response = await axios.put(
        `http://127.0.0.1:8000/specialization/update/${specialization.id}/`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.status === "success") {
        onSuccess(response.data.data);
        onClose();
      } else {
        setApiError(response.data.message || t("errorUpdatingSpecialization"));
      }
    } catch (error) {
      console.error("Error updating specialization:", error);
      setApiError(
        error.response?.data?.message || 
        error.response?.data?.errors?.name || 
        t("errorUpdatingSpecialization")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-lg w-full border border-gray-700 animate-fadeIn">
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-blue-500 flex items-center">
            <FontAwesomeIcon icon={faEdit} className="mr-3" />
            {t("editSpecialization")}
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
            aria-label="Close"
          >
            <FontAwesomeIcon icon={faTimes} size="lg" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {apiError && (
            <div className="mb-4 p-3 bg-red-900 text-red-100 rounded-md flex items-center">
              <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
              {apiError}
            </div>
          )}
          
          <div className="mb-4">
            <label className="block text-gray-300 font-medium mb-2" htmlFor="edit-name">
              {t("name")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="edit-name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-700 border rounded-md text-white ${
                errors.name ? "border-red-500" : "border-gray-600"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder={t("enterSpecializationName")}
            />
            {errors.name && (
              <p className="text-red-500 mt-1 text-sm">{errors.name}</p>
            )}
          </div>
          
          <div className="mb-4">
            <label className="block text-gray-300 font-medium mb-2" htmlFor="edit-description">
              {t("description")}
            </label>
            <textarea
              id="edit-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className={`w-full px-4 py-2 bg-gray-700 border rounded-md text-white ${
                errors.description ? "border-red-500" : "border-gray-600"
              } focus:outline-none focus:ring-2 focus:ring-blue-500`}
              placeholder={t("enterSpecializationDescription")}
            ></textarea>
            {errors.description && (
              <p className="text-red-500 mt-1 text-sm">{errors.description}</p>
            )}
            <p className="text-gray-400 text-xs mt-1">
              {formData.description?.length || 0}/500 {t("characters")}
            </p>
          </div>
          
          <div className="mb-6">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="edit-active"
                name="active"
                checked={formData.active}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
              />
              <label className="ml-2 text-gray-300" htmlFor="edit-active">
                {t("active")}
              </label>
            </div>
            <p className="text-gray-400 text-xs mt-1">
              {t("activeSpecializationNote")}
            </p>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600 transition"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition flex items-center justify-center min-w-[100px]"
              disabled={loading}
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                <>
                  <FontAwesomeIcon icon={faSave} className="mr-2" />
                  {t("update")}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Additional component for confirmation dialog
export const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText, cancelText, type = "danger" }) => {
  const { t } = useTranslation();
  
  if (!isOpen) return null;
  
  const getColorClasses = () => {
    switch (type) {
      case "danger":
        return "bg-red-600 hover:bg-red-700";
      case "warning":
        return "bg-yellow-600 hover:bg-yellow-700";
      case "success":
        return "bg-green-600 hover:bg-green-700";
      default:
        return "bg-red-600 hover:bg-red-700";
    }
  };
  
  const getIcon = () => {
    switch (type) {
      case "danger":
        return faExclamationTriangle;
      case "warning":
        return faExclamationTriangle;
      case "success":
        return faCheck;
      default:
        return faExclamationTriangle;
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-md w-full border border-gray-700 animate-fadeIn">
        <div className="p-6">
          <div className="flex items-center mb-4">
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              type === "danger" ? "bg-red-900 text-red-100" : 
              type === "warning" ? "bg-yellow-900 text-yellow-100" : 
              "bg-green-900 text-green-100"
            }`}>
              <FontAwesomeIcon icon={getIcon()} />
            </div>
            <h3 className="ml-3 text-lg font-medium text-white">{title || t("confirmation")}</h3>
          </div>
          
          <div className="mt-2">
            <p className="text-gray-300">
              {message || t("areYouSure")}
            </p>
          </div>
          
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600 transition"
            >
              {cancelText || t("cancel")}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-4 py-2 ${getColorClasses()} text-white rounded-md transition`}
            >
              {confirmText || t("confirm")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};