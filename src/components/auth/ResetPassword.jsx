/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, CheckCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';
import loginImage from "../../assets/pictures/legal2.jpeg";
import { useTranslation } from "react-i18next";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    new_password: '',
    confirm_password: ''
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { t } = useTranslation();

  const getCsrfToken = () => {
    let csrfToken = null;
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      if (cookie.trim().startsWith('csrftoken=')) {
        csrfToken = cookie.trim().split('=')[1];
        break;
      }
    }
    return csrfToken;
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const minLength = 5;
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);

    return password.length >= minLength && hasSpecialChar && hasUppercase && hasLowercase && hasNumber;
  };

  const passwordsMatch = () => {
    return formData.new_password === formData.confirm_password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    if (!validateEmail(formData.email)) {
      setIsLoading(false);
      setError(t('emailValidationError'));
      return;
    }

    if (!validatePassword(formData.new_password)) {
      setIsLoading(false);
      setError(t('passwordRequirements'));
      return;
    }

    if (!passwordsMatch()) {
      setIsLoading(false);
      setError(t('passwordsDoNotMatch'));
      return;
    }

    const csrfToken = getCsrfToken();
    try {
      // Sending only email and new_password to the backend
      const dataToSend = {
        email: formData.email,
        new_password: formData.new_password
      };
      
      const response = await axios.post('http://127.0.0.1:8000/forget_password/', dataToSend, {
        headers: {
          'X-CSRFToken': csrfToken,
        },
      });

      setIsLoading(false);

      if (response.data.message === "Password reset successfully. A confirmation has been sent to your email.") {
        setMessage(t('passwordResetSuccess'));
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setError(t('unexpectedResponse'));
      }
    } catch (error) {
      setIsLoading(false);
      if (error.response) {
        if (error.response.status === 404) {
          setError(t('emailNotFound'));
        } else if (error.response.data && error.response.data.error) {
          setError(error.response.data.error);
        } else {
          setError(t('generalError'));
        }
      } else if (error.request) {
        setError(t('noServerResponse'));
      } else {
        setError(t('requestSetupError'));
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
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
            {t('resetYourPassword')}
          </h2>
          <p className="text-gray-300 lg:text-lg xl:text-xl max-w-md mx-auto">
            {t('resetPasswordPrompt')}
          </p>
        </div>

        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <div className="p-6 lg:p-8 xl:p-10 bg-orange-600 text-white">
            <h3 className="text-xl lg:text-2xl xl:text-3xl font-semibold">{t('passwordRecovery')}</h3>
            <p className="text-gray-100 mt-1 lg:text-lg xl:text-xl">{t('confirmationEmail')}</p>
          </div>

          <form className="p-6 lg:p-8 xl:p-10" onSubmit={handleSubmit}>
            {error && (
              <div className="mb-5 lg:mb-6 xl:mb-8 p-3 lg:p-4 xl:p-5 rounded bg-orange-900 text-orange-100 lg:text-lg xl:text-xl">
                {error}
              </div>
            )}
            
            {message && (
              <div className="mb-5 lg:mb-6 xl:mb-8 p-3 lg:p-4 xl:p-5 rounded bg-green-900 text-green-100 flex items-center lg:text-lg xl:text-xl">
                <CheckCircle className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 mr-2" />
                {message}
              </div>
            )}

            <div className="mb-4 lg:mb-6 xl:mb-8">
              <label className="block text-gray-300 mb-2 font-medium lg:text-lg xl:text-xl">
                {t('email')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 xl:pl-5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('emailPlaceholder')}
                  className="w-full p-3 lg:p-4 xl:p-5 pl-10 lg:pl-14 xl:pl-16 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 lg:text-lg xl:text-xl"
                  required
                />
              </div>
            </div>

            <div className="mb-4 lg:mb-6 xl:mb-8">
              <label className="block text-gray-300 mb-2 font-medium lg:text-lg xl:text-xl">
                {t('newPassword')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 xl:pl-5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="new_password"
                  type={showNewPassword ? "text" : "password"}
                  value={formData.new_password}
                  onChange={handleChange}
                  placeholder={t('newPasswordPlaceholder')}
                  className="w-full p-3 lg:p-4 xl:p-5 pl-10 lg:pl-14 xl:pl-16 pr-10 lg:pr-14 xl:pr-16 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 lg:text-lg xl:text-xl"
                  required
                />
                <div
                  className="absolute inset-y-0 right-0 pr-3 lg:pr-4 xl:pr-5 flex items-center cursor-pointer"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  )}
                </div>
              </div>
              <p className="mt-1 text-xs lg:text-sm xl:text-base text-gray-400">
                {t('passwordRequirementsHint')}
              </p>
            </div>

            <div className="mb-5 lg:mb-6 xl:mb-8">
              <label className="block text-gray-300 mb-2 font-medium lg:text-lg xl:text-xl">
                {t('confirmPassword')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 lg:pl-4 xl:pl-5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                </div>
                <input
                  id="confirm_password"
                  name="confirm_password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder={t('confirmPasswordPlaceholder')}
                  className="w-full p-3 lg:p-4 xl:p-5 pl-10 lg:pl-14 xl:pl-16 pr-10 lg:pr-14 xl:pr-16 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600 lg:text-lg xl:text-xl"
                  required
                />
                <div
                  className="absolute inset-y-0 right-0 pr-3 lg:pr-4 xl:pr-5 flex items-center cursor-pointer"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-gray-400" />
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full p-3 lg:p-4 xl:p-5 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center gap-2 mt-6 lg:mt-8 xl:mt-10 lg:text-lg xl:text-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 lg:h-6 lg:w-6 xl:h-7 xl:w-7 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                t('resetPassword')
              )}
            </button>

            <div className="mt-5 lg:mt-6 xl:mt-8 text-center">
              <Link
                to="/login"
                className="text-gray-400 hover:text-white flex items-center justify-center gap-1 lg:text-lg xl:text-xl"
              >
                <ArrowLeft className="h-4 w-4 lg:h-5 lg:w-5 xl:h-6 xl:w-6" />
                {t('backToLogin')}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ResetPassword;