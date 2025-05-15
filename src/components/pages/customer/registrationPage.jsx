/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Home,
  ArrowLeft,
  Calendar,
  User,
  MapPin,
  BookOpen,
  IdCard,
} from "lucide-react";
import loginImage from "../../../assets/pictures/legal2.jpeg";
import { useTranslation } from "react-i18next";
import mapData from "../../mapData/rwandaStructure.json";

const Client_Register_Page = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});

  // Location selection states
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [cells, setCells] = useState([]);
  const [villages, setVillages] = useState([]);

  useEffect(() => {
    // Get all provinces from the mapData
    if (mapData && mapData.provinces) {
      setProvinces(mapData.provinces); // Store the whole province objects
    }
  }, []);

  // Add these handler functions for location selection
  const handleProvinceChange = (e) => {
    const provinceName = e.target.value;
    setFormData({
      ...formData,
      province: provinceName,
      district: "",
      sector: "",
      cell: "",
      village: "",
    });

    // Change this line to use 'province' instead of 'name'
    const selectedProvince = mapData.provinces.find(
      (p) => p.province === provinceName
    );

    if (selectedProvince && selectedProvince.districts) {
      setDistricts(selectedProvince.districts.map((district) => district.name));
    } else {
      setDistricts([]);
    }

    setSectors([]);
    setCells([]);
    setVillages([]);
  };
  const handleDistrictChange = (e) => {
    const districtName = e.target.value;
    setFormData({
      ...formData,
      district: districtName,
      sector: "",
      cell: "",
      village: "",
    });

    const selectedProvince = mapData.provinces.find(
      (p) => p.province === formData.province
    );

    if (selectedProvince) {
      const selectedDistrict = selectedProvince.districts.find(
        (d) => d.name === districtName
      );
      if (selectedDistrict && selectedDistrict.sectors) {
        setSectors(selectedDistrict.sectors.map((sector) => sector.name));
      } else {
        setSectors([]);
      }
    }

    setCells([]);
    setVillages([]);
  };

  const handleSectorChange = (e) => {
    const sectorName = e.target.value;
    setFormData({
      ...formData,
      sector: sectorName,
      cell: "",
      village: "",
    });

    // Find the selected sector and get its cells
    const selectedProvince = mapData.provinces.find(
      (p) => p.province === formData.province // Changed from p.name to p.province
    );

    if (selectedProvince) {
      const selectedDistrict = selectedProvince.districts.find(
        (d) => d.name === formData.district
      );

      if (selectedDistrict) {
        const selectedSector = selectedDistrict.sectors.find(
          (s) => s.name === sectorName
        );

        if (selectedSector && selectedSector.cells) {
          setCells(selectedSector.cells.map((cell) => cell.name));
        } else {
          setCells([]);
        }
      }
    }

    setVillages([]);
  };

  const handleCellChange = (e) => {
    const cellName = e.target.value;
    setFormData({
      ...formData,
      cell: cellName,
      village: "",
    });

    // Find the selected cell and get its villages
    const selectedProvince = mapData.provinces.find(
      (p) => p.province === formData.province // Changed from p.name to p.province
    );

    if (selectedProvince) {
      const selectedDistrict = selectedProvince.districts.find(
        (d) => d.name === formData.district
      );

      if (selectedDistrict) {
        const selectedSector = selectedDistrict.sectors.find(
          (s) => s.name === formData.sector
        );

        if (selectedSector) {
          const selectedCell = selectedSector.cells.find(
            (c) => c.name === cellName
          );

          if (selectedCell && selectedCell.villages) {
            setVillages(selectedCell.villages);
          } else {
            setVillages([]);
          }
        }
      }
    }
  };

  const handleVillageChange = (e) => {
    setFormData({
      ...formData,
      village: e.target.value,
    });
  };

  const [formData, setFormData] = useState({
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    marital_status: "",
    province: "",
    district: "",
    sector: "",
    cell: "",
    village: "",
    education_level: "",
    national_id: "",
  });

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
    }
  }, [navigate]);

  const calculateAge = (birthDate) => {
  const today = new Date();
  const dob = new Date(birthDate);
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  // Adjust age if birthday hasn't occurred yet this year
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age;
};

  const validateFields = () => {
    const newErrors = {};

    // Validate required fields
    if (!formData.first_name.trim()) {
      newErrors.first_name = t("firstNameRequired");
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = t("lastNameRequired");
    }

    if (!formData.gender) {
      newErrors.gender = t("genderRequired");
    }

    if (!formData.date_of_birth) {
  newErrors.date_of_birth = t("dateOfBirthRequired");
} else {
  // Check if date is not in the future
  const currentDate = new Date();
  const selectedDate = new Date(formData.date_of_birth);
  if (selectedDate > currentDate) {
    newErrors.date_of_birth = t("dateOfBirthFuture");
  } else {
    // Check if age is at least 16
    const age = calculateAge(formData.date_of_birth);
    if (age < 16) {
      newErrors.date_of_birth = t("Must be at least 16 years old")
    }
  }
}

    if (!formData.marital_status) {
      newErrors.marital_status = t("maritalStatusRequired");
    }

    if (!formData.province.trim()) {
      newErrors.province = t("provinceRequired");
    }

    if (!formData.district.trim()) {
      newErrors.district = t("districtRequired");
    }

    if (!formData.sector.trim()) {
      newErrors.sector = t("sectorRequired");
    }

    if (!formData.cell.trim()) {
      newErrors.cell = t("cellRequired");
    }

    if (!formData.education_level) {
      newErrors.education_level = t("educationLevelRequired");
    }

    if (!formData.national_id.trim()) {
      newErrors.national_id = t("nationalIdRequired");
    } else if (!/^\d{16}$/.test(formData.national_id)) {
      newErrors.national_id = t("nationalIdInvalid");
    }

    

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateFields();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await axios.post(
        "http://127.0.0.1:8000/client/create/",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 201) {
        setMessage(t("clientRegistrationSuccess"));
        setTimeout(() => navigate("/customer"), 2000);
      }
    } catch (error) {
      console.error("Registration error:", error);

      if (error.response?.data) {
        const backendErrors = error.response.data;
        const errorMessages = {};

        // Process field-specific errors
        Object.keys(backendErrors).forEach((key) => {
          if (key !== "error") {
            errorMessages[key] = Array.isArray(backendErrors[key])
              ? backendErrors[key].join(" ")
              : backendErrors[key];
          }
        });

        // Set general form error if present
        if (backendErrors.error) {
          errorMessages.form = backendErrors.error;
        }

        setErrors((prev) => ({
          ...prev,
          ...errorMessages,
          form: errorMessages.form || backendErrors.detail || t("generalError"),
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

  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <section className="bg-gray-800 min-h-screen flex items-center justify-center px-4 py-16">
      {/* Background overlay with image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${loginImage})` }}
      ></div>

      <div className="container mx-auto max-w-3xl z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            {t("completeYourProfile")}
          </h2>
          <p className="text-gray-300">{t("profileRegistrationDescription")}</p>
        </div>

        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <div className="p-6 bg-orange-600 text-white">
            <h3 className="text-xl font-semibold">{t("clientRegistration")}</h3>
            <p className="text-gray-100 mt-1">{t("fillDetails")}</p>
          </div>

          <form className="p-6" onSubmit={handleSubmit}>
            {errors.form && (
              <div className="mb-5 p-3 rounded bg-orange-900 text-orange-100">
                {errors.form}
              </div>
            )}

            {message && (
              <div className="mb-5 p-3 rounded bg-green-900 text-green-100">
                {message}
              </div>
            )}

            {/* Personal Information Section */}
            <div className="mb-6">
              <h4 className="text-lg font-medium text-orange-400 mb-4">
                {t("personalInformation")}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* First Name */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("firstName")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder={t("firstNamePlaceholder")}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    />
                  </div>
                  {errors.first_name && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.first_name}
                    </p>
                  )}
                </div>

                {/* Middle Name */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("middleName")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="middle_name"
                      value={formData.middle_name}
                      onChange={handleChange}
                      placeholder={t("middleNamePlaceholder")}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                </div>

                {/* Last Name */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("lastName")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder={t("lastNamePlaceholder")}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    />
                  </div>
                  {errors.last_name && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.last_name}
                    </p>
                  )}
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("gender")}
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    required
                  >
                    <option value="">{t("selectGender")}</option>
                    <option value="male">{t("male")}</option>
                    <option value="female">{t("female")}</option>
                    <option value="other">{t("other")}</option>
                  </select>
                  {errors.gender && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.gender}
                    </p>
                  )}
                </div>

                {/* Date of Birth */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("dateOfBirth")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    />
                  </div>
                  {errors.date_of_birth && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.date_of_birth}
                    </p>
                  )}
                </div>

                {/* Marital Status */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("maritalStatus")}
                  </label>
                  <select
                    name="marital_status"
                    value={formData.marital_status}
                    onChange={handleChange}
                    className="w-full p-3 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                    required
                  >
                    <option value="">{t("selectMaritalStatus")}</option>
                    <option value="single">{t("single")}</option>
                    <option value="married">{t("married")}</option>
                    <option value="divorced">{t("divorced")}</option>
                    <option value="widowed">{t("widowed")}</option>
                  </select>
                  {errors.marital_status && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.marital_status}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Location Information Section */}
            <div className="mb-6">
              <h4 className="text-lg font-medium text-orange-400 mb-4">
                {t("locationInformation")}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Province */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("province")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="province"
                      value={formData.province}
                      onChange={handleProvinceChange}
                      className="w-full p-3 pl-10 bg-gray-800 border rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    >
                      <option value="" className="text-gray-300 bg-gray-800">
                        {t("selectProvince")}
                      </option>
                      {provinces.map((provinceObj, index) => (
                        <option
                          key={index}
                          value={provinceObj.province}
                          className="text-gray-300 bg-gray-800 hover:bg-gray-700"
                        >
                          {provinceObj.province}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.province && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.province}
                    </p>
                  )}
                </div>

                {/* District */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("district")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleDistrictChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                      disabled={!formData.province}
                    >
                      <option value="">{t("selectDistrict")}</option>
                      {districts.map((district, index) => (
                        <option key={index} value={district}>
                          {district}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.district && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.district}
                    </p>
                  )}
                </div>

                {/* Sector */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("sector")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="sector"
                      value={formData.sector}
                      onChange={handleSectorChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                      disabled={!formData.district}
                    >
                      <option value="">{t("selectSector")}</option>
                      {sectors.map((sector, index) => (
                        <option key={index} value={sector}>
                          {sector}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.sector && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.sector}
                    </p>
                  )}
                </div>

                {/* Cell */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("cell")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="cell"
                      value={formData.cell}
                      onChange={handleCellChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                      disabled={!formData.sector}
                    >
                      <option value="">{t("selectCell")}</option>
                      {cells.map((cell, index) => (
                        <option key={index} value={cell}>
                          {cell}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.cell && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.cell}
                    </p>
                  )}
                </div>

                {/* Village */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("village")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="village"
                      value={formData.village}
                      onChange={handleVillageChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      disabled={!formData.cell}
                    >
                      <option value="">{t("selectVillage")}</option>
                      {villages.map((village, index) => (
                        <option key={index} value={village}>
                          {village}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information Section */}
            <div className="mb-6">
              <h4 className="text-lg font-medium text-orange-400 mb-4">
                {t("additionalInformation")}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Education Level */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("educationLevel")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <BookOpen className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      name="education_level"
                      value={formData.education_level}
                      onChange={handleChange}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    >
                      <option value="">{t("selectEducationLevel")}</option>
                      <option value="none">{t("none")}</option>
                      <option value="primary">{t("primary")}</option>
                      <option value="secondary">{t("secondary")}</option>
                      <option value="bachelor">{t("bachelor")}</option>
                      <option value="master">{t("master")}</option>
                      <option value="phd">{t("phd")}</option>
                      <option value="other">{t("other")}</option>
                    </select>
                  </div>
                  {errors.education_level && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.education_level}
                    </p>
                  )}
                </div>

                {/* National ID */}
                <div>
                  <label className="block text-gray-300 mb-2 font-medium">
                    {t("nationalId")}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <IdCard className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="national_id"
                      value={formData.national_id}
                      onChange={handleChange}
                      placeholder={t("nationalIdPlaceholder")}
                      className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600"
                      required
                    />
                  </div>
                  {errors.national_id && (
                    <p className="mt-1 text-orange-400 text-sm">
                      {errors.national_id}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full p-3 bg-orange-600 text-white rounded-md hover:bg-black transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center gap-2 mt-6"
            >
              {loading ? (
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                t("Save")
              )}
            </button>

            <button
              onClick={handleLogout}
              className="w-full p-3 bg-black text-white rounded-md hover:bg-orange-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 flex items-center justify-center gap-2 mt-6"
            >
              {t("Logout")}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Client_Register_Page;
