/* eslint-disable react/display-name */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from "react";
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
  faSpinner,
  faEye,
  faChevronLeft,
  faChevronRight,
  faFile,
  faFileExcel,
  faFileCsv,
  faShield,
  faCertificate,
  faUsers,
  faCalendarAlt,
  faWarehouse,
  faPrint,
} from "@fortawesome/free-solid-svg-icons";
import html2canvas from "html2canvas";
import { useTranslation } from "react-i18next";

const API_BASE_URL = "http://127.0.0.1:8000";

const WarrantyService = {
  getToken: () => {
    const token = localStorage.getItem("token");
    return token;
  },

  handleResponse: async (response) => {
    if (response.status === 401) {
      localStorage.removeItem("token");
      throw new Error("Authentication failed");
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  },

  getAllWarranties: async () => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/warranty/user/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      
      return await WarrantyService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching warranties:", error);
      throw error;
    }
  },
};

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
        <div className="p-4 text-blue-100 bg-blue-900 rounded-lg">
          <h3 className="font-semibold">{this.props.t('errorBoundary.title')}</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {this.props.t('errorBoundary.refresh')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const WarrantyCertificateGenerator = React.forwardRef(
  ({ warrantyData, isVisible = true, t }, ref) => {
    const currentDate = new Date().toLocaleDateString();
    const expiryDate = new Date(
      new Date(warrantyData.purchase_date).getTime() +
        parseInt(warrantyData.warranty_period) * 30 * 24 * 60 * 60 * 1000
    ).toLocaleDateString();

    return (
      <div
        ref={ref}
        className={`bg-white p-8 border-4 border-blue-600 rounded-lg shadow-2xl ${
          isVisible ? "" : "absolute -top-[9999px] left-0"
        }`}
        style={{ width: "800px", minHeight: "600px" }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800 mb-2">
            {t('certificate.title')}
          </h1>
          <p className="text-lg text-blue-600">{t('certificate.subtitle')}</p>
          <div className="w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded"></div>
        </div>

        {/* Certificate Number */}
        <div className="text-center mb-6">
          <p className="text-sm text-blue-500">{t('certificate.certificateNo')}</p>
          <p className="text-xl font-bold text-blue-800">
            {warrantyData.warranty_code}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Product Information */}
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">
              {t('certificate.productInfo')}
            </h3>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-blue-600">{t('certificate.device')}</span>
                <p className="text-blue-800 font-semibold">
                  {warrantyData.device}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.serialNumber')}</span>
                <p className="text-blue-800 font-mono">
                  {warrantyData.serial_number}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.purchaseDate')}</span>
                <p className="text-blue-800">
                  {new Date(warrantyData.purchase_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.warrantyPeriod')}</span>
                <p className="text-blue-800 font-semibold">
                  {warrantyData.warranty_period}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">
              {t('certificate.customerInfo')}
            </h3>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-blue-600">{t('certificate.customerName')}</span>
                <p className="text-blue-800 font-semibold">
                  {warrantyData.client?.first_name || warrantyData.client_name}{" "}
                  {warrantyData.client?.last_name || ""}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.phoneNumber')}</span>
                <p className="text-blue-800">
                  {warrantyData.client?.phone_number ||
                    warrantyData.client_phone}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.email')}</span>
                <p className="text-blue-800">
                  {warrantyData.client?.email || warrantyData.client_email}
                </p>
              </div>
              <div>
                <span className="font-medium text-blue-600">{t('certificate.issueDate')}</span>
                <p className="text-blue-800">{currentDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Warranty Terms */}
        <div className="bg-blue-50 p-6 rounded-lg mb-8 border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-800 mb-4">
            {t('certificate.warrantyCoverage')}
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-blue-700">{t('certificate.validUntil')}</p>
              <p className="text-blue-800 font-semibold">{expiryDate}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">{t('certificate.coverageType')}</p>
              <p className="text-blue-800">{t('certificate.manufacturingDefects')}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-blue-600">
              {t('certificate.coverageDescription')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="w-full h-px bg-blue-300 mb-4"></div>
          <p className="text-sm text-blue-600 mb-2">
            {t('certificate.officialWarranty')}
          </p>
          <p className="text-xs text-blue-500">
            {t('certificate.contactForClaims')}
          </p>
          <div className="mt-4 text-blue-800 font-medium">
            {t('certificate.authenticated')}
          </div>
        </div>
      </div>
    );
  }
);

const WarrantyCertificate = React.forwardRef(
  ({ warrantyData, onClose, t }, ref) => {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-4xl p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-blue-800">
              {t('certificateModal.title')}
            </h2>
            <button
              onClick={onClose}
              className="text-blue-600 hover:text-blue-900"
            >
              <FontAwesomeIcon icon={faTimes} size="lg" />
            </button>
          </div>

          <WarrantyCertificateGenerator
            ref={ref}
            warrantyData={warrantyData}
            isVisible={true}
            t={t}
          />

          <div className="flex justify-end mt-6 space-x-4">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
            >
              {t('common.close')}
            </button>
            {/* <button
              onClick={async () => {
                const canvas = await html2canvas(ref.current, {
                  scale: 2,
                  useCORS: true,
                  allowTaint: true,
                });
                const link = document.createElement("a");
                link.download = `warranty-${warrantyData.warranty_code}.png`;
                link.href = canvas.toDataURL();
                link.click();
              }}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            >
              <FontAwesomeIcon icon={faDownload} className="mr-2" />
              {t('certificateModal.download')}
            </button> */}
          </div>
        </div>
      </div>
    );
  }
);

function MyWarrants() {
  const { t } = useTranslation();
  const [warrantiesData, setWarrantiesData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [warrantiesPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    client: "",
    device: "",
    warrantyPeriod: "",
    dateRange: { start: "", end: "" },
    sortBy: "",
    sortOrder: "desc",
  });

  const certificateRef = useRef();
  const hiddenCertificateRef = useRef();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [warrantiesRes] = await Promise.all([
          WarrantyService.getAllWarranties(),
        ]);

        setWarrantiesData(warrantiesRes.warranties || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage(t('errors.loadFailed'));
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [t]);

  const summaryData = useMemo(() => {
    if (!warrantiesData.length) return [];

    const totalWarranties = warrantiesData.length;
    const activeWarranties = warrantiesData.filter((warranty) => {
      const expiryDate = new Date(
        new Date(warranty.purchase_date).getTime() +
          parseInt(warranty.warranty_period) * 30 * 24 * 60 * 60 * 1000
      );
      return expiryDate > new Date();
    }).length;
    const expiredWarranties = totalWarranties - activeWarranties;

    return [
      {
        title: t('summary.totalWarranties'),
        value: totalWarranties,
        icon: faShield,
        color: "bg-blue-600",
      },
      {
        title: t('summary.activeWarranties'),
        value: activeWarranties,
        icon: faCheckCircle,
        color: "bg-green-600",
      },
      {
        title: t('summary.expiredWarranties'),
        value: expiredWarranties,
        icon: faTimesCircle,
        color: "bg-red-600",
      },
    ];
  }, [warrantiesData, t]);

  const filteredData = useMemo(() => {
    return warrantiesData.filter((warranty) => {
      const clientMatch =
        `${warranty.client?.first_name || ""} ${warranty.client?.last_name || ""}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const deviceMatch = warranty.device
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return clientMatch || deviceMatch;
    });
  }, [warrantiesData, searchQuery]);

  const currentWarranties = useMemo(() => {
    return filteredData.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [filteredData, currentPage, itemsPerPage]);

  const renderSummaryCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color} text-white rounded-xl p-6 shadow-lg transition-all hover:shadow-xl hover:scale-[1.02]`}
        >
          <div className="flex items-center">
            <div className="p-3 bg-white bg-opacity-20 rounded-full mr-4">
              <FontAwesomeIcon icon={card.icon} className="text-2xl" />
            </div>
            <div>
              <p className="text-sm font-medium opacity-90">{card.title}</p>
              <p className="text-3xl font-bold">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderWarrantyCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {currentWarranties.map((warranty) => {
        const expiryDate = new Date(
          new Date(warranty.purchase_date).getTime() +
            parseInt(warranty.warranty_period) * 30 * 24 * 60 * 60 * 1000
        );
        const isActive = expiryDate > new Date();
        const daysRemaining = Math.ceil(
          (expiryDate - new Date()) / (1000 * 60 * 60 * 24)
        );
        const progressPercentage = Math.min(
          100,
          Math.max(
            0,
            ((new Date() - new Date(warranty.purchase_date)) /
              (expiryDate - new Date(warranty.purchase_date)) *
              100
          )
        ))

        return (
          <div
            key={warranty.id}
            className={`bg-white rounded-xl overflow-hidden shadow-lg border ${
              isActive ? "border-blue-500" : "border-gray-300"
            } hover:shadow-xl transition duration-300`}
          >
            <div className="bg-blue-600 px-5 py-4 flex justify-between items-center">
              <div className="flex items-center">
                <FontAwesomeIcon
                  icon={faShield}
                  className={`mr-3 text-white`}
                />
                <span className="font-semibold text-white">
                  {warranty.warranty_code}
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isActive
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {isActive ? t('status.active') : t('status.expired')}
              </span>
            </div>

            <div className="p-5">
              <h3 className="text-lg font-bold text-gray-800 mb-3">
                {warranty.device}
              </h3>

              <div className="mb-5">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>{t('warrantyCard.progress')}</span>
                  <span className="font-medium">
                    {isActive
                      ? t('warrantyCard.daysRemaining', { days: daysRemaining })
                      : t('status.expired')}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${
                      isActive ? "bg-blue-600" : "bg-gray-400"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('warrantyCard.purchaseDate')}</span>
                  <span className="text-gray-800 font-medium">
                    {new Date(warranty.purchase_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('warrantyCard.warrantyPeriod')}</span>
                  <span className="text-gray-800 font-medium">
                    {t("months")} {warranty.warranty_period} 
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('warrantyCard.expiryDate')}</span>
                  <span className="text-gray-800 font-medium">
                    {expiryDate.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-5 py-4 flex justify-end">
              <button
                onClick={() => {
                  setSelectedWarranty(warranty);
                  setIsCertificateModalOpen(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center text-sm"
              >
                <FontAwesomeIcon icon={faCertificate} className="mr-2" />
                {t('warrantyCard.viewCertificate')}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderPagination = () => {
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    return (
      <div className="flex flex-col sm:flex-row justify-between items-center mt-8 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-2">
          <span className="text-gray-600">{t('pagination.itemsPerPage')}</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white text-gray-700 border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[5, 10, 15, 20, 25].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className={`p-2 rounded-md ${
              currentPage === 1
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          
          <div className="flex space-x-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-10 h-10 rounded-md ${
                    currentPage === pageNum
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <span className="flex items-center px-2">...</span>
            )}
            
            {totalPages > 5 && currentPage < totalPages - 2 && (
              <button
                onClick={() => setCurrentPage(totalPages)}
                className="w-10 h-10 rounded-md bg-white text-gray-700 hover:bg-gray-100"
              >
                {totalPages}
              </button>
            )}
          </div>
          
          <button
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className={`p-2 rounded-md ${
              currentPage === totalPages
                ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="flex items-center">
          <FontAwesomeIcon
            icon={faSpinner}
            className="animate-spin text-4xl text-blue-600 mr-3"
          />
          <span className="text-xl text-gray-700">{t('loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary t={t}>
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-blue-800 mb-2">{t('pageTitle')}</h1>
            <p className="text-blue-600">{t('pageSubtitle')}</p>
          </div>

          {renderSummaryCards()}

          {/* Main Content */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div className="relative w-full md:w-96">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FontAwesomeIcon icon={faSearch} className="text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder={t('search.placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex space-x-3 w-full md:w-auto">
                <button
                  onClick={() => setIsFilterModalOpen(true)}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700"
                >
                  <FontAwesomeIcon icon={faFilter} className="mr-2" />
                  {t('filter.button')}
                </button>
              </div>
            </div>

            {/* Message Display */}
            {message && (
              <div
                className={`mb-6 p-4 rounded-lg ${
                  messageType === "success"
                    ? "bg-green-100 text-green-800 border border-green-200"
                    : "bg-red-100 text-red-800 border border-red-200"
                }`}
              >
                <div className="flex items-center">
                  <FontAwesomeIcon
                    icon={messageType === "success" ? faCheckCircle : faTimesCircle}
                    className="mr-2"
                  />
                  {message}
                </div>
              </div>
            )}

            {/* Warranties Cards */}
            {filteredData.length > 0 ? (
              <>
                {renderWarrantyCards()}
                {renderPagination()}
              </>
            ) : (
              <div className="text-center py-12">
                <FontAwesomeIcon
                  icon={faShield}
                  className="text-5xl text-gray-300 mb-4"
                />
                <h3 className="text-xl font-medium text-gray-700 mb-2">
                  {t('noResults.title')}
                </h3>
                <p className="text-gray-500">
                  {searchQuery
                    ? t('noResults.tryAdjusting')
                    : t('noResults.noWarranties')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Warranty Certificate Modal */}
        {isCertificateModalOpen && selectedWarranty && (
          <WarrantyCertificate
            ref={certificateRef}
            warrantyData={selectedWarranty}
            onClose={() => {
              setIsCertificateModalOpen(false);
              setSelectedWarranty(null);
            }}
            t={t}
          />
        )}

        {/* Filter Modal */}
        {isFilterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white rounded-xl w-full max-w-md p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-800">
                  {t('filter.title')}
                </h2>
                <button
                  onClick={() => setIsFilterModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">
                    {t('filter.status')}
                  </label>
                  <select
                    value={filters.warrantyStatus}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        warrantyStatus: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('filter.allStatuses')}</option>
                    <option value="active">{t('filter.activeOnly')}</option>
                    <option value="expired">{t('filter.expiredOnly')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">
                    {t('filter.warrantyPeriod')}
                  </label>
                  <select
                    value={filters.warrantyPeriod}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        warrantyPeriod: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('filter.allPeriods')}</option>
                    <option value="6">6 {t('common.months')}</option>
                    <option value="12">12 {t('common.months')}</option>
                    <option value="24">24 {t('common.months')}</option>
                    <option value="36">36 {t('common.months')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1">
                    {t('filter.dateRange')}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{t('filter.from')}</label>
                      <input
                        type="date"
                        value={filters.dateRange.start}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: {
                              ...prev.dateRange,
                              start: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">{t('filter.to')}</label>
                      <input
                        type="date"
                        value={filters.dateRange.end}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            dateRange: { ...prev.dateRange, end: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex space-x-3">
                  <button
                    onClick={() => {
                      setFilters({
                        device: "",
                        warrantyStatus: "",
                        warrantyPeriod: "",
                        dateRange: { start: "", end: "" },
                        sortBy: "",
                        sortOrder: "desc",
                      });
                    }}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    {t('common.reset')}
                  </button>
                  <button
                    onClick={() => setIsFilterModalOpen(false)}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {t('filter.apply')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default MyWarrants;