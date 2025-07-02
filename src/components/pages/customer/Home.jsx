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

const API_BASE_URL = "http://127.0.0.1:8000";


const WarrantyService = {
  // Helper function to get fresh token
  getToken: () => {
    const token = localStorage.getItem("token");
    console.log("User Token: ", token);
    return token;
  },

  // Helper function to handle API responses
  handleResponse: async (response) => {
    if (response.status === 401) {
      console.error("Authentication failed - token may be expired");
      // Optionally redirect to login or refresh token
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
      
      const data = await WarrantyService.handleResponse(response);
      console.log("Fetched warranties: ", data);
      return data;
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
        <div className="p-4 text-red-100 bg-red-900 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Enhanced Warranty Certificate Component for generation
const WarrantyCertificateGenerator = React.forwardRef(
  ({ warrantyData, isVisible = true }, ref) => {
    const currentDate = new Date().toLocaleDateString();
    const expiryDate = new Date(
      new Date(warrantyData.purchase_date).getTime() +
        parseInt(warrantyData.warranty_period) * 30 * 24 * 60 * 60 * 1000
    ).toLocaleDateString();

    return (
      <div
        ref={ref}
        className={`bg-white p-8 border-4 border-red-600 rounded-lg shadow-2xl ${
          isVisible ? "" : "absolute -top-[9999px] left-0"
        }`}
        style={{ width: "800px", minHeight: "600px" }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-red-800 mb-2">
            WARRANTY CERTIFICATE
          </h1>
          <p className="text-lg text-gray-600">Official Product Warranty</p>
          <div className="w-full h-1 bg-gradient-to-r from-red-400 to-red-600 rounded"></div>
        </div>

        {/* Certificate Number */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-500">Certificate No:</p>
          <p className="text-xl font-bold text-red-800">
            {warrantyData.warranty_code}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          {/* Product Information */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Product Information
            </h3>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-gray-600">Device:</span>
                <p className="text-gray-800 font-semibold">
                  {warrantyData.device}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Serial Number:</span>
                <p className="text-gray-800 font-mono">
                  {warrantyData.serial_number}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Purchase Date:</span>
                <p className="text-gray-800">
                  {new Date(warrantyData.purchase_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Warranty Period:</span>
                <p className="text-gray-800 font-semibold">
                  {warrantyData.warranty_period}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Customer Information
            </h3>
            <div className="space-y-3">
              <div>
                <span className="font-medium text-gray-600">Customer Name:</span>
                <p className="text-gray-800 font-semibold">
                  {warrantyData.client?.first_name || warrantyData.client_name}{" "}
                  {warrantyData.client?.last_name || ""}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Phone Number:</span>
                <p className="text-gray-800">
                  {warrantyData.client?.phone_number ||
                    warrantyData.client_phone}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Email:</span>
                <p className="text-gray-800">
                  {warrantyData.client?.email || warrantyData.client_email}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">Issue Date:</span>
                <p className="text-gray-800">{currentDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Warranty Terms */}
        <div className="bg-red-50 p-6 rounded-lg mb-8">
          <h3 className="text-lg font-semibold text-red-800 mb-4">
            Warranty Coverage
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-red-700">Valid Until:</p>
              <p className="text-red-800 font-semibold">{expiryDate}</p>
            </div>
            <div>
              <p className="font-medium text-red-700">Coverage Type:</p>
              <p className="text-red-800">Manufacturing Defects</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-red-600">
              This warranty covers manufacturing defects and hardware
              malfunctions under normal usage conditions. Physical damage, water
              damage, and misuse are not covered under this warranty.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="w-full h-px bg-gray-300 mb-4"></div>
          <p className="text-sm text-gray-600 mb-2">
            This is an official warranty certificate issued electronically.
          </p>
          <p className="text-xs text-gray-500">
            For warranty claims, please contact our customer service with this
            certificate number.
          </p>
          <div className="mt-4 text-red-800 font-medium">
            Authenticated Digital Warranty
          </div>
        </div>
      </div>
    );
  }
);

// Professional Warranty Certificate Component for display
const WarrantyCertificate = React.forwardRef(
  ({ warrantyData, onClose }, ref) => {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-4xl p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Warranty Certificate Preview
            </h2>
            <button
              onClick={onClose}
              className="text-gray-600 hover:text-gray-900"
            >
              <FontAwesomeIcon icon={faTimes} size="lg" />
            </button>
          </div>

          <WarrantyCertificateGenerator
            ref={ref}
            warrantyData={warrantyData}
            isVisible={true}
          />

          {/* Download Button */}
          <div className="flex justify-end mt-6">
            <button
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
              Download Certificate (PNG)
            </button>
          </div>
        </div>
      </div>
    );
  }
);

function MyWarrants() {
  const [warrantiesData, setWarrantiesData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [warrantiesPerPage, setWarrantiesPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);


  // Refs for certificate generation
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
        setMessage("Failed to load data");
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const [filters, setFilters] = useState({
    client: "",
    device: "",
    warrantyPeriod: "",
    dateRange: { start: "", end: "" },
    sortBy: "",
    sortOrder: "desc",
  });

  // Summary data calculation
  const summaryData = React.useMemo(() => {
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
        title: "Total Warranties",
        value: totalWarranties,
        icon: faShield,
        color: "bg-blue-500",
      },
      {
        title: "Active Warranties",
        value: activeWarranties,
        icon: faCheckCircle,
        color: "bg-green-500",
      },
      {
        title: "Expired Warranties",
        value: expiredWarranties,
        icon: faTimesCircle,
        color: "bg-red-500",
      },

    ];
  }, [warrantiesData]);

  const filteredData = warrantiesData.filter((warranty) => {
    const clientMatch =
      `${warranty.client.first_name} ${warranty.client.last_name}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const deviceMatch = warranty.device
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return clientMatch || deviceMatch;
  });

  const currentWarranties = filteredData.slice(
    (currentPage - 1) * warrantiesPerPage,
    currentPage * warrantiesPerPage
  );


  // Function to generate certificate as blob
  const generateCertificateBlob = async (warrantyData) => {
  return new Promise((resolve, reject) => {
    try {
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.top = "-9999px";
      tempContainer.style.left = "0";
      tempContainer.style.zIndex = "-1";
      document.body.appendChild(tempContainer);

      const certificateElement = document.createElement("div");
      certificateElement.innerHTML = `
      <div style="background: white; padding: 32px; border: 4px solid #dc2626; border-radius: 8px; width: 800px; min-height: 600px; font-family: Arial, sans-serif;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="font-size: 32px; font-weight: bold; color: #991b1b; margin-bottom: 8px; margin-top: 0;">WARRANTY CERTIFICATE</h1>
          <p style="font-size: 18px; color: #6b7280; margin: 0;">Official Product Warranty</p>
          <div style="width: 100%; height: 4px; background: linear-gradient(to right, #f87171, #dc2626); border-radius: 2px; margin-top: 8px;"></div>
        </div>
        
        <div style="text-align: center; margin-bottom: 24px;">
          <p style="font-size: 14px; color: #6b7280; margin: 0;">Certificate No:</p>
          <p style="font-size: 20px; font-weight: bold; color: #991b1b; margin: 4px 0;">${
            warrantyData.warranty_code
          }</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 32px;">
          <div style="background: #f9fafb; padding: 24px; border-radius: 8px;">
            <h3 style="font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 16px; margin-top: 0;">Product Information</h3>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Device:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.device || warrantyData.device_name
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Serial Number:</span>
              <p style="color: #1f2937; font-family: 'Courier New', monospace; margin: 4px 0;">${
                warrantyData.serial_number
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Purchase Date:</span>
              <p style="color: #1f2937; margin: 4px 0;">${new Date(
                warrantyData.purchase_date
              ).toLocaleDateString()}</p>
            </div>
            <div>
              <span style="font-weight: 500; color: #6b7280;">Warranty Period:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.warranty_period
              }</p>
            </div>
          </div>
          
          <div style="background: #f9fafb; padding: 24px; border-radius: 8px;">
            <h3 style="font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 16px; margin-top: 0;">Customer Information</h3>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Customer Name:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.client_name
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Phone Number:</span>
              <p style="color: #1f2937; margin: 4px 0;">${
                warrantyData.client_phone
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280;">Email:</span>
              <p style="color: #1f2937; margin: 4px 0;">${
                warrantyData.client_email
              }</p>
            </div>
            <div>
              <span style="font-weight: 500; color: #6b7280;">Issue Date:</span>
              <p style="color: #1f2937; margin: 4px 0;">${new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>
        
        <div style="background: #fee2e2; padding: 24px; border-radius: 8px; margin-bottom: 32px;">
          <h3 style="font-size: 18px; font-weight: 600; color: #991b1b; margin-bottom: 16px; margin-top: 0;">Warranty Coverage</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 14px;">
            <div>
              <p style="font-weight: 500; color: #b91c1c; margin: 0;">Valid Until:</p>
              <p style="color: #991b1b; font-weight: 600; margin: 4px 0;">${new Date(
                new Date(warrantyData.purchase_date).getTime() +
                  parseInt(warrantyData.warranty_period) *
                    30 *
                    24 *
                    60 *
                    60 *
                    1000
              ).toLocaleDateString()}</p>
            </div>
            <div>
              <p style="font-weight: 500; color: #b91c1c; margin: 0;">Coverage Type:</p>
              <p style="color: #991b1b; margin: 4px 0;">Manufacturing Defects</p>
            </div>
          </div>
          <div style="margin-top: 16px;">
            <p style="font-size: 12px; color: #dc2626; margin: 0;">
              This warranty covers manufacturing defects and hardware malfunctions under normal usage conditions. 
              Physical damage, water damage, and misuse are not covered under this warranty.
            </p>
          </div>
        </div>
        
        <div style="text-align: center;">
          <div style="width: 100%; height: 1px; background: #d1d5db; margin-bottom: 16px;"></div>
          <p style="font-size: 14px; color: #6b7280; margin-bottom: 8px;">
            This is an official warranty certificate issued electronically.
          </p>
          <p style="font-size: 12px; color: #9ca3af; margin-bottom: 16px;">
            For warranty claims, please contact our customer service with this certificate number.
          </p>
          <div style="font-size: 14px; font-weight: 500; color: #991b1b;">
            Authenticated Digital Warranty
          </div>
        </div>
      </div>
    `;

      tempContainer.appendChild(certificateElement);

      html2canvas(certificateElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "white",
        width: 800,
        height: 600,
        logging: false,
      })
        .then((canvas) => {
          canvas.toBlob(
            (blob) => {
              document.body.removeChild(tempContainer);
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error("Failed to generate certificate blob"));
              }
            },
            "image/png",
            0.9
          );
        })
        .catch((error) => {
          if (document.body.contains(tempContainer)) {
            document.body.removeChild(tempContainer);
          }
          reject(error);
        });
    } catch (error) {
      reject(error);
    }
  });
};

  // Enhanced Render Summary Cards
  const renderSummaryCards = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color} text-white rounded-lg p-4 shadow-md border border-gray-800 flex items-center hover:scale-105 transition duration-300`}
        >
          <div className="mr-4">
            <FontAwesomeIcon icon={card.icon} className="text-3xl" />
          </div>
          <div>
            <p className="text-sm font-medium opacity-75">{card.title}</p>
            <p className="text-2xl font-bold">{card.value}</p>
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
        )
      )

        return (
          <div
            key={warranty.id}
            className={`bg-gray-800 rounded-lg overflow-hidden shadow-lg border ${
              isActive ? "border-green-600" : "border-red-600"
            } hover:shadow-xl transition duration-300`}
          >
            {/* Card Header */}
            <div className="bg-gray-700 px-4 py-3 flex justify-between items-center">
              <div className="flex items-center">
                <FontAwesomeIcon
                  icon={faShield}
                  className={`mr-2 ${
                    isActive ? "text-green-400" : "text-red-400"
                  }`}
                />
                <span className="font-mono font-semibold text-gray-300">
                  {warranty.warranty_code}
                </span>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  isActive
                    ? "bg-green-900 text-green-400"
                    : "bg-red-900 text-red-400"
                }`}
              >
                {isActive ? "ACTIVE" : "EXPIRED"}
              </span>
            </div>

            {/* Card Body */}
            <div className="p-4">
              <h3 className="text-lg font-bold text-white mb-2">
                {warranty.device}
              </h3>

              <div className="mb-4">
                <div className="flex justify-between text-sm text-gray-400 mb-1">
                  <span>Warranty Progress</span>
                  <span>
                    {isActive
                      ? `${daysRemaining} days remaining`
                      : "Expired"}
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      isActive ? "bg-green-500" : "bg-red-500"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Purchase Date:</span>
                  <span className="text-gray-300">
                    {new Date(warranty.purchase_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Warranty Period:</span>
                  <span className="text-gray-300">
                    {warranty.warranty_period} /months
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Expiry Date:</span>
                  <span className="text-gray-300">
                    {expiryDate.toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="bg-gray-700 px-4 py-3 flex justify-end space-x-2">
              <button
                onClick={() => {
                  setSelectedWarranty(warranty);
                  setIsCertificateModalOpen(true);
                }}
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center text-sm"
                title="View Certificate"
              >
                <FontAwesomeIcon icon={faCertificate} className="mr-1" />
                Show Warrant Certificate
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );


  const renderPagination = () => (
    <div className="flex flex-col sm:flex-row justify-between items-center mt-6 space-y-4 sm:space-y-0">
      <div className="flex items-center space-x-2">
        <span className="text-gray-300">Items per page:</span>
        <select
          value={itemsPerPage}
          onChange={(e) => {
            setItemsPerPage(Number(e.target.value));
            setCurrentPage(1); // Reset to first page when changing items per page
          }}
          className="bg-gray-800 text-gray-300 border border-gray-700 rounded px-2 py-1"
        >
          {[5, 10, 15, 20, 25].map((num) => (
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
          className={`px-3 py-1 rounded ${
            currentPage === 1
              ? "bg-gray-800 text-gray-500 cursor-not-allowed"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        
        <span className="text-gray-300">
          Page {currentPage} of {Math.ceil(filteredData.length / itemsPerPage)}
        </span>
        
        <button
          onClick={() =>
            setCurrentPage((prev) =>
              Math.min(
                Math.ceil(filteredData.length / itemsPerPage),
                prev + 1
              )
            )
          }
          disabled={
            currentPage === Math.ceil(filteredData.length / itemsPerPage)
          }
          className={`px-3 py-1 rounded ${
            currentPage === Math.ceil(filteredData.length / itemsPerPage)
              ? "bg-gray-800 text-gray-500 cursor-not-allowed"
              : "bg-gray-700 text-gray-300 hover:bg-gray-600"
          }`}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>
    </div>
  );


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <FontAwesomeIcon
          icon={faSpinner}
          className="animate-spin text-4xl text-blue-500"
        />
        <span className="ml-2 text-lg">Loading warranties...</span>
      </div>
    );
  }

 return (
    <ErrorBoundary>
      <div className="container mx-auto p-4 bg-gray-950 min-h-screen text-gray-300">
        {renderSummaryCards()}

        <div className="bg-gray-900 shadow-md rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <div>
              <h2 className="text-xl font-semibold text-red-500">
                My Warranties
              </h2>
              <p className="text-gray-400 text-sm">
                View and manage your product warranties
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative flex-grow">
                <FontAwesomeIcon
                  icon={faSearch}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                />
                <input
                  type="text"
                  placeholder="Search by device..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={() => setIsFilterModalOpen(true)}
                className="bg-gray-800 text-gray-300 px-4 py-2 rounded flex items-center justify-center hover:bg-gray-700 border border-gray-700"
              >
                <FontAwesomeIcon icon={faFilter} className="mr-2" />
                Filter
              </button>
            </div>
          </div>

          {/* Message Display */}
          {message && (
            <div
              className={`mb-4 p-4 rounded-lg ${
                messageType === "success"
                  ? "bg-green-900 text-green-300 border border-green-700"
                  : "bg-red-900 text-red-300 border border-red-700"
              }`}
            >
              <div className="flex items-center">
                <FontAwesomeIcon
                  icon={
                    messageType === "success" ? faCheckCircle : faTimesCircle
                  }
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
                className="text-4xl text-gray-600 mb-4"
              />
              <h3 className="text-xl font-medium text-gray-300">
                No warranties found
              </h3>
              <p className="text-gray-500 mt-2">
                {searchQuery
                  ? "Try adjusting your search or filter criteria"
                  : "You don't have any warranties registered yet"}
              </p>
            </div>
          )}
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
          />
        )}

        {/* Filter Modal */}
        {isFilterModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-900 rounded-lg w-full max-w-md p-6 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-red-500">
                  Filter Warranties
                </h2>
                <button
                  onClick={() => setIsFilterModalOpen(false)}
                  className="text-gray-400 hover:text-gray-200"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Warranty Status
                  </label>
                  <select
                    value={filters.warrantyStatus}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        warrantyStatus: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active Only</option>
                    <option value="expired">Expired Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Warranty Period
                  </label>
                  <select
                    value={filters.warrantyPeriod}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        warrantyPeriod: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                  >
                    <option value="">All Periods</option>
                    <option value="6 months">6 months</option>
                    <option value="12 months">12 months</option>
                    <option value="24 months">24 months</option>
                    <option value="36 months">36 months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Date Range
                  </label>
                  <div className="grid grid-cols-2 gap-2">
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
                      className="px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                    />
                    <input
                      type="date"
                      value={filters.dateRange.end}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          dateRange: { ...prev.dateRange, end: e.target.value },
                        }))
                      }
                      className="px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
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
                      setIsFilterModalOpen(false);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
                  >
                    Clear Filters
                  </button>
                  <button
                    onClick={() => setIsFilterModalOpen(false)}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Apply Filters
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