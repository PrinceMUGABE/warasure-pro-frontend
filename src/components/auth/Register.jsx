/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Phone, Mail, Lock, Eye, EyeOff, User, ArrowLeft, ChevronRight, ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";

const WarrantyRegister = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Name validation (no numbers or special characters)
  const validateName = (name) => {
    return /^[a-zA-Z\s'-]+$/.test(name);
  };

  // Enhanced Rwanda phone validation and formatting
  const validateAndFormatPhone = (phone) => {
    // Remove any spaces or special characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if it's 9 digits starting with 78, 79, 72, or 73
    if (/^(78|79|72|73)\d{7}$/.test(cleanPhone)) {
      return {
        isValid: true,
        formattedPhone: '0' + cleanPhone // Add 0 prefix to make it 10 digits
      };
    }
    
    // Check if it's already 10 digits starting with 078, 079, 072, or 073
    if (/^0(78|79|72|73)\d{7}$/.test(cleanPhone)) {
      return {
        isValid: true,
        formattedPhone: cleanPhone
      };
    }
    
    return {
      isValid: false,
      formattedPhone: cleanPhone
    };
  };

  // Rwanda phone validation for display
  const validatePhone = (phone) => {
    const result = validateAndFormatPhone(phone);
    return result.isValid;
  };

  // Password validation
  const validatePassword = (password) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  };

  // Form validation per page
  const validateCurrentPage = () => {
    const newErrors = {};

    if (currentPage === 1) {
      if (!formData.first_name.trim()) {
        newErrors.first_name = t("firstNameRequired");
      } else if (!validateName(formData.first_name)) {
        newErrors.first_name = t("nameValidationError");
      }

      if (formData.middle_name && !validateName(formData.middle_name)) {
        newErrors.middle_name = t("nameValidationError");
      }

      if (!formData.last_name.trim()) {
        newErrors.last_name = t("lastNameRequired");
      } else if (!validateName(formData.last_name)) {
        newErrors.last_name = t("nameValidationError");
      }
    }

    if (currentPage === 2) {
      if (!validatePhone(formData.phone)) {
        newErrors.phone = t("phoneValidationError");
      }

      if (!formData.email.trim()) {
        newErrors.email = t("emailRequiredError");
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = t("invalidEmailError");
      }
    }

    if (currentPage === 3) {
      if (!validatePassword(formData.password)) {
        newErrors.password = t("passwordComplexityError");
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = t("passwordMismatchError");
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextPage = () => {
    if (validateCurrentPage()) {
      setCurrentPage(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone number
    if (name === 'phone') {
      // Only allow digits and limit to 10 characters
      const cleanValue = value.replace(/\D/g, '').slice(0, 10);
      setFormData({ ...formData, [name]: cleanValue });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateCurrentPage()) return;

    setLoading(true);
    try {
      // Format phone number before sending to backend
      const phoneResult = validateAndFormatPhone(formData.phone);
      const submissionData = {
        ...formData,
        phone: phoneResult.formattedPhone, // Send the properly formatted 10-digit number
        role: "client"
      };

      const response = await axios.post('http://127.0.0.1:8000/register/', submissionData);

      if (response.status === 201) {
        setMessage(t("registrationSuccess"));
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (error) {
      console.log("Error creating account: ", error.data);
      const backendErrors = error.response?.data || {};
      setErrors({
        ...errors,
        ...backendErrors,
        form: backendErrors.error || t("registrationFailed")
      });
    } finally {
      setLoading(false);
    }
  };

  // Progress steps
  const steps = [
    { number: 1, label: t("personalInfo") },
    { number: 2, label: t("contactInfo") },
    { number: 3, label: t("securityInfo") }
  ];

  return (
    <section className="bg-blue-900 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 bg-blue-800 text-white">
          <h1 className="text-2xl font-bold">{t("warrasureProRegistration")}</h1>
          <p className="text-blue-100 text-sm">{t("createAccountPrompt")}</p>
        </div>

        {/* Progress Steps */}
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-200">
          <div className="flex justify-between items-center">
            {steps.map((step) => (
              <div key={step.number} className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center 
                  ${currentPage >= step.number ? 'bg-blue-600 text-white' : 'bg-white border border-blue-300 text-blue-400'}`}>
                  {step.number}
                </div>
                <span className={`text-xs mt-1 ${currentPage >= step.number ? 'text-blue-800 font-medium' : 'text-blue-400'}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <form className="p-6" onSubmit={handleSubmit}>
          {errors.form && (
            <div className="mb-4 p-3 rounded bg-red-100 text-red-700 text-sm">
              {errors.form}
            </div>
          )}

          {message && (
            <div className="mb-4 p-3 rounded bg-green-100 text-green-700 text-sm">
              {message}
            </div>
          )}

          {/* Page 1: Personal Information */}
          {currentPage === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("firstName")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterFirstName")}
                  />
                </div>
                {errors.first_name && <p className="mt-1 text-red-500 text-xs">{errors.first_name}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("middleName")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="middle_name"
                    value={formData.middle_name}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterMiddleName")}
                  />
                </div>
                {errors.middle_name && <p className="mt-1 text-red-500 text-xs">{errors.middle_name}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("lastName")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterLastName")}
                  />
                </div>
                {errors.last_name && <p className="mt-1 text-red-500 text-xs">{errors.last_name}</p>}
              </div>
            </div>
          )}

          {/* Page 2: Contact Information */}
          {currentPage === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("rwandaPhoneNumber")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">+250</span>
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-3 pl-16 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="78XXXXXXX or 078XXXXXXX"
                    maxLength={10}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Enter 9 digits (78XXXXXXX) or 10 digits (078XXXXXXX). Accepts: 78, 79, 72, 73
                </p>
                {errors.phone && <p className="mt-1 text-red-500 text-xs">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("email")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterEmail")}
                  />
                </div>
                {errors.email && <p className="mt-1 text-red-500 text-xs">{errors.email}</p>}
              </div>
            </div>
          )}

          {/* Page 3: Security Information */}
          {currentPage === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("password")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 pr-10 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterPassword")}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t("passwordRequirements")}
                </p>
                {errors.password && <p className="mt-1 text-red-500 text-xs">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1">
                  {t("confirmPassword")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full p-3 pl-10 text-gray-700 pr-10 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("confirmPassword")}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-red-500 text-xs">{errors.confirmPassword}</p>}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex justify-between">
            {currentPage > 1 ? (
              <button
                type="button"
                onClick={handlePrevPage}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                <ChevronLeft className="h-5 w-5 mr-1" />
                {t("previous")}
              </button>
            ) : (
              <div></div> // Empty div for spacing
            )}

            {currentPage < 3 ? (
              <button
                type="button"
                onClick={handleNextPage}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {t("next")}
                <ChevronRight className="h-5 w-5 ml-1" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {t("processing")}
                  </>
                ) : (
                  t("completeRegistration")
                )}
              </button>
            )}
          </div>

          {/* Footer Links */}
          <div className="mt-6 pt-4 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600">
              {t("alreadyHaveAccount")}{" "}
              <Link to="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                {t("signInHere")}
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};

export default WarrantyRegister;