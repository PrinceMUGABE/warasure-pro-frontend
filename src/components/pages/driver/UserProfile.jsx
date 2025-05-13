/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Calendar, Award, Edit,
  Save, X, AlertCircle, CheckCircle, Loader, FileText,
  Briefcase, Clock, Shield, ToggleLeft, BookOpen
} from 'lucide-react';

function LawyerProfile() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [lawyerData, setLawyerData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone_number: '',
    email: '',
    first_name: '',
    last_name: '',
    middle_name: '',
    gender: '',
    residence: '',
    bio: '',
    availability_status: 'inactive'
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchLawyerData();
  }, []);

  const fetchLawyerData = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('userData'));
      if (!storedUser || !storedUser.access_token) {
        console.error('No access token found');
        navigate('/login');
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/lawyer/profile/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedUser.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUserData(data.data.user);
        setLawyerData(data.data);
        setFormData({
          phone_number: data.data.user.phone_number,
          email: data.data.user.email || '',
          first_name: data.data.first_name || '',
          last_name: data.data.last_name || '',
          middle_name: data.data.middle_name || '',
          gender: data.data.gender || '',
          residence: data.data.residence || '',
          bio: data.data.bio || '',
          availability_status: data.data.availability_status || 'inactive'
        });
      } else {
        console.error('Failed to fetch lawyer data');
        const errorData = await response.json();
        console.error(errorData);
      }
    } catch (error) {
      console.error('Error fetching lawyer data:', error);
    }
  };

  const handleEditClick = () => {
    setIsEditing(!isEditing);
    setErrors({});
    setSuccessMessage('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    const storedUser = JSON.parse(localStorage.getItem('userData'));
    const accessToken = storedUser?.access_token;

    if (!accessToken) {
      console.error('Access token is missing!');
      setErrors({ general: 'Authentication error. Please login again.' });
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/lawyer/profile/update/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(formData),
      });

      const responseData = await response.json();

      if (response.ok) {
        // Update local storage with updated user data
        const updatedUserData = {
          ...storedUser,
          phone: responseData.data.user.phone_number,
          email: responseData.data.user.email
        };
        localStorage.setItem('userData', JSON.stringify(updatedUserData));

        setUserData(responseData.data.user);
        setLawyerData(responseData.data);
        setIsEditing(false);
        setSuccessMessage('Profile updated successfully!');

        // Refresh the component data
        fetchLawyerData();
      } else {
        console.error('Failed to update profile:', responseData);
        if (responseData.errors) {
          setErrors(responseData.errors);
        } else {
          setErrors({ general: responseData.message || 'Failed to update profile' });
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setErrors({ general: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!userData || !lawyerData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-800">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="animate-spin text-orange-600">
            <Loader size={32} />
          </div>
          <p className="text-white text-lg">Loading profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="bg-gray-800 min-h-screen flex items-center justify-center px-4 py-8">
      <div className="container mx-auto max-w-4xl z-10">
        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <div className="p-6 bg-orange-600 text-white">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <User className="h-6 w-6" />
              Lawyer Profile
            </h2>
            <p className="text-gray-100 mt-1">Manage your professional information</p>
          </div>

          {successMessage && (
            <div className="mx-6 mt-6 p-4 bg-green-800 text-green-100 rounded-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              {successMessage}
            </div>
          )}

          {errors.general && (
            <div className="mx-6 mt-6 p-4 bg-orange-900 text-orange-100 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              {errors.general}
            </div>
          )}

          <div className="p-6">
            {!isEditing ? (
              <div className="space-y-6">
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mb-4">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Phone size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Phone Number</h3>
                        <p className="text-white text-lg font-medium">{userData.phone_number}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Mail size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Email Address</h3>
                        <p className="text-white text-lg font-medium">{userData.email || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">First Name</h3>
                        <p className="text-white text-lg font-medium">{lawyerData.first_name || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Last Name</h3>
                        <p className="text-white text-lg font-medium">{lawyerData.last_name || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Middle Name</h3>
                        <p className="text-white text-lg font-medium">{lawyerData.middle_name || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Gender</h3>
                        <p className="text-white text-lg font-medium">
                          {lawyerData.gender === 'male' ? 'Male' :
                            lawyerData.gender === 'female' ? 'Female' :
                              lawyerData.gender === 'other' ? 'Other' : 'Not provided'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Residence</h3>
                        <p className="text-white text-lg font-medium">{lawyerData.residence || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Award size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Role</h3>
                        <p className="text-white text-lg font-medium">{userData.role}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Created At</h3>
                        <p className="text-white text-lg font-medium">
                          {new Date(userData.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Professional Information Section */}
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4">
                  Professional Information
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <BookOpen size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Bio</h3>
                      </div>
                    </div>
                    <p className="text-white mt-2">
                      {lawyerData.bio || 'No bio provided'}
                    </p>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Briefcase size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Specializations</h3>
                      </div>
                    </div>
                    {lawyerData.specializations && lawyerData.specializations.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
                        {lawyerData.specializations.map(spec => (
                          <span key={spec.id} className="bg-orange-900 text-white px-3 py-1 rounded-full text-sm inline-block text-center">
                            {spec.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400">No specializations specified</p>
                    )}
                  </div>
                </div>

                {/* Status Section */}
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4">
                  Status Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <ToggleLeft size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Availability Status</h3>
                        <div className={`mt-1 px-3 py-1 rounded-full inline-flex items-center gap-2 ${lawyerData.availability_status === 'active'
                            ? 'bg-green-700 text-green-100'
                            : 'bg-gray-700 text-gray-300'
                          }`}>
                          <span className={`w-2 h-2 rounded-full ${lawyerData.availability_status === 'active' ? 'bg-green-300' : 'bg-gray-400'
                            }`}></span>
                          <span className="font-medium capitalize">{lawyerData.availability_status || 'Inactive'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Shield size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">Account Status</h3>
                        <div className={`mt-1 px-3 py-1 rounded-full inline-flex items-center gap-2 ${lawyerData.status === 'accepted'
                            ? 'bg-green-700 text-green-100'
                            : lawyerData.status === 'pending' ? 'bg-yellow-700 text-yellow-100'
                            : 'bg-red-700 text-red-100'
                          }`}>
                          <span className={`w-2 h-2 rounded-full ${lawyerData.status === 'accepted' ? 'bg-green-300' 
                            : lawyerData.status === 'pending' ? 'bg-yellow-300'
                            : 'bg-red-300'
                            }`}></span>
                          <span className="font-medium capitalize">{lawyerData.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center mt-8">
                  <button
                    onClick={handleEditClick}
                    className="px-6 py-3 flex items-center gap-2 text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50"
                  >
                    <Edit size={18} />
                    Edit Profile
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mb-4">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      className="block text-white text-sm font-medium"
                      htmlFor="phone_number"
                    >
                      Phone Number*
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="phone_number"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        required
                      />
                      {errors.phone_number && (
                        <p className="text-orange-500 text-sm mt-1">{errors.phone_number}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="email">
                      Email Address
                    </label>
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
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {errors.email && (
                        <p className="text-orange-500 text-sm mt-1">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="first_name">
                      First Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="first_name"
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {errors.first_name && (
                        <p className="text-orange-500 text-sm mt-1">{errors.first_name}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="last_name">
                      Last Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="last_name"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {errors.last_name && (
                        <p className="text-orange-500 text-sm mt-1">{errors.last_name}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="middle_name">
                      Middle Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="middle_name"
                        name="middle_name"
                        value={formData.middle_name}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {errors.middle_name && (
                        <p className="text-orange-500 text-sm mt-1">{errors.middle_name}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="gender">
                      Gender
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                      {errors.gender && (
                        <p className="text-orange-500 text-sm mt-1">{errors.gender}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="residence">
                      Residence
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPin className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        id="residence"
                        name="residence"
                        value={formData.residence}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      />
                      {errors.residence && (
                        <p className="text-orange-500 text-sm mt-1">{errors.residence}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Professional Information Section - Edit Form */}
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4">
                  Professional Information
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="bio">
                      Bio
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                        <BookOpen className="h-5 w-5 text-gray-400" />
                      </div>
                      <textarea
                        id="bio"
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows="4"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Share your professional background and experience..."
                      ></textarea>
                      {errors.bio && (
                        <p className="text-orange-500 text-sm mt-1">{errors.bio}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status Information Section - Edit Form */}
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4">
                  Status Information
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-white text-sm font-medium" htmlFor="availability_status">
                      Availability Status
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <ToggleLeft className="h-5 w-5 text-gray-400" />
                      </div>
                      <select
                        id="availability_status"
                        name="availability_status"
                        value={formData.availability_status}
                        onChange={handleChange}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                      >
                        <option value="inactive">Inactive</option>
                        <option value="active">Active</option>
                      </select>
                      {errors.availability_status && (
                        <p className="text-orange-500 text-sm mt-1">{errors.availability_status}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-center gap-3 mt-8">
                  <button
                    type="button"
                    onClick={handleEditClick}
                    className="px-6 py-3 flex items-center gap-2 text-white bg-gray-700 hover:bg-gray-600 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-3 flex items-center gap-2 text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader size={18} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default LawyerProfile;