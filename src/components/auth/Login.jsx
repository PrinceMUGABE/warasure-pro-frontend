/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Phone, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import axios from "axios";
import { useTranslation } from "react-i18next";

// Placeholder image for demonstration
const loginImage = "/api/placeholder/800/600";

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [identifier, setIdentifier] = useState("");  // Use identifier for both phone and email
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPhoneLogin, setIsPhoneLogin] = useState(true);  // State to toggle between phone or email login

  const validatePhone = (phone) => {
    const phoneRegex = /^(078|072|079|073)\d{7}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValidLength = password.length >= 8;

    return (
      hasUpperCase &&
      hasLowerCase &&
      hasDigit &&
      hasSpecialChar &&
      isValidLength
    );
  };

  const handleIdentifierChange = (e) => {
    const newIdentifier = e.target.value;
    setIdentifier(newIdentifier);

    if (isPhoneLogin && newIdentifier && !validatePhone(newIdentifier)) {
      setError(t("phoneValidationError"));
    } else if (!isPhoneLogin && newIdentifier && !validateEmail(newIdentifier)) {
      setError(t("emailValidationError"));
    } else {
      setError("");
    }
  };

  // Check if the user is registered as a client
  const checkClientRegistration = async (token) => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/client/my-profile/",
        { headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }}
      );
      
      // If the response contains a message about not having a client profile
      if (response.data && response.data.message === "You don't have client profile") {
        return false;
      }
      console.log("Client registration data:", response.data);
      // If we get client data (response is an array of clients), then the user is registered
      return true;
    } catch (error) {
      console.error("Error checking client registration:", error);
      return false;
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // Validate based on the login method (phone or email)
    if (isPhoneLogin && !validatePhone(identifier)) {
      setError(t("phoneValidationError"));
      return;
    }

    if (!isPhoneLogin && !validateEmail(identifier)) {
      setError(t("emailValidationError"));
      return;
    }

    if (!validatePassword(password)) {
      setError(t("passwordValidationError"));
      return;
    }

    setIsLoading(true);

    axios
      .post(
        "http://127.0.0.1:8000/login/",
        { identifier, password }, // send identifier (phone/email) and password
        { headers: { "Content-Type": "application/json" } }
      )
      .then(async (res) => {
        if (res.data) {
          const user = {
            id: res.data.id,
            role: res.data.role,
            email: res.data.email,
            created_at: res.data.created_at,
            phone: res.data.phone_number,
            refresh_token: res.data.token.refresh,
            access_token: res.data.token.access,
          };

          localStorage.setItem("userData", JSON.stringify(user));
          localStorage.setItem("token", res.data.token.access);

          if (user.role.trim().toLowerCase() === "admin") {
            navigate("/admin");
            setIsLoading(false);
          } else if (user.role.trim().toLowerCase() === "customer") {
            // For customers, check if they're registered as clients before navigating
            const isClient = await checkClientRegistration(res.data.token.access);
            setIsLoading(false);
            
            if (isClient) {
              
              navigate("/customer");
            } else {
              navigate("/registration");
            }
          } else if (user.role.trim().toLowerCase() === 'lawyer'){
            navigate("/lawyer/cases");
            setIsLoading(false);
          } else {
            console.log(t("unknownRoleError"));
            setIsLoading(false);
          }
        } else {
          console.log(t("noDataError"));
          setIsLoading(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        console.error(
          t("loginError"),
          error.response || error.message || error
        );
        setError(t("invalidCredentials"));
      });
  };

  return (
    <section className="bg-gray-800 min-h-screen flex items-center justify-center px-4 py-16">
      {/* Background overlay with image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${loginImage})` }}
      ></div>

      <div className="container mx-auto w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl 2xl:max-w-2xl z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-2">
            {t("welcomeBack")}
          </h2>
          {/* <p className="text-gray-300 max-w-md mx-auto">
            {t("signInPrompt")}
          </p> */}
        </div>

        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <div className="p-6 lg:p-8 xl:p-10 bg-orange-600 text-white">
            <h3 className="text-xl lg:text-2xl xl:text-3xl font-semibold">{t("accountLogin")}</h3>
            <p className="text-gray-100 mt-1 lg:text-lg xl:text-xl">{t("enterCredentials")}</p>
          </div>

          <form className="p-6 lg:p-8 xl:p-10" onSubmit={handleLogin}>
            {error && (
              <div className="mb-5 p-3 lg:p-4 xl:p-5 rounded bg-orange-900 text-orange-100 lg:text-lg xl:text-xl">
                {error}
              </div>
            )}

            {/* Toggle between Phone and Email */}
            <div className="mb-4 lg:mb-6 xl:mb-8 flex justify-between items-center">
              <label className="block text-gray-300 mb-2 font-medium lg:text-lg xl:text-xl">{t("loginWith")}</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  className={`px-4 py-2 lg:px-6 lg:py-3 xl:px-8 xl:py-4 rounded-md lg:text-lg xl:text-xl ${isPhoneLogin ? "bg-orange-600" : "bg-gray-700"}`}
                  onClick={() => setIsPhoneLogin(true)}
                >
                  {t("phone")}
                </button>
                <button
                  type="button"
                  className={`px-4 py-2 lg:px-6 lg:py-3 xl:px-8 xl:py-4 rounded-md lg:text-lg xl:text-xl ${!isPhoneLogin ? "bg-orange-600" : "bg-gray-700"}`}
                  onClick={() => setIsPhoneLogin(false)}
                >
                  {t("email")}
                </button>
              </div>
            </div>

            <div className="mb-4 lg:mb-6 xl:mb-8">
              {/* Dynamic label based on login method */}
              <label className="block text-gray-300 mb-2 font-medium lg:text-lg xl:text-xl">
                {isPhoneLogin ? t("phone") : t("email")}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 xl:pl-5 flex items-center pointer-events-none">
                  {isPhoneLogin ? 
                    <Phone className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" /> : 
                    <Mail className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  }
                </div>
                <input
                  type="text"
                  id="identifier"
                  name="identifier"
                  value={identifier}
                  onChange={handleIdentifierChange}
                  placeholder={isPhoneLogin ? t("phonePlaceholder") : t("emailPlaceholder")}
                  className="w-full p-3 lg:p-4 xl:p-5 pl-10 lg:pl-14 xl:pl-16 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 lg:text-lg xl:text-xl"
                  required
                />
              </div>
            </div>

            <div className="mb-3 lg:mb-4 xl:mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-300 font-medium lg:text-lg xl:text-xl">{t("password")}</label>
                <Link
                  to="/passwordreset"
                  className="text-sm lg:text-base xl:text-lg text-orange-400 hover:text-orange-300"
                >
                  {t("forgotPassword")}
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 xl:pl-5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  className="w-full p-3 lg:p-4 xl:p-5 pl-10 lg:pl-14 xl:pl-16 pr-10 lg:pr-14 xl:pr-16 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 lg:text-lg xl:text-xl"
                  required
                />
                <div
                  className="absolute inset-y-0 right-0 pr-3 lg:pr-4 xl:pr-5 flex items-center cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full p-3 lg:p-4 xl:p-5 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center gap-2 mt-6 lg:mt-8 xl:mt-10 lg:text-lg xl:text-xl"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                t("signIn")
              )}
            </button>

            <div className="mt-5 lg:mt-6 xl:mt-8 text-center">
              <p className="text-gray-400 lg:text-lg xl:text-xl">
                {t("noAccount")}{" "}
                <Link to="/signup" className="text-orange-400 hover:text-orange-300">
                  {t("signUpNow")}
                </Link>
              </p>
            </div>

            <div className="mt-5 lg:mt-6 xl:mt-8 text-center">
              <Link
                to="/"
                className="text-gray-400 hover:text-white flex items-center justify-center gap-1 lg:text-lg xl:text-xl"
              >
                <ArrowLeft className="h-4 w-4 lg:h-5 lg:w-5 xl:h-6 xl:w-6" />
                {t("backToHome")}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Login;