/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, Phone, Mail, Clock, Edit, Save, X, ArrowLeft, ShieldCheck } from 'lucide-react';
import profileImage from '../../../assets/pictures/driving2.jpg';
import { useTranslation } from "react-i18next";

function AdminProfile() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    role: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUserData = async () => {
    setIsLoading(true);
    try {
      const accessToken = JSON.parse(localStorage.getItem('userData'))?.access_token;
      
      if (!accessToken) {
        console.error('Access token is missing!');
        setError(t('errors.authentication'));
        return;
      }
      
      const response = await fetch('http://127.0.0.1:8000/user/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
        setFormData({
          first_name: data.first_name,
          middle_name: data.middle_name || '',
          last_name: data.last_name,
          phone_number: data.phone_number,
          email: data.email,
          role: data.role
        });
      } else {
        setError(t('errors.loadFailed'));
      }
    } catch (error) {
      setError(t('errors.network'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('userData'));
    if (storedUser && storedUser.id.toString() === id) {
      setUserData(storedUser);
      setFormData({
        first_name: storedUser.first_name,
        middle_name: storedUser.middle_name || '',
        last_name: storedUser.last_name,
        phone_number: storedUser.phone || storedUser.phone_number,
        email: storedUser.email,
        role: storedUser.role
      });
    }
    fetchUserData();
  }, [id, t]);

  const handleEditClick = () => {
    setIsEditing(!isEditing);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^(078|072|079|073)\d{7}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return emailRegex.test(email);
  };

  const validateName = (name) => {
    const nameRegex = /^[a-zA-Z]+$/;
    return nameRegex.test(name);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.first_name || !formData.last_name) {
      setError(t('validation.requiredNames'));
      return;
    }

    if (!validateName(formData.first_name) || !validateName(formData.last_name)) {
      setError(t('validation.nameFormat'));
      return;
    }

    if (formData.middle_name && !validateName(formData.middle_name)) {
      setError(t('validation.middleNameFormat'));
      return;
    }
  
    if (!validatePhone(formData.phone_number)) {
      setError(t('validation.phoneFormat'));
      return;
    }
  
    if (!validateEmail(formData.email)) {
      setError(t('validation.emailFormat'));
      return;
    }
  
    setIsLoading(true);
    const accessToken = JSON.parse(localStorage.getItem('userData'))?.access_token;
  
    if (!accessToken) {
      setError(t('errors.authentication'));
      setIsLoading(false);
      return;
    }
  
    const updatedUser = {
      ...userData,
      first_name: formData.first_name,
      middle_name: formData.middle_name || null,
      last_name: formData.last_name,
      phone_number: formData.phone_number,
      email: formData.email,
      role: formData.role,
    };
  
    try {
      const response = await fetch(`http://127.0.0.1:8000/update/${id}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(updatedUser),
      });
  
      if (response.ok) {
        const updatedData = await response.json();
        const currentUserData = JSON.parse(localStorage.getItem('userData'));
        const updatedUserData = {
          ...currentUserData,
          first_name: updatedData.first_name,
          middle_name: updatedData.middle_name,
          last_name: updatedData.last_name,
          phone: updatedData.phone_number,
          phone_number: updatedData.phone_number,
          email: updatedData.email
        };
        localStorage.setItem('userData', JSON.stringify(updatedUserData));
        setIsEditing(false);
        fetchUserData();
      } else {
        setError(t('errors.updateFailed'));
      }
    } catch (error) {
      setError(t('errors.network'));
    } finally {
      setIsLoading(false);
    }
  };

  if (!userData) {
    return (
      <section className="bg-blue-900 min-h-screen flex items-center justify-center">
        <div className="text-white text-xl flex items-center">
          <svg className="animate-spin h-8 w-8 mr-3 text-blue-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {t('loading')}
        </div>
      </section>
    );
  }

  return (
    <section className="bg-blue-900 min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <ShieldCheck className="h-16 w-16 text-blue-400" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">
            {t('profile.title')}
          </h1>
          <p className="text-blue-200 text-lg">
            {t('profile.subtitle')}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8 bg-blue-800 text-white">
            <h2 className="text-2xl font-semibold flex items-center gap-3">
              <User className="h-6 w-6" />
              {t('profile.sectionTitle')}
            </h2>
            <p className="text-blue-100 mt-1">
              {isEditing ? t('profile.editDescription') : t('profile.viewDescription')}
            </p>
          </div>

          {error && (
            <div className="mx-8 mt-6 p-4 rounded-lg bg-red-100 border-l-4 border-red-500 text-red-700">
              {error}
            </div>
          )}

          <div className="p-8">
            {!isEditing ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-6">
                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl">
                    <h4 className="text-blue-800 text-sm font-medium mb-2">{t('profile.fullName')}</h4>
                    <p className="text-blue-900 text-xl font-medium">
                      {`${userData.first_name} ${userData.middle_name ? userData.middle_name + ' ' : ''}${userData.last_name}`}
                    </p>
                  </div>

                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl flex items-start">
                    <div className="p-3 bg-blue-100 rounded-full mr-5 text-blue-600">
                      <Phone className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-blue-700 text-sm font-medium block">{t('profile.phone')}</span>
                      <span className="text-blue-900 text-xl">{userData.phone || userData.phone_number}</span>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl flex items-start">
                    <div className="p-3 bg-blue-100 rounded-full mr-5 text-blue-600">
                      <Mail className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-blue-700 text-sm font-medium block">{t('profile.email')}</span>
                      <span className="text-blue-900 text-xl">{userData.email}</span>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl flex items-start">
                    <div className="p-3 bg-blue-100 rounded-full mr-5 text-blue-600">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-blue-700 text-sm font-medium block">{t('profile.role')}</span>
                      <span className="text-blue-900 text-xl capitalize">{userData.role}</span>
                    </div>
                  </div>

                  <div className="p-6 bg-blue-50 border border-blue-100 rounded-xl flex items-start">
                    <div className="p-3 bg-blue-100 rounded-full mr-5 text-blue-600">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-blue-700 text-sm font-medium block">{t('profile.memberSince')}</span>
                      <span className="text-blue-900 text-xl">
                        {new Date(userData.created_at).toLocaleDateString()} {t('common.at')} {new Date(userData.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleEditClick}
                    className="px-8 py-4 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition duration-200 ease-in-out flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-lg"
                  >
                    <Edit className="h-6 w-6" />
                    {t('profile.editButton')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-blue-800 text-sm font-medium mb-3">
                        {t('profile.firstName')} *
                      </label>
                      <input
                        type="text"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="w-full p-4 text-lg bg-blue-50 border border-blue-200 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-blue-800 text-sm font-medium mb-3">
                        {t('profile.middleName')}
                      </label>
                      <input
                        type="text"
                        name="middle_name"
                        value={formData.middle_name}
                        onChange={handleChange}
                        className="w-full p-4 text-lg bg-blue-50 border border-blue-200 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-800 text-sm font-medium mb-3">
                        {t('profile.lastName')} *
                      </label>
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="w-full p-4 text-lg bg-blue-50 border border-blue-200 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-blue-800 text-sm font-medium mb-3">
                      {t('profile.phone')} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500">
                        <Phone className="h-6 w-6" />
                      </div>
                      <input
                        type="text"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        placeholder={t('profile.phonePlaceholder')}
                        className="w-full p-4 pl-12 text-lg bg-blue-50 border border-blue-200 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-blue-800 text-sm font-medium mb-3">
                      {t('profile.email')} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500">
                        <Mail className="h-6 w-6" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={t('profile.emailPlaceholder')}
                        className="w-full p-4 pl-12 text-lg bg-blue-50 border border-blue-200 rounded-xl text-blue-900 placeholder-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-blue-800 text-sm font-medium mb-3">
                      {t('profile.role')}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-blue-500">
                        <User className="h-6 w-6" />
                      </div>
                      <input
                        type="text"
                        name="role"
                        value={formData.role}
                        readOnly
                        className="w-full p-4 pl-12 text-lg bg-blue-100 border border-blue-200 rounded-xl text-blue-600 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-6 pt-8">
                  <button
                    type="button"
                    onClick={handleEditClick}
                    className="px-8 py-4 text-blue-800 bg-blue-100 hover:bg-blue-200 rounded-xl shadow-md transition duration-200 flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 text-lg"
                  >
                    <X className="h-6 w-6" />
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-8 py-4 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition duration-200 flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-lg disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {t('common.saving')}
                      </>
                    ) : (
                      <>
                        <Save className="h-6 w-6" />
                        {t('common.saveChanges')}
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-10 text-center">
              <Link
                to="/admin"
                className="text-blue-600 hover:text-blue-800 flex items-center justify-center gap-2 text-lg"
              >
                <ArrowLeft className="h-5 w-5" />
                {t('common.backToDashboard')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}



export default AdminProfile;