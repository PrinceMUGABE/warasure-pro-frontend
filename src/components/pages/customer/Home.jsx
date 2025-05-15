/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faDownload,
  faSearch,
  faUser,
  faFilter,
  faPlus,
  faCheckCircle,
  faTimesCircle,
  faTimes,
  faUpload,
  faSpinner,
  faEye,
  faChevronLeft,
  faChevronRight,
  faFile,
  faFileExcel,
  faFileCsv,
  faIdCard,
  faIdBadge,
  faGavel,
  faUniversity,
  faBriefcase,
  faUserTie,
  faMapMarkerAlt,
  faEnvelope,
  faPhone,
  faBalanceScale,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    const { t } = this.props;
    if (this.state.hasError) {
      return (
        <div className="p-4 text-orange-100 bg-orange-900 rounded-lg">
          <h3 className="font-semibold">{t('error.somethingWentWrong')}</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
          >
            {t('common.refreshPage')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Customer_Access_Lawyers() {
  const [lawyersData, setLawyersData] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lawyersPerPage, setLawyersPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCreateCaseModalOpen, setIsCreateCaseModalOpen] = useState(false);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    specializations: [],
    gender: "",
    sortBy: "",
    sortOrder: "asc",
  });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const { t } = useTranslation();

  const navigate = useNavigate();
  const BASE_URL = "http://127.0.0.1:8000/lawyer/";
  const SPECIALIZATION_URL = "http://127.0.0.1:8000/specialization/specializations/";
  const CASE_URL = "http://127.0.0.1:8000/case/create/";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData
      ? JSON.parse(storedUserData).access_token
      : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetchLawyers();
    handleFetchSpecializations();
  }, [navigate]);

  const handleFetchLawyers = async () => {
    try {
      const res = await axios.get(`${BASE_URL}lawyers/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const lawyers = res.data.data || [];
      setLawyersData(lawyers);
    } catch (err) {
      console.error("Error fetching lawyers:", err);
      setMessage(t('error.fetchLawyers'));
      setMessageType("error");
    }
  };

  const handleFetchSpecializations = async () => {
    try {
      const res = await axios.get(SPECIALIZATION_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const specializationsData = Array.isArray(res.data)
        ? res.data
        : res.data.data || [];
      setSpecializations(specializationsData);
    } catch (err) {
      console.error("Error fetching specializations:", err);
      setMessage(t('error.fetchSpecializations'));
      setMessageType("error");
    }
  };

  const filteredData = useMemo(() => {
    return lawyersData.filter((lawyer) => {
      const statusMatch = lawyer.status === "accepted";
      const availabilityMatch = lawyer.availability_status === "active";
      
      const nameMatch = [lawyer.first_name, lawyer.middle_name, lawyer.last_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const specializationsMatch =
        filters.specializations.length === 0 ||
        filters.specializations.some((specialization) =>
          lawyer.specializations.some((spec) => spec.id === specialization)
        );

      return (
        statusMatch &&
        availabilityMatch &&
        nameMatch &&
        specializationsMatch
      );
    });
  }, [lawyersData, searchQuery, filters]);

  const currentLawyers = useMemo(() => {
    const startIndex = (currentPage - 1) * lawyersPerPage;
    return filteredData.slice(startIndex, startIndex + lawyersPerPage);
  }, [filteredData, currentPage, lawyersPerPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredData.length / lawyersPerPage);
  }, [filteredData, lawyersPerPage]);

  const renderLawyerCards = () => {
    if (currentLawyers.length === 0) {
      return (
        <div className="col-span-full text-center py-12">
          <div className="text-gray-400 text-lg">
            {t('lawyers.noLawyersFound')}
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {currentLawyers.map((lawyer) => (
          <div
            key={lawyer.id}
            className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-700"
          >
            <div className="p-6">
              <div className="flex flex-col items-center mb-4">
                <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center mb-3">
                  <FontAwesomeIcon
                    icon={faUserTie}
                    className="text-3xl text-gray-400"
                  />
                </div>
                <h3 className="text-xl font-bold text-white text-center">
                  {lawyer.first_name} {lawyer.last_name}
                </h3>
                <p className="text-gray-400 text-sm text-center mt-1">
                  {lawyer.bio || t('lawyers.defaultBio')}
                </p>
              </div>

              <div className="flex justify-center mt-4">
                <button
                  onClick={() => {
                    setSelectedLawyer(lawyer);
                    setIsViewModalOpen(true);
                  }}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md transition-colors duration-300 flex items-center"
                >
                  <FontAwesomeIcon icon={faEye} className="mr-2" />
                  {t('common.viewProfile')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderLawyerDetailsModal = () => {
    if (!selectedLawyer) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-gray-900 rounded-lg w-full max-w-lg p-6 border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-orange-500">{t('lawyers.lawyerDetails')}</h2>
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col items-center mb-4">
              <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center mb-3">
                <FontAwesomeIcon
                  icon={faUserTie}
                  className="text-4xl text-gray-400"
                />
              </div>
              <h3 className="text-xl font-bold text-white text-center">
                {selectedLawyer.first_name} {selectedLawyer.last_name}
              </h3>
              <p className="text-gray-400 text-sm text-center mt-1">
                {selectedLawyer.bio || t('lawyers.defaultBio')}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start">
                <FontAwesomeIcon
                  icon={faBalanceScale}
                  className="text-orange-500 mt-1 mr-3"
                />
                <div>
                  <p className="text-gray-400 text-sm">{t('lawyers.specializations')}</p>
                  <p className="text-white">
                    {selectedLawyer.specializations
                      .map((spec) => spec.name)
                      .join(", ")}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <FontAwesomeIcon
                  icon={faMapMarkerAlt}
                  className="text-orange-500 mt-1 mr-3"
                />
                <div>
                  <p className="text-gray-400 text-sm">{t('common.location')}</p>
                  <p className="text-white">
                    {selectedLawyer.residence_sector}, {selectedLawyer.residence_district}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  className="text-orange-500 mt-1 mr-3"
                />
                <div>
                  <p className="text-gray-400 text-sm">{t('common.email')}</p>
                  <p className="text-white">
                    {selectedLawyer.user?.email || t('common.notAvailable')}
                  </p>
                </div>
              </div>

              <div className="flex items-start">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="text-orange-500 mt-1 mr-3"
                />
                <div>
                  <p className="text-gray-400 text-sm">{t('common.phone')}</p>
                  <p className="text-white">
                    {selectedLawyer.user?.phone_number || t('common.notAvailable')}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors duration-300"
              >
                {t('common.close')}
              </button>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setIsCreateCaseModalOpen(true);
                }}
                className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md transition-colors duration-300"
              >
                {t('lawyers.requireSupport')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderCreateCaseModal = () => {
    if (!selectedLawyer) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-gray-900 rounded-lg w-full max-w-2xl p-6 border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-orange-500">{t('cases.requestLegalSupport')}</h2>
            <button
              onClick={() => setIsCreateCaseModalOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <form onSubmit={handleCreateCaseSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">
                  {t('cases.title')} *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">
                  {t('cases.description')} *
                </label>
                <textarea
                  name="description"
                  rows="4"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">
                  {t('lawyers.specialization')} *
                </label>
                <select
                  name="specialization"
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">{t('cases.selectSpecialization')}</option>
                  {selectedLawyer.specializations.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">
                  {t('cases.attachment')}
                </label>
                <input
                  type="file"
                  name="attachment"
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <input type="hidden" name="lawyer" value={selectedLawyer.id} />

              {message && (
                <div
                  className={`p-3 rounded-md ${
                    messageType === "success"
                      ? "bg-green-900 text-green-100"
                      : "bg-orange-900 text-orange-100"
                  }`}
                >
                  {message}
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsCreateCaseModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors duration-300"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-md transition-colors duration-300 flex items-center justify-center min-w-24"
                >
                  {isSubmitting ? (
                    <>
                      <FontAwesomeIcon
                        icon={faSpinner}
                        className="animate-spin mr-2"
                      />
                      {t('common.submitting')}...
                    </>
                  ) : (
                    t('cases.submitRequest')
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const handleCreateCaseSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    setMessageType("");

    const form = e.target;
    const formData = new FormData(form);

    try {
      const response = await axios.post(CASE_URL, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(t('cases.caseCreatedSuccess'));
      setMessageType("success");

      setTimeout(() => {
        navigate("/customer/cases");
      }, 1500);
    } catch (err) {
      console.error("Error creating case:", err);
      const errorMessage = err.response?.data?.message || t('error.createCase');
      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFilterModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-gray-900 rounded-lg shadow-xl p-6 z-50 w-[500px] border border-gray-800">
        <h2 className="text-xl font-bold mb-4 text-orange-500">{t('common.advancedFilters')}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 text-sm mb-2">{t('lawyers.specializations')}</label>
            <div className="max-h-40 overflow-y-auto bg-gray-800 border border-gray-700 rounded p-2">
              {specializations.map((specialization) => (
                <label key={specialization.id} className="flex items-center p-1 hover:bg-gray-700">
                  <input
                    type="checkbox"
                    value={specialization.id}
                    checked={filters.specializations.includes(specialization.id)}
                    onChange={(e) => {
                      const id = specialization.id;
                      const updatedSpecializations = e.target.checked
                        ? [...filters.specializations, id]
                        : filters.specializations.filter((specId) => specId !== id);
                      setFilters({ ...filters, specializations: updatedSpecializations });
                    }}
                    className="form-checkbox h-4 w-4 text-orange-600 bg-gray-800 border-gray-700 rounded"
                  />
                  <span className="ml-2 text-gray-300">{specialization.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            onClick={() => {
              setFilters({
                ...filters,
                specializations: [],
              });
            }}
            className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
          >
            {t('common.reset')}
          </button>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
          >
            {t('common.apply')}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ErrorBoundary t={t}>
      <div className="p-6 bg-gray-950 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-6 text-gray-200">
            {t('lawyers.findLawyer')}
          </h1>

          <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder={t('lawyers.searchPlaceholder')}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-gray-300"
                  />
                  <FontAwesomeIcon
                    icon={faSearch}
                    className="absolute left-3 top-3 text-gray-500"
                  />
                </div>
                <button
                  onClick={() => setIsFilterModalOpen(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded flex items-center space-x-1"
                >
                  <FontAwesomeIcon icon={faFilter} className="mr-1" />
                  <span>{t('common.filter')}</span>
                </button>
              </div>
            </div>

            {renderLawyerCards()}

            {filteredData.length > 0 && (
              <div className="flex justify-between items-center mt-6">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">{t('common.itemsPerPage')}:</span>
                  <select
                    value={lawyersPerPage}
                    onChange={(e) => {
                      setLawyersPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="bg-gray-800 text-gray-300 border border-gray-700 rounded px-2 py-1"
                  >
                    {[6, 12, 18, 24].map((num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="text-gray-400 hover:text-white disabled:opacity-50"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>
                  <span className="text-gray-300">
                    {t('common.page')} {currentPage} {t('common.of')} {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="text-gray-400 hover:text-white disabled:opacity-50"
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {isViewModalOpen && renderLawyerDetailsModal()}
          {isCreateCaseModalOpen && renderCreateCaseModal()}
          {isFilterModalOpen && renderFilterModal()}
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default Customer_Access_Lawyers;