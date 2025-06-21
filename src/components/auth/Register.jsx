/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Phone, Mail, Lock, Eye, EyeOff, Home, ArrowLeft } from "lucide-react";
import loginImage from '../../assets/pictures/legal2.jpeg';
import { useTranslation } from "react-i18next";

const Register = () => {
  const navigate = useNavigate();
  const webcamRef = useRef(null);
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const validateFields = () => {
    const newErrors = {};

    if (!/^(078|079|072|073)\d{7}$/.test(formData.phone)) {
      newErrors.phone = t("phoneValidationError");
    }

    if (formData.email === '') {
      newErrors.email = t("emailRequiredError");
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)) {
      newErrors.password = t("passwordComplexityError");
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t("passwordMismatchError");
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateFields();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const dataToSubmit = {
      phone: formData.phone,
      password: formData.password,
      email: formData.email,
      confirmPassword: formData.confirmPassword,
      role: "customer",
    };

    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/register/', dataToSubmit);

      if (response.status === 201) {
        setMessage(t("registrationSuccess"));
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (error) {
      if (error.response?.data) {
        const backendErrors = error.response.data;
        const errorMessages = {};

        if (backendErrors.phone) {
          errorMessages.phone = backendErrors.phone;
        }
        if (backendErrors.password) {
          errorMessages.password = backendErrors.password;
        }
        if (backendErrors.email) {
          errorMessages.email = backendErrors.email;
        }

        setErrors((prev) => ({
          ...prev,
          ...errorMessages,
          form: backendErrors.error || t("generalError"),
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          form: t("unexpectedError"),
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: '' }));

    if (name === 'confirmPassword') {
      if (value !== formData.password) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: t("passwordMismatchError"),
        }));
      }
    }
  };

  return (
    <section className="bg-gray-800 min-h-screen flex items-center justify-center px-4 py-8 lg:py-16">
      {/* Background overlay with image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${loginImage})` }}
      ></div>

      <div className="container mx-auto w-full max-w-md sm:max-w-lg lg:max-w-2xl xl:max-w-3xl z-10">
        <div className="text-center mb-6 lg:mb-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-2">
            {t("createAccount")}
          </h2>
          {/* <p className="text-gray-300 text-base lg:text-lg max-w-2xl mx-auto">
            {t("signupPrompt")}
          </p> */}
        </div>

        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <div className="p-6 lg:p-8 bg-orange-600 text-white">
            <h3 className="text-xl lg:text-2xl font-semibold">{t("accountRegistration")}</h3>
            <p className="text-gray-100 mt-1 text-sm lg:text-base">{t("fillDetails")}</p>
          </div>

          <form className="p-6 lg:p-8" onSubmit={handleSubmit}>
            {errors.form && (
              <div className="mb-5 p-3 lg:p-4 rounded bg-orange-900 text-orange-100 text-sm lg:text-base">
                {errors.form}
              </div>
            )}
            
            {message && (
              <div className="mb-5 p-3 lg:p-4 rounded bg-green-900 text-green-100 text-sm lg:text-base">
                {message}
              </div>
            )}

            {/* Form fields in a responsive grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              <div className="lg:col-span-1">
                <label className="block text-gray-300 mb-2 font-medium text-sm lg:text-base">{t("phone")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder={t("phonePlaceholder")}
                    className="w-full p-3 lg:p-4 pl-10 lg:pl-12 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 text-sm lg:text-base"
                    required
                  />
                </div>
                {errors.phone && <p className="mt-1 text-orange-400 text-sm">{errors.phone}</p>}
              </div>

              <div className="lg:col-span-1">
                <label className="block text-gray-300 mb-2 font-medium text-sm lg:text-base">{t("email")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("emailPlaceholder")}
                    className="w-full p-3 lg:p-4 pl-10 lg:pl-12 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 text-sm lg:text-base"
                    required
                  />
                </div>
                {errors.email && <p className="mt-1 text-orange-400 text-sm">{errors.email}</p>}
              </div>

              <div className="lg:col-span-1">
                <label className="block text-gray-300 mb-2 font-medium text-sm lg:text-base">{t("password")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={t("passwordPlaceholder")}
                    className="w-full p-3 lg:p-4 pl-10 lg:pl-12 pr-10 lg:pr-12 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 text-sm lg:text-base"
                    required
                  />
                  <div
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
                {errors.password && <p className="mt-1 text-orange-400 text-sm">{errors.password}</p>}
              </div>

              <div className="lg:col-span-1">
                <label className="block text-gray-300 mb-2 font-medium text-sm lg:text-base">{t("confirmPassword")}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder={t("confirmPasswordPlaceholder")}
                    className="w-full p-3 lg:p-4 pl-10 lg:pl-12 pr-10 lg:pr-12 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 text-sm lg:text-base"
                    required
                  />
                  <div
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
                {errors.confirmPassword && <p className="mt-1 text-orange-400 text-sm">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full p-3 lg:p-4 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center gap-2 mt-6 lg:mt-8 text-sm lg:text-base font-medium"
            >
              {loading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                t("signUp")
              )}
            </button>

            <div className="mt-5 lg:mt-6 text-center">
              <p className="text-gray-400 text-sm lg:text-base">
                {t("alreadyHaveAccount")}{" "}
                <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium">
                  {t("signIn")}
                </Link>
              </p>
            </div>

            <div className="mt-5 lg:mt-6 text-center">
              <Link
                to="/"
                className="text-gray-400 hover:text-white flex items-center justify-center gap-1 text-sm lg:text-base"
              >
                <ArrowLeft className="h-4 w-4" />
                {t("backToHome")}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Register;