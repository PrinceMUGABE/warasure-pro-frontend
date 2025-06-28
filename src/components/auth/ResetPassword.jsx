/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, CheckCircle, ArrowLeft, Eye, EyeOff, Shield } from 'lucide-react';
import axios from 'axios';
import { useTranslation } from "react-i18next";

const WarrantyResetPassword = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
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
  const [passwordStrength, setPasswordStrength] = useState(0);

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === 'new_password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setMessage('');

    if (!validateEmail(formData.email)) {
      setIsLoading(false);
      setError(t('validEmailRequired'));
      return;
    }

    if (passwordStrength < 3) {
      setIsLoading(false);
      setError(t('passwordTooWeak'));
      return;
    }

    if (formData.new_password !== formData.confirm_password) {
      setIsLoading(false);
      setError(t('passwordMismatchError'));
      return;
    }

    try {
      const response = await axios.post(
        'http://127.0.0.1:8000/forget_password/',
        {
          email: formData.email,
          new_password: formData.new_password
        },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (response.data.message === "Password reset successfully. A confirmation has been sent to your email.") {
        setMessage(t('passwordResetSuccess'));
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setError(t('unexpectedResponse'));
      }
    } catch (error) {
      if (error.response?.status === 404) {
        setError(t('emailNotFound'));
      } else if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError(t('networkError'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    switch (passwordStrength) {
      case 0: return 'bg-gray-200';
      case 1: return 'bg-red-500';
      case 2: return 'bg-orange-500';
      case 3: return 'bg-yellow-500';
      case 4: return 'bg-blue-500';
      case 5: return 'bg-green-500';
      default: return 'bg-gray-200';
    }
  };

  const getPasswordStrengthText = () => {
    switch (passwordStrength) {
      case 0: return t('veryWeak');
      case 1: return t('weak');
      case 2: return t('fair');
      case 3: return t('good');
      case 4: return t('strong');
      case 5: return t('veryStrong');
      default: return '';
    }
  };

  return (
    <section className="bg-blue-900 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header with logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-orange-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {t('warrasureProReset')}
          </h1>
          <p className="text-blue-200">
            {t('resetPasswordPrompt')}
          </p>
        </div>

        {/* Reset Card */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="p-6 bg-blue-800 text-white">
            <h2 className="text-xl font-semibold">
              {t('passwordRecovery')}
            </h2>
            <p className="text-blue-100 text-sm">
              {t('enterNewPassword')}
            </p>
          </div>

          <form className="p-6" onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-3 rounded bg-red-100 text-red-700 text-sm">
                {error}
              </div>
            )}
            
            {message && (
              <div className="mb-4 p-3 rounded bg-green-100 text-green-700 text-sm flex items-center">
                <CheckCircle className="h-5 w-5 mr-2" />
                {message}
              </div>
            )}

            {/* Email Input */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                {t('registeredEmail')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handlePasswordChange}
                  className="w-full p-3 pl-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('emailPlaceholder')}
                  required
                />
              </div>
            </div>

            {/* New Password Input */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                {t('newPassword')}
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  name="new_password"
                  value={formData.new_password}
                  onChange={handlePasswordChange}
                  className="w-full p-3 pl-10 pr-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('newPasswordPlaceholder')}
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              
              {/* Password Strength Meter */}
              {formData.new_password && (
                <div className="mt-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{t('passwordStrength')}:</span>
                    <span className={`font-medium ${
                      passwordStrength < 2 ? 'text-red-500' :
                      passwordStrength < 4 ? 'text-yellow-500' : 'text-green-500'
                    }`}>
                      {getPasswordStrengthText()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getPasswordStrengthColor()}`} 
                      style={{ width: `${(passwordStrength / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password Input */}
            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-medium mb-2">
                {t('confirmPassword')}
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handlePasswordChange}
                  className="w-full p-3 pl-10 pr-10 text-gray-700 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder={t('confirmPasswordPlaceholder')}
                  required
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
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
                  {t('processing')}
                </>
              ) : (
                t('resetPassword')
              )}
            </button>

            {/* Back to Login Link */}
            <div className="mt-4 text-center">
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-500 text-sm font-medium flex items-center justify-center"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                {t('backToLogin')}
              </Link>
            </div>
          </form>
        </div>

        {/* Security Notice */}
        <div className="mt-6 p-4 bg-blue-800 bg-opacity-20 rounded-lg">
          <p className="text-xs text-blue-100 text-center">
            <Shield className="inline h-4 w-4 mr-1" />
            {t('securityNotice')}
          </p>
        </div>
      </div>
    </section>
  );
};

export default WarrantyResetPassword;