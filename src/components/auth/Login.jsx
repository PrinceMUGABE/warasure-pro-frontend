/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Phone, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck } from "lucide-react";
import axios from "axios";
import { useTranslation } from "react-i18next";

const WarrantyLogin = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Enhanced Rwanda phone number validation (078, 072, 079, 073)
  // Accepts 9 digits starting with 78, 72, 79, or 73
  const validatePhone = (phone) => {
    const phoneRegex = /^(78|72|79|73)\d{7}$/;
    return phoneRegex.test(phone);
  };

  // Function to format phone number to 10 digits (add 0 prefix)
  const formatPhoneNumber = (phone) => {
    if (phone.length === 9 && validatePhone(phone)) {
      return "0" + phone;
    }
    return phone;
  };

  const validatePassword = (password) => {
    return password.length >= 8;
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, ""); // Remove non-digit characters
    
    // Limit to 9 digits
    const limitedValue = value.slice(0, 9);
    setPhone(limitedValue);
    
    if (limitedValue && !validatePhone(limitedValue)) {
      setError(t("phoneValidationError"));
    } else {
      setError("");
    }
  };

  const checkClientRegistration = async (token) => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/client/my-profile/",
        { 
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          }
        }
      );
      
      if (response.data && response.data.message === "You don't have client profile") {
        return false;
      }
      return true;
    } catch (error) {
      console.error("Error checking client registration:", error);
      return false;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!validatePhone(phone)) {
      setError(t("phoneValidationError"));
      return;
    }

    if (!validatePassword(password)) {
      setError(t("passwordValidationError"));
      return;
    }

    setIsLoading(true);

    try {
      // Format phone number to 10 digits before sending
      const formattedPhone = formatPhoneNumber(phone);
      
      const response = await axios.post(
        "http://127.0.0.1:8000/login/",
        { 
          phone_number: formattedPhone, // Send formatted 10-digit phone number
          password 
        },
        { 
          headers: { "Content-Type": "application/json" } 
        }
      );

      if (response.data) {
        const user = {
          id: response.data.id,
          role: response.data.role,
          phone: response.data.phone_number,
          refresh_token: response.data.token.refresh,
          access_token: response.data.token.access,
        };

        localStorage.setItem("userData", JSON.stringify(user));
        localStorage.setItem("token", response.data.token.access);

        if (user.role.trim().toLowerCase() === "admin") {
          navigate("/admin");
        } else if (user.role.trim().toLowerCase() === "customer") {
          const isClient = await checkClientRegistration(response.data.token.access);
        }  else {
          setError(t("unauthorizedAccess"));
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.detail || t("loginError"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="bg-blue-900 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header with logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <ShieldCheck className="h-12 w-12 text-orange-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {t("warrasureProLogin")}
          </h1>
          <p className="text-blue-200">
            {t("warrantyClaimSystem")}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="p-6 bg-blue-800 text-white">
            <h2 className="text-xl font-semibold">
              {t("phoneAuthentication")}
            </h2>
            <p className="text-blue-100 text-sm">
              {t("enterRegisteredPhone")}
            </p>
          </div>

          <form className="p-6" onSubmit={handleLogin}>
            {error && (
              <div className="mb-4 p-3 rounded bg-red-100 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Phone Input */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                {t("rwandaPhoneNumber")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500">+250</span>
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder="78XXXXXXX"
                  className="w-full p-3 text-gray-700 pl-16 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={9}
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {t("phoneFormatExample")} (System will add 0 prefix automatically)
              </p>
              {phone && validatePhone(phone) && (
                <p className="text-xs text-green-600 mt-1">
                  Will be formatted as: {formatPhoneNumber(phone)} (+250{formatPhoneNumber(phone)})
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                {t("password")}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("enterPassword")}
                  className="w-full text-gray-700 p-3 pl-10 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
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
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  {t("rememberDevice")}
                </label>
              </div>
              <div className="text-sm">
                <Link
                  to="/password-reset"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t("authenticating")}
                </>
              ) : (
                t("signIn")
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
            <div className="flex justify-between text-sm">
              <Link
                to="/"
                className="text-gray-600 hover:text-gray-900 flex items-center"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                {t("backToHome")}
              </Link>
              <p className="text-gray-500">
                {t("noAccount")}{" "}
                <Link to="/signup" className="text-blue-600 hover:text-blue-500 font-medium">
                  {t("registerNow")}
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 p-4 bg-blue-800 bg-opacity-20 rounded-lg">
          <p className="text-xs text-blue-100 text-center">
            <ShieldCheck className="inline h-4 w-4 mr-1" />
            {t("securityNotice")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default WarrantyLogin;