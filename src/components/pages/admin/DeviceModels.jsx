/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faUpload,
  faImage,
  faTrash,
  faExclamationTriangle,
  faSpinner,
  faSave,
  faPlus,
  faEdit,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

// Base Modal Component
const BaseModal = ({ isOpen, onClose, title, children, size = "max-w-2xl" }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className={`bg-gray-800 rounded-lg shadow-lg border border-gray-700 w-full ${size} mx-4 max-h-[90vh] overflow-y-auto`}>
        <div className="flex justify-between items-center border-b border-gray-700 p-4">
          <h3 className="text-xl font-semibold text-orange-400">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <FontAwesomeIcon icon={faTimes} size="lg" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Add Device Modal
export const AddDeviceModal = ({ isOpen, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    cost: "",
  });
  const [devicePicture, setDevicePicture] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!isOpen) {
      // Reset form when modal closes
      setFormData({ name: "", description: "", cost: "" });
      setDevicePicture(null);
      setPreviewUrl(null);
      setErrors({});
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDevicePicture(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setDevicePicture(null);
    setPreviewUrl(null);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t("nameRequired");
    }
    
    if (!formData.cost || parseFloat(formData.cost) < 0) {
      newErrors.cost = t("validCostRequired");
    }
    
    if (!devicePicture) {
      newErrors.devicePicture = t("imageRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("cost", parseFloat(formData.cost));
      if (devicePicture) {
        formDataToSend.append("device_picture", devicePicture);
      }

      const response = await axios.post(
        "http://127.0.0.1:8000/device/create/",
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      onSuccess(response.data);
      onClose();
    } catch (error) {
      console.error("Error creating device:", error);
      if (error.response?.data?.error) {
        setErrors({ submit: error.response.data.error });
      } else {
        setErrors({ submit: t("errorCreatingDevice") });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center">
          <FontAwesomeIcon icon={faPlus} className="mr-2" />
          {t("addNewDevice")}
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="p-6">
        {errors.submit && (
          <div className="mb-4 p-3 bg-red-900 text-red-100 rounded-lg">
            {errors.submit}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("deviceName")} *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg focus:outline-none focus:ring-2 text-white ${
                  errors.name 
                    ? "border-red-500 focus:ring-red-500" 
                    : "border-gray-600 focus:ring-blue-500"
                }`}
                placeholder={t("enterDeviceName")}
              />
              {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("cost")} *
              </label>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg focus:outline-none focus:ring-2 text-white ${
                  errors.cost 
                    ? "border-red-500 focus:ring-red-500" 
                    : "border-gray-600 focus:ring-blue-500"
                }`}
                placeholder="0.00"
              />
              {errors.cost && <p className="text-red-400 text-sm mt-1">{errors.cost}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("description")}
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                placeholder={t("enterDescription")}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t("deviceImage")} *
            </label>
            <div className="border-2 border-dashed border-gray-600 rounded-lg p-4">
              {previewUrl ? (
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <FontAwesomeIcon icon={faImage} className="text-4xl text-gray-500 mb-4" />
                  <p className="text-gray-400 mb-2">{t("clickToUploadImage")}</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="device-image-upload"
                  />
                  <label
                    htmlFor="device-image-upload"
                    className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
                  >
                    <FontAwesomeIcon icon={faUpload} className="mr-2" />
                    {t("uploadImage")}
                  </label>
                </div>
              )}
            </div>
            {errors.devicePicture && <p className="text-red-400 text-sm mt-1">{errors.devicePicture}</p>}
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                {t("creating")}
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSave} className="mr-2" />
                {t("createDevice")}
              </>
            )}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

// Edit Device Modal
export const EditDeviceModal = ({ isOpen, onClose, device, onSuccess }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    cost: "",
  });
  const [devicePicture, setDevicePicture] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (isOpen && device) {
      setFormData({
        name: device.name || "",
        description: device.description || "",
        cost: device.cost || "",
      });
      
      // Set existing image if available
      if (device.device_picture) {
        setPreviewUrl(`data:image/jpeg;base64,${device.device_picture}`);
      }
      
      setErrors({});
    } else if (!isOpen) {
      // Reset form when modal closes
      setFormData({ name: "", description: "", cost: "" });
      setDevicePicture(null);
      setPreviewUrl(null);
      setErrors({});
    }
  }, [isOpen, device]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setDevicePicture(file);
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setDevicePicture(null);
    setPreviewUrl(null);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = t("nameRequired");
    }
    
    if (!formData.cost || parseFloat(formData.cost) < 0) {
      newErrors.cost = t("validCostRequired");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("cost", parseFloat(formData.cost));
      
      if (devicePicture) {
        formDataToSend.append("device_picture", devicePicture);
      }

      const response = await axios.put(
        `http://127.0.0.1:8000/device/update/${device.id}/`,
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      onSuccess(response.data);
      onClose();
    } catch (error) {
      console.error("Error updating device:", error);
      if (error.response?.data?.error) {
        setErrors({ submit: error.response.data.error });
      } else {
        setErrors({ submit: t("errorUpdatingDevice") });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center">
          <FontAwesomeIcon icon={faEdit} className="mr-2" />
          {t("editDevice")}
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="p-6">
        {errors.submit && (
          <div className="mb-4 p-3 bg-red-900 text-red-100 rounded-lg">
            {errors.submit}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("deviceName")} *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg focus:outline-none focus:ring-2 text-white ${
                  errors.name 
                    ? "border-red-500 focus:ring-red-500" 
                    : "border-gray-600 focus:ring-blue-500"
                }`}
                placeholder={t("enterDeviceName")}
              />
              {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("cost")} *
              </label>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                className={`w-full px-3 py-2 bg-gray-700 border rounded-lg focus:outline-none focus:ring-2 text-white ${
                  errors.cost 
                    ? "border-red-500 focus:ring-red-500" 
                    : "border-gray-600 focus:ring-blue-500"
                }`}
                placeholder="0.00"
              />
              {errors.cost && <p className="text-red-400 text-sm mt-1">{errors.cost}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t("description")}
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                placeholder={t("enterDescription")}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              {t("deviceImage")}
            </label>
            <div className="border-2 border-dashed border-gray-600 rounded-lg p-4">
              {previewUrl ? (
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <FontAwesomeIcon icon={faImage} className="text-4xl text-gray-500 mb-4" />
                  <p className="text-gray-400 mb-2">{t("clickToUploadNewImage")}</p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="device-image-edit-upload"
                  />
                  <label
                    htmlFor="device-image-edit-upload"
                    className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
                  >
                    <FontAwesomeIcon icon={faUpload} className="mr-2" />
                    {t("uploadNewImage")}
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} className="animate-spin mr-2" />
                {t("updating")}
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSave} className="mr-2" />
                {t("updateDevice")}
              </>
            )}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

// Confirmation Modal
export const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmButtonClass = "bg-red-600 hover:bg-red-700"
}) => {
  const { t } = useTranslation();

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center text-red-400">
          <FontAwesomeIcon icon={faExclamationTriangle} className="mr-2" />
          {title}
        </div>
      }
      size="max-w-md"
    >
      <div className="p-6">
        <div className="text-center mb-6">
          <FontAwesomeIcon 
            icon={faExclamationTriangle} 
            className="text-6xl text-red-400 mb-4" 
          />
          <p className="text-gray-300 text-lg">{message}</p>
        </div>
        
        <div className="flex justify-center space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-6 py-2 text-white rounded-lg transition-colors ${confirmButtonClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

// Description Modal (already implemented in your main component, but here's a standalone version)
export const DescriptionModal = ({ isOpen, onClose, description, title }) => {
  const { t } = useTranslation();

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="max-w-2xl"
    >
      <div className="p-6">
        <div className="max-h-96 overflow-y-auto">
          <div className="bg-gray-700 rounded-lg p-4">
            <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
              {description || t("noDescription")}
            </p>
          </div>
        </div>
        
        <div className="flex justify-end mt-6 pt-4 border-t border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            {t("close")}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};