/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faEdit, faTrash, faDownload, faSearch, faUsers, faChartPie, 
  faUserPlus, faFilter, faCalendarAlt, faEnvelope, faPhone,
  faUserShield, faUserTie, faUserCheck, faSortAmountDown, faSortAmountUp,
  faEye, faTimes, faCheckCircle, faIdCard, faMapMarkerAlt, faGraduationCap, faUser,
} from "@fortawesome/free-solid-svg-icons";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { useTranslation } from "react-i18next";
import mapData from "../../mapData/rwandaStructure.json";

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-orange-100 bg-orange-900 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button onClick={() => window.location.reload()} className="mt-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700">
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Summary Card Component
const SummaryCard = ({ icon, title, value, bgColor, textColor }) => {
  const { t } = useTranslation();
  return (
    <div className={`${bgColor} rounded-lg shadow-lg p-4 border border-gray-700 flex flex-col items-center text-center`}>
      <div className={`${textColor} bg-opacity-20 p-3 rounded-full mb-3`}>
        <FontAwesomeIcon icon={icon} size="lg" />
      </div>
      <div>
        <p className="text-gray-300 text-xs mb-1">{t(title)}</p>
        <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
      </div>
    </div>
  );
};

// Client Create/Edit Modal Component
const ClientModal = ({ isOpen, onClose, client, onSave, mode }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    gender: 'male',
    date_of_birth: '',
    marital_status: 'single',
    province: '',
    district: '',
    sector: '',
    cell: '',
    village: '',
    education_level: 'none',
    national_id: '',
    status: 'active',
    phone_number: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Location selection states
  const [allProvinces, setAllProvinces] = useState([]);
  const [allDistricts, setAllDistricts] = useState([]);
  const [allSectors, setAllSectors] = useState([]);
  const [allCells, setAllCells] = useState([]);
  const [allVillages, setAllVillages] = useState([]);

  useEffect(() => {
    // Initialize provinces on component load
    const provinces = mapData.provinces.map(province => province.province);
    setAllProvinces(provinces);

    if (client && mode === 'edit') {
      setFormData({
        first_name: client.first_name || '',
        middle_name: client.middle_name || '',
        last_name: client.last_name || '',
        gender: client.gender || 'male',
        date_of_birth: client.date_of_birth || '',
        marital_status: client.marital_status || 'single',
        province: client.province || '',
        district: client.district || '',
        sector: client.sector || '',
        cell: client.cell || '',
        village: client.village || '',
        education_level: client.education_level || 'none',
        national_id: client.national_id || '',
        status: client.status || 'active',
        phone_number: client.user?.phone_number || '',
        email: client.user?.email || '',
      });
    }
  }, [client, mode]);

  // Update districts when province changes
  useEffect(() => {
    if (formData.province) {
      const districtsForProvince = getDistrictsForProvince(formData.province);
      setAllDistricts(districtsForProvince);
    } else {
      setAllDistricts([]);
    }
  }, [formData.province]);

  // Update sectors when district changes
  useEffect(() => {
    if (formData.province && formData.district) {
      const sectorsForDistrict = getSectorsForDistrict(formData.province, formData.district);
      setAllSectors(sectorsForDistrict);
    } else {
      setAllSectors([]);
    }
  }, [formData.province, formData.district]);

  // Update cells when sector changes
  useEffect(() => {
    if (formData.province && formData.district && formData.sector) {
      const cellsForSector = getCellsForSector(formData.province, formData.district, formData.sector);
      setAllCells(cellsForSector);
    } else {
      setAllCells([]);
    }
  }, [formData.province, formData.district, formData.sector]);

  // Update villages when cell changes
  useEffect(() => {
    if (formData.province && formData.district && formData.sector && formData.cell) {
      const villagesForCell = getVillagesForCell(formData.province, formData.district, formData.sector, formData.cell);
      setAllVillages(villagesForCell);
    } else {
      setAllVillages([]);
    }
  }, [formData.province, formData.district, formData.sector, formData.cell]);

  // Get districts for a specific province
  const getDistrictsForProvince = (provinceName) => {
    const province = mapData.provinces.find(p => p.province === provinceName);
    if (!province) return [];
    
    return province.districts.map(district => ({
      name: district.name,
      provinceName: province.province,
    }));
  };

  // Get sectors for a specific district
  const getSectorsForDistrict = (provinceName, districtName) => {
    const province = mapData.provinces.find(p => p.province === provinceName);
    if (!province) return [];

    const district = province.districts.find(d => d.name === districtName);
    if (!district) return [];
    
    return district.sectors.map(sector => ({
      name: sector.name,
      districtName: district.name,
      provinceName: province.province,
    }));
  };

  // Get cells for a specific sector
  const getCellsForSector = (provinceName, districtName, sectorName) => {
    const province = mapData.provinces.find(p => p.province === provinceName);
    if (!province) return [];

    const district = province.districts.find(d => d.name === districtName);
    if (!district) return [];

    const sector = district.sectors.find(s => s.name === sectorName);
    if (!sector) return [];
    
    return sector.cells.map(cell => ({
      name: cell.name,
      sectorName: sector.name,
      districtName: district.name,
      provinceName: province.province,
    }));
  };

  // Get villages for a specific cell
  const getVillagesForCell = (provinceName, districtName, sectorName, cellName) => {
    const province = mapData.provinces.find(p => p.province === provinceName);
    if (!province) return [];

    const district = province.districts.find(d => d.name === districtName);
    if (!district) return [];

    const sector = district.sectors.find(s => s.name === sectorName);
    if (!sector) return [];

    const cell = sector.cells.find(c => c.name === cellName);
    if (!cell) return [];
    
    return cell.villages.map(village => ({
      name: village,
      cellName: cell.name,
      sectorName: sector.name,
      districtName: district.name,
      provinceName: province.province,
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for location selections
    if (name === 'province') {
      // When province changes, reset dependent fields
      setFormData(prev => ({
        ...prev,
        [name]: value,
        district: '',
        sector: '',
        cell: '',
        village: ''
      }));
    } else if (name === 'district') {
      // When district changes, reset dependent fields
      setFormData(prev => ({
        ...prev,
        [name]: value,
        sector: '',
        cell: '',
        village: ''
      }));
    } else if (name === 'sector') {
      // When sector changes, reset dependent fields
      setFormData(prev => ({
        ...prev,
        [name]: value,
        cell: '',
        village: ''
      }));
    } else if (name === 'cell') {
      // When cell changes, reset village
      setFormData(prev => ({
        ...prev,
        [name]: value,
        village: ''
      }));
    } else {
      // For other fields, just update normally
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Required fields validation
    const requiredFields = ['first_name', 'last_name', 'date_of_birth', 'national_id', 'province', 'district', 'sector', 'cell', 'phone_number', 'email'];
    requiredFields.forEach(field => {
      if (!formData[field]) {
        newErrors[field] = `${field.replace('_', ' ')} is required`;
      }
    });
    
    // National ID validation (assuming it should be numeric and exact length)
    if (formData.national_id && formData.national_id.length !== 16) {
      newErrors.national_id = 'National ID must be exactly 16 characters';
    }
    
    // Date of birth validation (not in future)
    if (formData.date_of_birth) {
      const today = new Date();
      const dob = new Date(formData.date_of_birth);
      if (dob > today) {
        newErrors.date_of_birth = 'Date of birth cannot be in the future';
      }
    }

    // Email validation
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation
    if (formData.phone_number && !/^\d{10}$/.test(formData.phone_number)) {
      newErrors.phone_number = 'Phone number must be 10 digits';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      const responseErrors = error.response?.data || {};
      if (typeof responseErrors === 'object') {
        setErrors(responseErrors);
      } else {
        setErrors({ general: 'An error occurred while saving' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-orange-400">
            {mode === 'create' ? t('addNewClient') : t('editClient')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <FontAwesomeIcon icon={faTimes} size="lg" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          {errors.general && (
            <div className="mb-4 p-3 bg-red-700 text-white rounded-md">
              {errors.general}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('firstName')} *
              </label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('middleName')}
              </label>
              <input
                type="text"
                name="middle_name"
                value={formData.middle_name || ''}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('lastName')} *
              </label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('Phone')} *
              </label>
              <input
                type="number"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                maxLength={10}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
                {errors.phone_number && <p className="text-red-500 text-xs mt-1">{errors.phone_number}</p>}
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('Email')} *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('gender')} *
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="male">{t('male')}</option>
                <option value="female">{t('female')}</option>
                <option value="other">{t('other')}</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('dateOfBirth')} *
              </label>
              <input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.date_of_birth && <p className="text-red-500 text-xs mt-1">{errors.date_of_birth}</p>}
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('maritalStatus')} *
              </label>
              <select
                name="marital_status"
                value={formData.marital_status}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="single">{t('single')}</option>
                <option value="married">{t('married')}</option>
                <option value="divorced">{t('divorced')}</option>
                <option value="widowed">{t('widowed')}</option>
              </select>
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('nationalId')} *
              </label>
              <input
                type="text"
                name="national_id"
                value={formData.national_id}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                disabled={mode === 'edit'} // National ID cannot be changed once created
              />
              {errors.national_id && <p className="text-red-500 text-xs mt-1">{errors.national_id}</p>}
            </div>
            
            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">
                {t('educationLevel')}
              </label>
              <select
                name="education_level"
                value={formData.education_level}
                onChange={handleChange}
                className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="none">{t('none')}</option>
                <option value="primary">{t('primary')}</option>
                <option value="secondary">{t('secondary')}</option>
                <option value="bachelor">{t('bachelor')}</option>
                <option value="master">{t('master')}</option>
                <option value="phd">{t('phd')}</option>
                <option value="other">{t('other')}</option>
              </select>
            </div>
          </div>
          
          <div className="mb-6">
            <h3 className="text-md font-semibold text-orange-400 mb-3 pb-2 border-b border-gray-700">
              {t('location')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Province Selection (Added as first selection) */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t('province')} *
                </label>
                <select
                  name="province"
                  value={formData.province}
                  onChange={handleChange}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">{t('selectProvince')}</option>
                  {allProvinces.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
                {errors.province && <p className="text-red-500 text-xs mt-1">{errors.province}</p>}
              </div>
              
              {/* District Selection */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t('district')} *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  disabled={!formData.province}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">{t('selectDistrict')}</option>
                  {allDistricts.map((district) => (
                    <option key={district.name} value={district.name}>
                      {district.name}
                    </option>
                  ))}
                </select>
                {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
              </div>
              
              {/* Sector Selection */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t('sector')} *
                </label>
                <select
                  name="sector"
                  value={formData.sector}
                  onChange={handleChange}
                  disabled={!formData.district}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">{t('selectSector')}</option>
                  {allSectors.map((sector) => (
                    <option key={sector.name} value={sector.name}>
                      {sector.name}
                    </option>
                  ))}
                </select>
                {errors.sector && <p className="text-red-500 text-xs mt-1">{errors.sector}</p>}
              </div>
              
              {/* Cell Selection */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t('cell')} *
                </label>
                <select
                  name="cell"
                  value={formData.cell}
                  onChange={handleChange}
                  disabled={!formData.sector}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">{t('selectCell')}</option>
                  {allCells.map((cell) => (
                    <option key={cell.name} value={cell.name}>
                      {cell.name}
                    </option>
                  ))}
                </select>
                {errors.cell && <p className="text-red-500 text-xs mt-1">{errors.cell}</p>}
              </div>
              
              {/* Village Selection */}
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">
                  {t('village')}
                </label>
                <select
                  name="village"
                  value={formData.village || ''}
                  onChange={handleChange}
                  disabled={!formData.cell}
                  className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="">{t('selectVillage')}</option>
                  {allVillages.map((village) => (
                    <option key={village.name} value={village.name}>
                      {village.name}
                    </option>
                  ))}
                </select>
              </div>
              
              {mode === 'edit' && (
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-2">
                    {t('status')}
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="active">{t('active')}</option>
                    <option value="inactive">{t('inactive')}</option>
                  </select>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-200"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200 flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t('saving')}
                </>
              ) : (
                mode === 'create' ? t('create') : t('update')
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Client Details Modal Component
const ClientDetailsModal = ({ isOpen, onClose, client }) => {
  const { t } = useTranslation();
  
  if (!isOpen || !client) return null;
  
  // Helper function to format dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  };
  
  // Get display values for dropdown fields
  const getGenderDisplay = (gender) => {
    const options = { male: t('male'), female: t('female'), other: t('other') };
    return options[gender] || gender;
  };
  
  const getMaritalStatusDisplay = (status) => {
    const options = { 
      single: t('single'), 
      married: t('married'), 
      divorced: t('divorced'), 
      widowed: t('widowed') 
    };
    return options[status] || status;
  };
  
  const getEducationLevelDisplay = (level) => {
    const options = {
      none: t('none'),
      primary: t('primary'),
      secondary: t('secondary'),
      bachelor: t('bachelor'),
      master: t('master'),
      phd: t('phd'),
      other: t('other')
    };
    return options[level] || level;
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-screen overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-orange-400">
            {t('clientDetails')}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <FontAwesomeIcon icon={faTimes} size="lg" />
          </button>
        </div>
        
        <div className="p-6">
          {/* Status badge */}
          <div className="mb-6 flex justify-center">
            <span className={`px-4 py-1 rounded-full text-sm font-medium ${
              client.status === 'active' ? 'bg-green-700 text-green-100' : 'bg-red-700 text-red-100'
            }`}>
              <FontAwesomeIcon icon={client.status === 'active' ? faCheckCircle : faTimes} className="mr-2" />
              {client.status === 'active' ? t('Active') : t('Inactive')}
            </span>
          </div>
          
          {/* Personal information section */}
          <div className="mb-6">
            <h3 className="text-md font-semibold text-orange-400 mb-3 pb-2 border-b border-gray-700 flex items-center">
              <FontAwesomeIcon icon={faIdCard} className="mr-2" />
              {t('Personal Information')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <p className="text-gray-400 text-sm">{t('FullName')}:</p>
                <p className="text-white">{`${client.first_name} ${client.middle_name ? client.middle_name + ' ' : ''}${client.last_name}`}</p>
                
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('National Id')}:</p>
                <p className="text-white">{client.national_id}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Gender')}:</p>
                <p className="text-white">{getGenderDisplay(client.gender)}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Date Of Birth')}:</p>
                <p className="text-white">{formatDate(client.date_of_birth)}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Marital Status')}:</p>
                <p className="text-white">{getMaritalStatusDisplay(client.marital_status)}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Education Level')}:</p>
                <p className="text-white">{getEducationLevelDisplay(client.education_level)}</p>
              </div>
            </div>
          </div>
          
          {/* Contact information section */}
          {client.user && (
            <div className="mb-6">
              <h3 className="text-md font-semibold text-orange-400 mb-3 pb-2 border-b border-gray-700 flex items-center">
                <FontAwesomeIcon icon={faPhone} className="mr-2" />
                {t('contactInformation')}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
                <div>
                  <p className="text-gray-400 text-sm">{t('Phone')}:</p>
                  <p className="text-white">{client.user.phone_number}</p>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm">{t('Email')}:</p>
                  <p className="text-white">{client.user.email || t('Not Available')}</p>
                </div>
              </div>
            </div>
          )}
          
          {/* Location information section */}
          <div className="mb-6">
            <h3 className="text-md font-semibold text-orange-400 mb-3 pb-2 border-b border-gray-700 flex items-center">
              <FontAwesomeIcon icon={faMapMarkerAlt} className="mr-2" />
              {t('Location Information')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <p className="text-gray-400 text-sm">{t('Province')}:</p>
                <p className="text-white">{client.province}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('District')}:</p>
                <p className="text-white">{client.district}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Sector')}:</p>
                <p className="text-white">{client.sector}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Cell')}:</p>
                <p className="text-white">{client.cell}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Village')}:</p>
                <p className="text-white">{client.village || t('notAvailable')}</p>
              </div>
            </div>
          </div>
          
          {/* System information section */}
          <div>
            <h3 className="text-md font-semibold text-orange-400 mb-3 pb-2 border-b border-gray-700 flex items-center">
              <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
              {t('system Information')}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
              <div>
                <p className="text-gray-400 text-sm">{t('Created At')}:</p>
                <p className="text-white">{formatDate(client.created_at)}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">{t('Updated At')}:</p>
                <p className="text-white">{formatDate(client.updated_at)}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6 border-t border-gray-700 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition duration-200"
          >
            {t('Close')}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Component
function Lawyer_Manage_clients() {
  const [clientData, setClientData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [clientsPerPage, setClientsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    province: '',
    district: '',
    sortField: 'created_at',
    sortDirection: 'desc'
  });
  
  // Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  
  const navigate = useNavigate();
  const BASE_URL = "http://127.0.0.1:8000/client/";
  const BASE_URL2 = "http://127.0.0.1:8000/case/";
  const COLORS = ['#FF6B6B', '#4ECDC4', '#FFD166', '#F9F871'];
  const token = localStorage.getItem("token");
  const { t } = useTranslation();

  const [allDistricts, setAllDistricts] = useState([]);
  const [allSectors, setAllSectors] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedSector, setSelectedSector] = useState("");

  const [allCells, setAllCells] = useState([]);
  const [selectedCell, setSelectedCell] = useState("");
  const [allVillages, setAllVillages] = useState([]);
  const [selectedVillage, setSelectedVillage] = useState("");

  // Populate districts on component mount
  useEffect(() => {
    const districts = getAllDistricts();
    setAllDistricts(districts);
  }, []);

  // Update sectors when district changes
  useEffect(() => {
    if (selectedDistrict) {
      const sectorsForDistrict = getSectorsForDistrict(selectedDistrict);
      setAllSectors(sectorsForDistrict);
      // Reset subsequent selections when district changes
      setSelectedSector("");
      setAllCells([]);
      setSelectedCell("");
      setAllVillages([]);
      setSelectedVillage("");
    }
  }, [selectedDistrict]);

  // Update cells when sector changes
  useEffect(() => {
    if (selectedSector) {
      const cellsForSector = getCellsForSector(selectedDistrict, selectedSector);
      setAllCells(cellsForSector);
      // Reset subsequent selections when sector changes
      setSelectedCell("");
      setAllVillages([]);
      setSelectedVillage("");
    }
  }, [selectedSector, selectedDistrict]);

  // Update villages when cell changes
  useEffect(() => {
    if (selectedCell) {
      const villagesForCell = getVillagesForCell(selectedDistrict, selectedSector, selectedCell);
      setAllVillages(villagesForCell);
      // Reset village selection when cell changes
      setSelectedVillage("");
    }
  }, [selectedCell, selectedSector, selectedDistrict]);

  // Get all districts from provinces
  const getAllDistricts = () => {
    const districts = mapData.provinces.flatMap((province) =>
      province.districts.map((district) => ({
        name: district.name,
        provinceName: province.province,
      }))
    );
    return districts;
  };

  // Get sectors for a specific district
  const getSectorsForDistrict = (districtName) => {
    const allSectorsData = mapData.provinces.flatMap((province) =>
      province.districts
        .filter((district) => district.name === districtName)
        .flatMap((district) =>
          district.sectors.map((sector) => ({
            name: sector.name,
            districtName: district.name,
            provinceName: province.province,
          }))
        )
    );
    return allSectorsData;
  };

  // Get cells for a specific sector
  const getCellsForSector = (districtName, sectorName) => {
    const allCellsData = mapData.provinces.flatMap((province) =>
      province.districts
        .filter((district) => district.name === districtName)
        .flatMap((district) =>
          district.sectors
            .filter((sector) => sector.name === sectorName)
            .flatMap((sector) =>
              sector.cells.map((cell) => ({
                name: cell.name,
                sectorName: sector.name,
                districtName: district.name,
                provinceName: province.province,
              }))
            )
        )
    );
    return allCellsData;
  };

  // Get villages for a specific cell
  const getVillagesForCell = (districtName, sectorName, cellName) => {
    const allVillagesData = mapData.provinces.flatMap((province) =>
      province.districts
        .filter((district) => district.name === districtName)
        .flatMap((district) =>
          district.sectors
            .filter((sector) => sector.name === sectorName)
            .flatMap((sector) =>
              sector.cells
                .filter((cell) => cell.name === cellName)
                .flatMap((cell) =>
                  cell.villages.map((village) => ({
                    name: village,
                    cellName: cell.name,
                    sectorName: sector.name,
                    districtName: district.name,
                    provinceName: province.province,
                  }))
                )
            )
        )
    );
    return allVillagesData;
  };

  // District change handler
  const handleDistrictChange = (e) => {
    setSelectedDistrict(e.target.value);
  };

  // Sector change handler
  const handleSectorChange = (e) => {
    setSelectedSector(e.target.value);
  };

  // Cell change handler
  const handleCellChange = (e) => {
    setSelectedCell(e.target.value);
  };

  // Village change handler
  const handleVillageChange = (e) => {
    setSelectedVillage(e.target.value);
  };





  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetch();
  }, [navigate]);

  const handleFetch = async () => {
    try {
      const res = await axios.get(`${BASE_URL2}lawyer/partner-clients/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClientData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching clients:", err);
      setMessage(t("errorFetchingClients"));
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t("deleteClientConfirm"))) return;
    try {
      await axios.delete(`${BASE_URL}delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage(t("clientDeletedSuccessfully"));
      setMessageType("success");
    } catch (err) {
      console.error("Error deleting client:", err);
      setMessage(t("errorDeletingClient"));
      setMessageType("error");
    }
  };

  const handleCreateClient = async (formData) => {
    try {
      await axios.post(`${BASE_URL}create/`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage(t("clientCreatedSuccessfully"));
      setMessageType("success");
      return true;
    } catch (err) {
      console.error("Error creating client:", err);
      setMessage(t("errorCreatingClient"));
      setMessageType("error");
      throw err;
    }
  };

  const handleUpdateClient = async (formData) => {
    try {
      await axios.put(`${BASE_URL}update/${selectedClient.id}/`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage(t("clientUpdatedSuccessfully"));
      setMessageType("success");
      return true;
    } catch (err) {
      console.error("Error updating client:", err);
      setMessage(t("errorUpdatingClient"));
      setMessageType("error");
      throw err;
    }
  };

  const openDetailsModal = (client) => {
    setSelectedClient(client);
    setDetailsModalOpen(true);
  };

  const openEditModal = (client) => {
    setSelectedClient(client);
    setEditModalOpen(true);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    setFilters(prev => ({
      ...prev,
      sortField: field,
      sortDirection: prev.sortField === field && prev.sortDirection === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.setTextColor(33, 33, 33);
    doc.text(t("clientsList"), 15, 15);
    
    // Add export date
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`${t("exportedOn")}: ${new Date().toLocaleString()}`, 15, 22);
    
    // Define table columns
    const tableColumn = [t("fullName"), t("gender"), t("nationalId"), t("province"), t("district"), t("status")];
    
    // Define table rows
    const tableRows = filteredClients.map((client) => [
      `${client.first_name} ${client.middle_name ? client.middle_name + ' ' : ''}${client.last_name}`,
      t(client.gender),
      client.national_id,
      client.province,
      client.district,
      t(client.status)
    ]);
    
    // Generate table
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      headStyles: { fillColor: [243, 156, 18], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [245, 245, 245] },
      theme: "grid"
    });
    
    // Save PDF
    doc.save(`clients_list_${new Date().toISOString().slice(0, 10)}.pdf`);
    setDownloadMenuVisible(false);
  };

  const handleExportExcel = () => {
    // Prepare data
    const excelData = filteredClients.map((client) => ({
      [t("firstName")]: client.first_name,
      [t("middleName")]: client.middle_name || "",
      [t("lastName")]: client.last_name,
      [t("gender")]: t(client.gender),
      [t("dateOfBirth")]: client.date_of_birth,
      [t("nationalId")]: client.national_id,
      [t("maritalStatus")]: t(client.marital_status),
      [t("educationLevel")]: t(client.education_level),
      [t("province")]: client.province,
      [t("district")]: client.district,
      [t("sector")]: client.sector,
      [t("cell")]: client.cell,
      [t("village")]: client.village || "",
      [t("status")]: t(client.status),
      [t("createdAt")]: new Date(client.created_at).toLocaleString()
    }));
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Clients");
    
    // Generate Excel file
    XLSX.writeFile(wb, `clients_list_${new Date().toISOString().slice(0, 10)}.xlsx`);
    setDownloadMenuVisible(false);
  };

  // Prepare data for the summary cards
  const summaryData = useMemo(() => {
    return {
      totalClients: clientData?.length || 0,
      activeClients: clientData?.filter(client => client.status === 'active')?.length || 0,
      inactiveClients: clientData?.filter(client => client.status === 'inactive')?.length || 0,
      maleFemaleRatio: {
        male: clientData?.filter(client => client.gender === 'male')?.length || 0,
        female: clientData?.filter(client => client.gender === 'female')?.length || 0,
        other: clientData?.filter(client => client.gender === 'other')?.length || 0
      }
    };
  }, [clientData]);

  // Prepare data for charts
  const chartData = useMemo(() => {
    // Count clients by province
    const provinceData = {};
    clientData?.forEach(client => {
      const province = client.province;
      provinceData[province] = (provinceData[province] || 0) + 1;
    });
    
    // Transform to array format for Recharts
    const provinceChartData = Object.keys(provinceData).map(province => ({
      name: province,
      count: provinceData[province]
    }));
    
    // Count clients by education level
    const educationData = {};
    clientData?.forEach(client => {
      const level = client.education_level;
      educationData[level] = (educationData[level] || 0) + 1;
    });
    
    // Transform to array format for Recharts
    const educationChartData = Object.keys(educationData).map(level => ({
      name: t(level),
      count: educationData[level]
    }));
    
    // Count clients by gender for pie chart
    const genderData = [
      { name: t('male'), value: summaryData.maleFemaleRatio.male },
      { name: t('female'), value: summaryData.maleFemaleRatio.female },
      { name: t('other'), value: summaryData.maleFemaleRatio.other }
    ].filter(item => item.value > 0);

    return {
      provinceData: provinceChartData,
      educationData: educationChartData,
      genderData
    };
  }, [clientData, summaryData, t]);

  // Filter clients based on search query and filters
  const filteredClients = useMemo(() => {
    return clientData.filter(client => {
      // Search filter
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        `${client.first_name} ${client.middle_name || ''} ${client.last_name}`.toLowerCase().includes(searchLower) ||
        client.national_id.toLowerCase().includes(searchLower) ||
        client.province.toLowerCase().includes(searchLower) ||
        client.district.toLowerCase().includes(searchLower);
      
      // Status filter
      const matchesStatus = filters.status ? client.status === filters.status : true;
      
      // Location filters
      const matchesProvince = filters.province ? client.province.toLowerCase().includes(filters.province.toLowerCase()) : true;
      const matchesDistrict = filters.district ? client.district.toLowerCase().includes(filters.district.toLowerCase()) : true;
      
      return matchesSearch && matchesStatus && matchesProvince && matchesDistrict;
    }).sort((a, b) => {
      const field = filters.sortField;
      const direction = filters.sortDirection === 'asc' ? 1 : -1;
      
      // Handle different field types
      if (field === 'name') {
        return direction * (`${a.first_name} ${a.last_name}`).localeCompare(`${b.first_name} ${b.last_name}`);
      } else if (field === 'created_at') {
        return direction * (new Date(a.created_at) - new Date(b.created_at));
      } else {
        // Default sort
        return direction * (a[field] ? a[field].toString() : '').localeCompare(b[field] ? b[field].toString() : '');
      }
    });
  }, [clientData, searchQuery, filters]);

  // Pagination
  const indexOfLastClient = currentPage * clientsPerPage;
  const indexOfFirstClient = indexOfLastClient - clientsPerPage;
  const currentClients = filteredClients.slice(indexOfFirstClient, indexOfLastClient);
  const totalPages = Math.ceil(filteredClients.length / clientsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Handle message timeout
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <ErrorBoundary>
      <div className="bg-gray-900 text-white min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-orange-400 mb-1">{t("clientManagement")}</h1>
              <p className="text-gray-400">{t("manageAndTrackClients")}</p>
            </div>
            <div className="flex items-center mt-4 md:mt-0">
              <button
                onClick={() => setCreateModalOpen(true)}
                className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-md flex items-center transition duration-200"
              >
                <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
                {t("addNewClient")}
              </button>
            </div>
          </div>

          {/* Status Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-md ${
              messageType === "success" ? "bg-green-700 text-green-100" : "bg-red-700 text-red-100"
            } flex justify-between items-center`}>
              <p>{message}</p>
              <button onClick={() => setMessage("")} className="text-white">
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
          )}

          {/* Dashboard Summary Cards */}
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard 
              icon={faUsers} 
              title="totalClients" 
              value={summaryData.totalClients} 
              bgColor="bg-gray-800" 
              textColor="text-blue-400" 
            />
            <SummaryCard 
              icon={faUserCheck} 
              title="activeClients" 
              value={summaryData.activeClients} 
              bgColor="bg-gray-800" 
              textColor="text-green-400" 
            />
            <SummaryCard 
              icon={faTimes} 
              title="inactiveClients" 
              value={summaryData.inactiveClients} 
              bgColor="bg-gray-800" 
              textColor="text-red-400" 
            />
            <SummaryCard 
              icon={faChartPie} 
              title="genderRatio" 
              value={`${summaryData.maleFemaleRatio.male}:${summaryData.maleFemaleRatio.female}`} 
              bgColor="bg-gray-800" 
              textColor="text-purple-400" 
            />
          </div>

          {/* Charts Section */}
          <div className="mb-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gender Distribution Pie Chart */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold text-orange-400 mb-4">{t("Gender Distribution")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData.genderData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      nameKey="name"
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    >
                      {chartData.genderData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, t("clients")]} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Education Level Bar Chart */}
            <div className="bg-gray-800 rounded-lg shadow-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold text-orange-400 mb-4">{t("Education Level Distribution")}</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData.educationData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="name" tick={{ fill: '#ccc' }} />
                    <YAxis tick={{ fill: '#ccc' }} />
                    <Tooltip 
                      formatter={(value) => [value, t("clients")]}
                      contentStyle={{ backgroundColor: '#333', borderColor: '#555' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="count" stroke="#FF6B6B" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Search and Filter Section */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder={t("Search Clients")}
                value={searchQuery}
                onChange={handleSearch}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 pl-10 pr-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <FontAwesomeIcon 
                icon={faSearch} 
                className="absolute top-3 left-3 text-gray-400" 
              />
            </div>
            
            <div className="relative">
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 pl-10 pr-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none"
              >
                <option value="">{t("All Statuses")}</option>
                <option value="active">{t("Active")}</option>
                <option value="inactive">{t("Inactive")}</option>
              </select>
              <FontAwesomeIcon 
                icon={faFilter} 
                className="absolute top-3 left-3 text-gray-400" 
              />
            </div>
            
            <div className="relative">
              <input
                type="text"
                name="province"
                placeholder={t("Filter By Province")}
                value={filters.province}
                onChange={handleFilterChange}
                className="w-full bg-gray-700 border border-gray-600 text-white py-2 pl-10 pr-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <FontAwesomeIcon 
                icon={faMapMarkerAlt} 
                className="absolute top-3 left-3 text-gray-400" 
              />
            </div>
            
            <div className="relative">
              <div className="flex items-center">
                <select
                  value={clientsPerPage}
                  onChange={(e) => {
                    setClientsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full bg-gray-700 border border-gray-600 text-white py-2 pl-10 pr-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none"
                >
                  <option value={5}>5 {t("Per Page")}</option>
                  <option value={10}>10 {t("Per Page")}</option>
                  <option value={25}>25 {t("Per Page")}</option>
                  <option value={50}>50 {t("Per Page")}</option>
                </select>
                <FontAwesomeIcon 
                  icon={filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown} 
                  className="absolute top-3 left-3 text-gray-400" 
                />
              </div>
            </div>
          </div>

          {/* Export Button */}
          <div className="mb-6 flex justify-end">
            <div className="relative">
              <button
                onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
                className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-md flex items-center transition duration-200"
              >
                <FontAwesomeIcon icon={faDownload} className="mr-2" />
                {t("Export")}
              </button>
              
              {downloadMenuVisible && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg z-10 border border-gray-700">
                  <button
                    onClick={handleExportPDF}
                    className="block w-full text-left px-4 py-2 text-white hover:bg-gray-700 transition duration-150"
                  >
                    {t("exportAsPDF")}
                  </button>
                  <button
                    onClick={handleExportExcel}
                    className="block w-full text-left px-4 py-2 text-white hover:bg-gray-700 transition duration-150"
                  >
                    {t("Export As Excel")}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Clients Table */}
          <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 overflow-hidden mb-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('name')}>
                      <div className="flex items-center">
                        {t("FullName")}
                        {filters.sortField === 'name' && (
                          <FontAwesomeIcon 
                            icon={filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown} 
                            className="ml-1 text-orange-400" 
                            size="sm" 
                          />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("National Id")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("Gender")}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('province')}>
                      <div className="flex items-center">
                        {t("Province")}
                        {filters.sortField === 'province' && (
                          <FontAwesomeIcon 
                            icon={filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown} 
                            className="ml-1 text-orange-400" 
                            size="sm" 
                          />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('created_at')}>
                      <div className="flex items-center">
                        {t("Created At")}
                        {filters.sortField === 'created_at' && (
                          <FontAwesomeIcon 
                            icon={filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown} 
                            className="ml-1 text-orange-400" 
                            size="sm" 
                          />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("Status")}
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                      {t("Actions")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {currentClients.length > 0 ? (
                    currentClients.map((client) => (
                      <tr key={client.id} className="hover:bg-gray-700">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-gray-600 rounded-full flex items-center justify-center">
                              <FontAwesomeIcon icon={faUser} className="text-gray-300" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-white">
                                {`${client.first_name} ${client.middle_name ? client.middle_name + ' ' : ''}${client.last_name}`}
                              </div>
                              {client.user && (
                                <div className="text-sm text-gray-400">
                                  {client.user.phone_number}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {client.national_id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {t(client.gender)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {client.province}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                          {new Date(client.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            client.status === 'active' ? 'bg-green-900 text-green-100' : 'bg-red-900 text-red-100'
                          }`}>
                            {t(client.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => openDetailsModal(client)}
                            className="text-blue-400 hover:text-blue-300 mr-3"
                            title={t("viewDetails")}
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </button>
                          <button
                            onClick={() => openEditModal(client)}
                            className="text-yellow-400 hover:text-yellow-300 mr-3"
                            title={t("edit")}
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          {/* <button
                            onClick={() => handleDelete(client.id)}
                            className="text-red-400 hover:text-red-300"
                            title={t("delete")}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button> */}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 text-center text-gray-400">
                        {filteredClients.length === 0 && clientData.length > 0 
                          ? t("No Clients Match Search") 
                          : t("No Clients Found")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {filteredClients.length > 0 && (
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-400">
                {t("Showing")} {indexOfFirstClient + 1} {t("to")} {Math.min(indexOfLastClient, filteredClients.length)} {t("of")} {filteredClients.length} {t("clients")}
              </div>
              <div className="flex space-x-1">
                <button
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-md ${
                    currentPage === 1
                      ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                      : "bg-gray-700 text-white hover:bg-gray-600"
                  }`}
                >
                  {t("previous")}
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Show 5 pages around current page
                  let pageToShow;
                  if (totalPages <= 5) {
                    pageToShow = i + 1;
                  } else if (currentPage <= 3) {
                    pageToShow = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageToShow = totalPages - 4 + i;
                  } else {
                    pageToShow = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageToShow}
                      onClick={() => paginate(pageToShow)}
                      className={`px-3 py-1 rounded-md ${
                        currentPage === pageToShow
                          ? "bg-orange-600 text-white"
                          : "bg-gray-700 text-white hover:bg-gray-600"
                      }`}
                    >
                      {pageToShow}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-md ${
                    currentPage === totalPages
                      ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                      : "bg-gray-700 text-white hover:bg-gray-600"
                  }`}
                >
                  {t("next")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ClientModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSave={handleCreateClient}
        mode="create"
      />
      
      <ClientModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        client={selectedClient}
        onSave={handleUpdateClient}
        mode="edit"
      />
      
      <ClientDetailsModal
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        client={selectedClient}
        />
    </ErrorBoundary>
  );
}

export default Lawyer_Manage_clients;