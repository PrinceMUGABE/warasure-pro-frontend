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

  const validatePhone = (phone) => {
    const phoneRegex = /^(78|72|79|73)\d{7}$/;
    return phoneRegex.test(phone);
  };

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
    const value = e.target.value.replace(/\D/g, "");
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
      const formattedPhone = formatPhoneNumber(phone);
      
      const response = await axios.post(
        "http://127.0.0.1:8000/login/",
        { 
          phone_number: formattedPhone,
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
        } else if (user.role.trim().toLowerCase() === "client") {
          navigate("/customer")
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
      <div className="w-full max-w-4xl"> {/* Increased max-width */}
        {/* Header with logo */}
        <div className="text-center mb-10"> {/* Increased margin-bottom */}
          <div className="flex justify-center mb-6"> {/* Increased margin-bottom */}
            <ShieldCheck className="h-16 w-16 text-blue-500" /> {/* Larger icon */}
          </div>
          <h1 className="text-4xl font-bold text-white mb-3"> {/* Larger text */}
            {t("warrasureProLogin")}
          </h1>
          <p className="text-blue-200 text-lg"> {/* Larger text */}
            {t("warrantyClaimSystem")}
          </p>
        </div>

        {/* Login Card - Now larger on desktop */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden"> {/* Larger rounded corners */}
          <div className="p-8 bg-blue-800 text-white"> {/* Increased padding */}
            <h2 className="text-2xl font-semibold"> {/* Larger text */}
              {t("phoneAuthentication")}
            </h2>
            <p className="text-blue-100 text-base"> {/* Larger text */}
              {t("enterRegisteredPhone")}
            </p>
          </div>

          <form className="p-8" onSubmit={handleLogin}> {/* Increased padding */}
            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-100 text-red-700 text-base"> {/* Larger and more prominent */}
                {error}
              </div>
            )}

            {/* Phone Input */}
            <div className="mb-6"> {/* Increased margin-bottom */}
              <label className="block text-gray-700 text-lg font-medium mb-3"> {/* Larger text */}
                {t("rwandaPhoneNumber")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-gray-600 text-lg">+250</span> {/* Larger text */}
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder="78XXXXXXX"
                  className="w-full p-4 text-lg text-gray-700 pl-20 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" /* Larger padding and text */
                  maxLength={9}
                  required
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                  <Phone className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-2"> {/* Adjusted spacing */}
                {t("phoneFormatExample")} (System will add 0 prefix automatically)
              </p>
              {phone && validatePhone(phone) && (
                <p className="text-sm text-green-600 mt-2"> {/* Adjusted spacing */}
                  Will be formatted as: {formatPhoneNumber(phone)} (+250{formatPhoneNumber(phone)})
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="mb-8"> {/* Increased margin-bottom */}
              <label className="block text-gray-700 text-lg font-medium mb-3"> {/* Larger text */}
                {t("password")}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("enterPassword")}
                  className="w-full text-lg text-gray-700 p-4 pl-12 bg-gray-50 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500" /* Larger padding and text */
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-6 w-6 text-gray-500" /> {/* Larger icon */}
                </div>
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
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between mb-8"> {/* Increased margin-bottom */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" /* Larger checkbox */
                />
                <label htmlFor="remember-me" className="ml-3 block text-base text-gray-700"> {/* Larger text */}
                  {t("rememberDevice")}
                </label>
              </div>
              <div className="text-base"> {/* Larger text */}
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
              className="w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50" /* Larger padding and text */
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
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
          <div className="px-8 py-6 bg-gray-50 border-t border-gray-200 rounded-b-2xl"> {/* Increased padding */}
            <div className="flex justify-between text-base"> {/* Larger text */}
              <Link
                to="/"
                className="text-gray-600 hover:text-gray-900 flex items-center"
              >
                <ArrowLeft className="h-5 w-5 mr-2" /> {/* Adjusted spacing */}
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
        <div className="mt-8 p-5 bg-blue-800 bg-opacity-20 rounded-lg"> {/* Increased padding */}
          <p className="text-sm text-blue-100 text-center"> {/* Slightly larger text */}
            <ShieldCheck className="inline h-5 w-5 mr-2" /> {/* Larger icon */}
            {t("securityNotice")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default WarrantyLogin;