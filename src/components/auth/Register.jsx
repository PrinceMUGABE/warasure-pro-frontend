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
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (/^(78|79|72|73)\d{7}$/.test(cleanPhone)) {
      return {
        isValid: true,
        formattedPhone: '0' + cleanPhone
      };
    }
    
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

  const validatePhone = (phone) => {
    const result = validateAndFormatPhone(phone);
    return result.isValid;
  };

  const validatePassword = (password) => {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
  };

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
    
    if (name === 'phone') {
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
      const phoneResult = validateAndFormatPhone(formData.phone);
      const submissionData = {
        ...formData,
        phone: phoneResult.formattedPhone,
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

  const steps = [
    { number: 1, label: t("personalInfo") },
    { number: 2, label: t("contactInfo") },
    { number: 3, label: t("securityInfo") }
  ];

  return (
    <section className="bg-blue-900 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden"> {/* Increased max-width */}
        {/* Header */}
        <div className="p-8 bg-blue-800 text-white"> {/* Increased padding */}
          <h1 className="text-3xl font-bold">{t("warrasureProRegistration")}</h1> {/* Larger text */}
          <p className="text-blue-100 text-lg">{t("createAccountPrompt")}</p> {/* Larger text */}
        </div>

        {/* Progress Steps */}
        <div className="px-8 py-6 bg-blue-50 border-b border-blue-200"> {/* Increased padding */}
          <div className="flex justify-between items-center">
            {steps.map((step) => (
              <div key={step.number} className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg 
                  ${currentPage >= step.number ? 'bg-blue-600 text-white' : 'bg-white border-2 border-blue-300 text-blue-400'}`}> {/* Larger circles */}
                  {step.number}
                </div>
                <span className={`text-sm mt-2 ${currentPage >= step.number ? 'text-blue-800 font-medium' : 'text-blue-400'}`}> {/* Larger text */}
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <form className="p-8" onSubmit={handleSubmit}> {/* Increased padding */}
          {errors.form && (
            <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-700 text-base"> {/* Larger error message */}
              {errors.form}
            </div>
          )}

          {message && (
            <div className="mb-6 p-4 rounded-lg bg-green-100 text-green-700 text-base"> {/* Larger success message */}
              {message}
            </div>
          )}

          {/* Page 1: Personal Information */}
          {currentPage === 1 && (
            <div className="space-y-6"> {/* Increased spacing */}
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2"> {/* Larger text */}
                  {t("firstName")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                  </div>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /* Larger input */
                    placeholder={t("enterFirstName")}
                  />
                </div>
                {errors.first_name && <p className="mt-2 text-red-500 text-sm">{errors.first_name}</p>} {/* Larger error text */}
              </div>

              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("middleName")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-6 w-6 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="middle_name"
                    value={formData.middle_name}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterMiddleName")}
                  />
                </div>
                {errors.middle_name && <p className="mt-2 text-red-500 text-sm">{errors.middle_name}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("lastName")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-6 w-6 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterLastName")}
                  />
                </div>
                {errors.last_name && <p className="mt-2 text-red-500 text-sm">{errors.last_name}</p>}
              </div>
            </div>
          )}

          {/* Page 2: Contact Information */}
          {currentPage === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("rwandaPhoneNumber")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-gray-600 text-lg">+250</span> {/* Larger text */}
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-4 pl-20 text-lg text-gray-700 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" /* Larger input */
                    placeholder="78XXXXXXX or 078XXXXXXX"
                    maxLength={10}
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    <Phone className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-2"> {/* Larger helper text */}
                  Enter 9 digits (78XXXXXXX) or 10 digits (078XXXXXXX). Accepts: 78, 79, 72, 73
                </p>
                {errors.phone && <p className="mt-2 text-red-500 text-sm">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("email")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterEmail")}
                  />
                </div>
                {errors.email && <p className="mt-2 text-red-500 text-sm">{errors.email}</p>}
              </div>
            </div>
          )}

          {/* Page 3: Security Information */}
          {currentPage === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("password")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 pr-12 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("enterPassword")}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-6 w-6 text-gray-500" />
                    ) : (
                      <Eye className="h-6 w-6 text-gray-500" />
                    )}
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {t("passwordRequirements")}
                </p>
                {errors.password && <p className="mt-2 text-red-500 text-sm">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-gray-700 text-lg font-medium mb-2">
                  {t("confirmPassword")} *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full p-4 pl-12 text-lg text-gray-700 pr-12 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={t("confirmPassword")}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-6 w-6 text-gray-500" />
                    ) : (
                      <Eye className="h-6 w-6 text-gray-500" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && <p className="mt-2 text-red-500 text-sm">{errors.confirmPassword}</p>}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-10 flex justify-between"> {/* Increased margin-top */}
            {currentPage > 1 ? (
              <button
                type="button"
                onClick={handlePrevPage}
                className="flex items-center px-6 py-3 border-2 border-gray-300 rounded-lg text-lg text-gray-700 bg-white hover:bg-gray-50" /* Larger button */
              >
                <ChevronLeft className="h-6 w-6 mr-2" /> {/* Larger icon */}
                {t("previous")}
              </button>
            ) : (
              <div></div>
            )}

            {currentPage < 3 ? (
              <button
                type="button"
                onClick={handleNextPage}
                className="flex items-center px-6 py-3 bg-blue-600 text-white text-lg rounded-lg hover:bg-blue-700" /* Larger button */
              >
                {t("next")}
                <ChevronRight className="h-6 w-6 ml-2" /> {/* Larger icon */}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-orange-600 text-white text-lg rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center justify-center" /* Larger button */
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
          <div className="mt-8 pt-6 border-t-2 border-gray-200 text-center"> {/* Increased padding and border */}
            <p className="text-base text-gray-600"> {/* Larger text */}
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