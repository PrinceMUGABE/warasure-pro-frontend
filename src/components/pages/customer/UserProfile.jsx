/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Mail, Phone, MapPin, Calendar, Award, Edit,
  Save, X, AlertCircle, CheckCircle, Loader, FileText,
  Home, School, IdCard, HeartHandshake
} from 'lucide-react';
import { useTranslation } from "react-i18next";
import mapData from "../../mapData/rwandaStructure.json";

function UserProfile() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [clientData, setClientData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    // CustomUser fields
    phone_number: '',
    email: '',
    
    // Client fields
    first_name: '',
    middle_name: '',
    last_name: '',
    gender: '',
    date_of_birth: '',
    marital_status: '',
    province: '',
    district: '',
    sector: '',
    cell: '',
    village: '',
    education_level: '',
    national_id: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const {t} = useTranslation();

  // Location data states
  const [allProvinces, setAllProvinces] = useState([]);
  const [allDistricts, setAllDistricts] = useState([]);
  const [allSectors, setAllSectors] = useState([]);
  const [allCells, setAllCells] = useState([]);
  const [allVillages, setAllVillages] = useState([]);

  // Selected location states
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedSector, setSelectedSector] = useState("");
  const [selectedCell, setSelectedCell] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");

  useEffect(() => {
    fetchClientData();
  }, []);

  // Populate provinces on component mount
  useEffect(() => {
    const provinces = getProvinces();
    setAllProvinces(provinces);
  }, []);

  // Update districts when province changes
  useEffect(() => {
    if (selectedProvince) {
      const districtsForProvince = getDistrictsForProvince(selectedProvince);
      setAllDistricts(districtsForProvince);
      
      // If we're loading initial data and district is already set, don't reset it
      if (!clientData) {
        setSelectedDistrict("");
        setAllSectors([]);
        setSelectedSector("");
        setAllCells([]);
        setSelectedCell("");
        setAllVillages([]);
        setSelectedVillage("");
      }
    }
  }, [selectedProvince]);

  // Update sectors when district changes
  useEffect(() => {
    if (selectedDistrict) {
      const sectorsForDistrict = getSectorsForDistrict(selectedProvince, selectedDistrict);
      setAllSectors(sectorsForDistrict);
      
      if (!clientData) {
        setSelectedSector("");
        setAllCells([]);
        setSelectedCell("");
        setAllVillages([]);
        setSelectedVillage("");
      }
    }
  }, [selectedDistrict, selectedProvince]);

  // Update cells when sector changes
  useEffect(() => {
    if (selectedSector) {
      const cellsForSector = getCellsForSector(selectedProvince, selectedDistrict, selectedSector);
      setAllCells(cellsForSector);
      
      if (!clientData) {
        setSelectedCell("");
        setAllVillages([]);
        setSelectedVillage("");
      }
    }
  }, [selectedSector, selectedDistrict, selectedProvince]);

  // Update villages when cell changes
  useEffect(() => {
    if (selectedCell) {
      const villagesForCell = getVillagesForCell(selectedProvince, selectedDistrict, selectedSector, selectedCell);
      setAllVillages(villagesForCell);
      
      if (!clientData) {
        setSelectedVillage("");
      }
    }
  }, [selectedCell, selectedSector, selectedDistrict, selectedProvince]);

  // Location data extraction functions
  const getProvinces = () => {
    return mapData.provinces.map(province => ({
      name: province.province || province.city
    }));
  };

  const getDistrictsForProvince = (provinceName) => {
    const province = mapData.provinces.find(
      p => (p.province || p.city) === provinceName
    );
    return province ? province.districts.map(district => ({
      name: district.name,
      provinceName: provinceName
    })) : [];
  };

  const getSectorsForDistrict = (provinceName, districtName) => {
    const province = mapData.provinces.find(
      p => (p.province || p.city) === provinceName
    );
    if (!province) return [];
    
    const district = province.districts.find(d => d.name === districtName);
    return district ? district.sectors.map(sector => ({
      name: sector.name,
      districtName: districtName,
      provinceName: provinceName
    })) : [];
  };

  const getCellsForSector = (provinceName, districtName, sectorName) => {
    const province = mapData.provinces.find(
      p => (p.province || p.city) === provinceName
    );
    if (!province) return [];
    
    const district = province.districts.find(d => d.name === districtName);
    if (!district) return [];
    
    const sector = district.sectors.find(s => s.name === sectorName);
    return sector && sector.cells ? sector.cells.map(cell => ({
      name: cell.name,
      sectorName: sectorName,
      districtName: districtName,
      provinceName: provinceName
    })) : [];
  };

  const getVillagesForCell = (provinceName, districtName, sectorName, cellName) => {
    const province = mapData.provinces.find(
      p => (p.province || p.city) === provinceName
    );
    if (!province) return [];
    
    const district = province.districts.find(d => d.name === districtName);
    if (!district) return [];
    
    const sector = district.sectors.find(s => s.name === sectorName);
    if (!sector) return [];
    
    const cell = sector.cells.find(c => c.name === cellName);
    return cell && cell.villages ? cell.villages.map(village => ({
      name: village,
      cellName: cellName,
      sectorName: sectorName,
      districtName: districtName,
      provinceName: provinceName
    })) : [];
  };

  const fetchClientData = async () => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('userData'));
      if (!storedUser || !storedUser.access_token) {
        console.error('No access token found');
        navigate('/login');
        return;
      }

      const response = await fetch(`http://127.0.0.1:8000/client/my-profile/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${storedUser.access_token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.message && data.message.includes("don't have client profile")) {
          // Handle case where client profile doesn't exist
          console.log('Client profile not found');
          return;
        }
        
        // Assuming the first client profile is the one we want (as per backend code)
        const clientProfile = Array.isArray(data) && data.length > 0 ? data[0] : data;
        setUserData(clientProfile.user);
        setClientData(clientProfile);
        
        // Initialize form data with retrieved values
        setFormData({
          phone_number: clientProfile.user.phone_number || '',
          email: clientProfile.user.email || '',
          first_name: clientProfile.first_name || '',
          last_name: clientProfile.last_name || '',
          middle_name: clientProfile.middle_name || '',
          gender: clientProfile.gender || '',
          date_of_birth: clientProfile.date_of_birth || '',
          marital_status: clientProfile.marital_status || '',
          province: clientProfile.province || '',
          district: clientProfile.district || '',
          sector: clientProfile.sector || '',
          cell: clientProfile.cell || '',
          village: clientProfile.village || '',
          education_level: clientProfile.education_level || '',
          national_id: clientProfile.national_id || ''
        });
        
        // Set the location values
        setSelectedProvince(clientProfile.province || '');
        setSelectedDistrict(clientProfile.district || '');
        setSelectedSector(clientProfile.sector || '');
        setSelectedCell(clientProfile.cell || '');
        setSelectedVillage(clientProfile.village || '');
        
        // Load location data based on current values
        if (clientProfile.province) {
          const districtsForProvince = getDistrictsForProvince(clientProfile.province);
          setAllDistricts(districtsForProvince);
          
          if (clientProfile.district) {
            const sectorsForDistrict = getSectorsForDistrict(clientProfile.province, clientProfile.district);
            setAllSectors(sectorsForDistrict);
            
            if (clientProfile.sector) {
              const cellsForSector = getCellsForSector(clientProfile.province, clientProfile.district, clientProfile.sector);
              setAllCells(cellsForSector);
              
              if (clientProfile.cell) {
                const villagesForCell = getVillagesForCell(clientProfile.province, clientProfile.district, clientProfile.sector, clientProfile.cell);
                setAllVillages(villagesForCell);
              }
            }
          }
        }
      } else {
        console.error('Failed to fetch client data');
        const errorData = await response.json();
        console.error(errorData);
      }
    } catch (error) {
      console.error('Error fetching client data:', error);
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

    // Handle location special cases
    if (name === 'province') {
      setSelectedProvince(value);
    } else if (name === 'district') {
      setSelectedDistrict(value);
    } else if (name === 'sector') {
      setSelectedSector(value);
    } else if (name === 'cell') {
      setSelectedCell(value);
    } else if (name === 'village') {
      setSelectedVillage(value);
    }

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

    // Include location fields in the submitted data
    const submissionData = {
      ...formData,
      province: selectedProvince,
      district: selectedDistrict,
      sector: selectedSector,
      cell: selectedCell,
      village: selectedVillage
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/client/update-profile/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(submissionData),
      });

      const responseData = await response.json();

      if (response.ok) {
        // Update local storage with updated user data if needed
        if (storedUser.phone !== formData.phone_number || storedUser.email !== formData.email) {
          const updatedUserData = {
            ...storedUser,
            phone: formData.phone_number,
            email: formData.email
          };
          localStorage.setItem('userData', JSON.stringify(updatedUserData));
        }

        setIsEditing(false);
        setSuccessMessage(t('Profile updated successfully!'));

        // Refresh the component data
        fetchClientData();
      } else {
        console.error('Failed to update profile:', responseData);
        if (responseData.errors) {
          setErrors(responseData.errors);
        } else {
          setErrors({ general: responseData.error || t('Failed to update profile') });
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setErrors({ general: t('An unexpected error occurred') });
    } finally {
      setIsLoading(false);
    }
  };

  if (!userData || !clientData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-800">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="animate-spin text-orange-600">
            <Loader size={32} />
          </div>
          <p className="text-white text-lg">{t('Loading profile data...')}</p>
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
              {t('Client Profile')}
            </h2>
            <p className="text-gray-100 mt-1">{t('Manage your personal information')}</p>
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
                  {t('Personal Information')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Phone size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Phone Number')}</h3>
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
                        <h3 className="text-gray-400 text-sm">{t('Email Address')}</h3>
                        <p className="text-white text-lg font-medium">{userData.email || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('First Name')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.first_name || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Last Name')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.last_name || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Middle Name')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.middle_name || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Gender')}</h3>
                        <p className="text-white text-lg font-medium">
                          {clientData.gender === 'male' ? t('Male') :
                            clientData.gender === 'female' ? t('Female') :
                              clientData.gender === 'other' ? t('Other') : t('Not provided')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Date of Birth')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.date_of_birth || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <HeartHandshake size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Marital Status')}</h3>
                        <p className="text-white text-lg font-medium">
                          {clientData.marital_status ? t(clientData.marital_status.charAt(0).toUpperCase() + clientData.marital_status.slice(1)) : t('Not provided')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <School size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Education Level')}</h3>
                        <p className="text-white text-lg font-medium">
                          {clientData.education_level ? t(clientData.education_level.charAt(0).toUpperCase() + clientData.education_level.slice(1)) : t('Not provided')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <IdCard size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('National ID')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.national_id || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Award size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Role')}</h3>
                        <p className="text-white text-lg font-medium">{t(userData.role)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Created At')}</h3>
                        <p className="text-white text-lg font-medium">
                          {new Date(userData.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location Information Section */}
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4">
                  {t('Location Information')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Province')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.province || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('District')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.district || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Sector')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.sector || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Cell')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.cell || t('Not provided')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-gray-800 border border-gray-700 rounded-lg group hover:border-orange-500 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-600 rounded-full text-white">
                        <Home size={20} />
                      </div>
                      <div>
                        <h3 className="text-gray-400 text-sm">{t('Village')}</h3>
                        <p className="text-white text-lg font-medium">{clientData.village || t('Not provided')}</p>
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
                    {t('Edit Profile')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mb-4">
                  {t('Personal Information')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label
                      className="block text-white text-sm font-medium"
                      htmlFor="phone_number"
                    >
                      {t('Phone Number')}*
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
                        {t('Email Address')}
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
                        {t('First Name')}*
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
                          required
                        />
                        {errors.first_name && (
                          <p className="text-orange-500 text-sm mt-1">{errors.first_name}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="middle_name">
                        {t('Middle Name')}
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
                      <label className="block text-white text-sm font-medium" htmlFor="last_name">
                        {t('Last Name')}*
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
                          required
                        />
                        {errors.last_name && (
                          <p className="text-orange-500 text-sm mt-1">{errors.last_name}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="gender">
                        {t('Gender')}*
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
                          required
                        >
                          <option value="">{t('Select Gender')}</option>
                          <option value="male">{t('Male')}</option>
                          <option value="female">{t('Female')}</option>
                          <option value="other">{t('Other')}</option>
                        </select>
                        {errors.gender && (
                          <p className="text-orange-500 text-sm mt-1">{errors.gender}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="date_of_birth">
                        {t('Date of Birth')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="date"
                          id="date_of_birth"
                          name="date_of_birth"
                          value={formData.date_of_birth}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                        />
                        {errors.date_of_birth && (
                          <p className="text-orange-500 text-sm mt-1">{errors.date_of_birth}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="marital_status">
                        {t('Marital Status')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <HeartHandshake className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="marital_status"
                          name="marital_status"
                          value={formData.marital_status}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                        >
                          <option value="">{t('Select Marital Status')}</option>
                          <option value="single">{t('Single')}</option>
                          <option value="married">{t('Married')}</option>
                          <option value="divorced">{t('Divorced')}</option>
                          <option value="widowed">{t('Widowed')}</option>
                        </select>
                        {errors.marital_status && (
                          <p className="text-orange-500 text-sm mt-1">{errors.marital_status}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="education_level">
                        {t('Education Level')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <School className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="education_level"
                          name="education_level"
                          value={formData.education_level}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                        >
                          <option value="">{t('Select Education Level')}</option>
                          <option value="none">{t('None')}</option>
                          <option value="primary">{t('Primary')}</option>
                          <option value="secondary">{t('Secondary')}</option>
                          <option value="bachelor">{t('Bachelor Degree')}</option>
                          <option value="master">{t('Master Degree')}</option>
                          <option value="phd">{t('PhD')}</option>
                          <option value="other">{t('Other')}</option>
                        </select>
                        {errors.education_level && (
                          <p className="text-orange-500 text-sm mt-1">{errors.education_level}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="national_id">
                        {t('National ID')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <IdCard className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          id="national_id"
                          name="national_id"
                          value={formData.national_id}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                        />
                        {errors.national_id && (
                          <p className="text-orange-500 text-sm mt-1">{errors.national_id}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Location Information Section */}
                  <h3 className="text-xl text-white font-medium border-b border-gray-700 pb-2 mt-8 mb-4 col-span-full">
                    {t('Location Information')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="province">
                        {t('Province')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="province"
                          name="province"
                          value={selectedProvince}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                        >
                          <option value="">{t('Select Province')}</option>
                          {allProvinces.map((province, index) => (
                            <option key={index} value={province.name}>
                              {province.name}
                            </option>
                          ))}
                        </select>
                        {errors.province && (
                          <p className="text-orange-500 text-sm mt-1">{errors.province}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="district">
                        {t('District')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="district"
                          name="district"
                          value={selectedDistrict}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                          disabled={!selectedProvince}
                        >
                          <option value="">{t('Select District')}</option>
                          {allDistricts.map((district, index) => (
                            <option key={index} value={district.name}>
                              {district.name}
                            </option>
                          ))}
                        </select>
                        {errors.district && (
                          <p className="text-orange-500 text-sm mt-1">{errors.district}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="sector">
                        {t('Sector')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="sector"
                          name="sector"
                          value={selectedSector}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                          disabled={!selectedDistrict}
                        >
                          <option value="">{t('Select Sector')}</option>
                          {allSectors.map((sector, index) => (
                            <option key={index} value={sector.name}>
                              {sector.name}
                            </option>
                          ))}
                        </select>
                        {errors.sector && (
                          <p className="text-orange-500 text-sm mt-1">{errors.sector}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="cell">
                        {t('Cell')}*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MapPin className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="cell"
                          name="cell"
                          value={selectedCell}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          required
                          disabled={!selectedSector}
                        >
                          <option value="">{t('Select Cell')}</option>
                          {allCells.map((cell, index) => (
                            <option key={index} value={cell.name}>
                              {cell.name}
                            </option>
                          ))}
                        </select>
                        {errors.cell && (
                          <p className="text-orange-500 text-sm mt-1">{errors.cell}</p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-white text-sm font-medium" htmlFor="village">
                        {t('Village')}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Home className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                          id="village"
                          name="village"
                          value={selectedVillage}
                          onChange={handleChange}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                          disabled={!selectedCell}
                        >
                          <option value="">{t('Select Village')}</option>
                          {allVillages.map((village, index) => (
                            <option key={index} value={village.name}>
                              {village.name}
                            </option>
                          ))}
                        </select>
                        {errors.village && (
                          <p className="text-orange-500 text-sm mt-1">{errors.village}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-4 mt-8 col-span-full">
                    <button
                      type="button"
                      onClick={handleEditClick}
                      className="px-6 py-3 flex items-center gap-2 text-white bg-gray-700 hover:bg-gray-600 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                    >
                      <X size={18} />
                      {t('Cancel')}
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-6 py-3 flex items-center gap-2 text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-opacity-50 disabled:opacity-70"
                    >
                      {isLoading ? (
                        <>
                          <Loader size={18} className="animate-spin" />
                          {t('Saving...')}
                        </>
                      ) : (
                        <>
                          <Save size={18} />
                          {t('Save Changes')}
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

  export default UserProfile;