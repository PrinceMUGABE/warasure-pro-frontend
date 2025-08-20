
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
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import logo from "../../../assets/pictures/logo.jpg";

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
      localStorage.removeItem("token");
      throw new Error("Authentication failed");
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `HTTP error! status: ${response.status}`
      );
    }

    return await response.json();
  },

  getAllWarranties: async () => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/warranty/warranties/`, {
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

  createWarranty: async (warrantyData, certificateBlob) => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const formData = new FormData();
      formData.append("device", warrantyData.device);
      formData.append("client", warrantyData.client);
      formData.append("serial_number", warrantyData.serial_number);
      formData.append("purchase_date", warrantyData.purchase_date);
      formData.append("warranty_period", warrantyData.warranty_period);

      if (certificateBlob) {
        formData.append(
          "certificate",
          certificateBlob,
          `warranty-${warrantyData.warranty_code || "certificate"}.png`
        );
      }

      const response = await fetch(`${API_BASE_URL}/warranty/create/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      return await WarrantyService.handleResponse(response);
    } catch (error) {
      console.error("Error in createWarranty:", error);
      throw error;
    }
  },

  updateWarranty: async (id, warrantyData, certificateBlob) => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const formData = new FormData();
      formData.append("device", warrantyData.device);
      formData.append("client", warrantyData.client.toString());
      formData.append("serial_number", warrantyData.serial_number || "");
      formData.append("purchase_date", warrantyData.purchase_date);
      formData.append("warranty_period", warrantyData.warranty_period);

      if (certificateBlob) {
        formData.append(
          "certificate",
          certificateBlob,
          `warranty-${warrantyData.warranty_code || id}.png`
        );
      }

      const response = await fetch(`${API_BASE_URL}/warranty/update/${id}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      return await WarrantyService.handleResponse(response);
    } catch (error) {
      console.error("Error in updateWarranty:", error);
      throw error;
    }
  },

  deleteWarranty: async (id) => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/warranty/delete/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        return { success: true };
      } else {
        const errorData = await response.json().catch(() => ({}));
        return { error: errorData.error || "Failed to delete" };
      }
    } catch (error) {
      console.error("Error in deleteWarranty:", error);
      return { error: error.message };
    }
  },

  getClients: async () => {
    try {
      const token = WarrantyService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/clients/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return await WarrantyService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching clients:", error);
      throw error;
    }
  },
};

// Enhanced Download Service with Professional Report Format
const DownloadService = {
  // Generate comprehensive analytics from filtered data
  generateAnalytics: (filteredData) => {
    const currentDate = new Date();
    const analytics = {
      totalWarranties: filteredData.length,
      activeWarranties: 0,
      expiredWarranties: 0,
      expiringThisMonth: 0,
      deviceTypes: {},
      warrantyPeriods: {},
      clientDistribution: {},
      monthlyTrends: {},
      averageWarrantyPeriod: 0,
      oldestWarranty: null,
      newestWarranty: null,
    };

    filteredData.forEach(warranty => {
      const purchaseDate = new Date(warranty.purchase_date);
      const warrantyMonths = parseInt(warranty.warranty_period.replace(' months', ''));
      const expiryDate = new Date(purchaseDate.getTime() + warrantyMonths * 30 * 24 * 60 * 60 * 1000);
      
      // Status analysis
      if (expiryDate > currentDate) {
        analytics.activeWarranties++;
        
        const thisMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
        if (expiryDate >= thisMonth && expiryDate < nextMonth) {
          analytics.expiringThisMonth++;
        }
      } else {
        analytics.expiredWarranties++;
      }

      // Device type distribution
      analytics.deviceTypes[warranty.device] = (analytics.deviceTypes[warranty.device] || 0) + 1;

      // Warranty period distribution
      analytics.warrantyPeriods[warranty.warranty_period] = (analytics.warrantyPeriods[warranty.warranty_period] || 0) + 1;

      // Client distribution
      const clientName = `${warranty.client.first_name} ${warranty.client.last_name}`;
      analytics.clientDistribution[clientName] = (analytics.clientDistribution[clientName] || 0) + 1;

      // Monthly trends
      const monthYear = purchaseDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      analytics.monthlyTrends[monthYear] = (analytics.monthlyTrends[monthYear] || 0) + 1;

      // Oldest and newest warranties
      if (!analytics.oldestWarranty || purchaseDate < new Date(analytics.oldestWarranty.purchase_date)) {
        analytics.oldestWarranty = warranty;
      }
      if (!analytics.newestWarranty || purchaseDate > new Date(analytics.newestWarranty.purchase_date)) {
        analytics.newestWarranty = warranty;
      }
    });

    // Calculate average warranty period
    const totalMonths = filteredData.reduce((sum, w) => sum + parseInt(w.warranty_period.replace(' months', '')), 0);
    analytics.averageWarrantyPeriod = totalMonths / filteredData.length || 0;

    return analytics;
  },

  // Enhanced PDF Export with professional formatting
  exportToPDF: async (filteredData, searchQuery = '') => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    let yPosition = 20;

    // Add logo
    try {
      const logoImg = new Image();
      logoImg.src = logo;
      
      await new Promise((resolve, reject) => {
        logoImg.onload = () => {
          try {
            doc.addImage(logoImg, 'JPEG', pageWidth - 60, 10, 40, 20);
            resolve();
          } catch (err) {
            resolve(); // Continue without logo if there's an error
          }
        };
        logoImg.onerror = () => resolve(); // Continue without logo
        setTimeout(() => resolve(), 2000); // Timeout after 2 seconds
      });
    } catch (error) {
      console.warn('Logo loading failed, continuing without logo');
    }

    // Header
    doc.setFontSize(24);
    doc.setTextColor(30, 64, 175);
    doc.text('WARRANTY MANAGEMENT REPORT', 20, yPosition);
    
    // Subtitle
    yPosition += 10;
    doc.setFontSize(12);
    doc.setTextColor(107, 114, 128);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 20, yPosition);
    
    if (searchQuery) {
      yPosition += 5;
      doc.text(`Filter Applied: "${searchQuery}"`, 20, yPosition);
    }
    
    yPosition += 5;
    doc.text(`Total Records: ${filteredData.length}`, 20, yPosition);

    // Generate analytics
    const analytics = DownloadService.generateAnalytics(filteredData);

    // Executive Summary Section
    yPosition += 15;
    doc.setFontSize(16);
    doc.setTextColor(30, 64, 175);
    doc.text('EXECUTIVE SUMMARY', 20, yPosition);
    
    yPosition += 8;
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    
    const summaryItems = [
      `• Total Warranties: ${analytics.totalWarranties}`,
      `• Active Warranties: ${analytics.activeWarranties}`,
      `• Expired Warranties: ${analytics.expiredWarranties}`,
      `• Warranties Expiring This Month: ${analytics.expiringThisMonth}`,
      `• Average Warranty Period: ${analytics.averageWarrantyPeriod.toFixed(1)} months`,
      `• Unique Clients: ${Object.keys(analytics.clientDistribution).length}`
    ];

    summaryItems.forEach(item => {
      doc.text(item, 25, yPosition);
      yPosition += 5;
    });

    // Key Insights Section
    yPosition += 10;
    doc.setFontSize(14);
    doc.setTextColor(30, 64, 175);
    doc.text('KEY INSIGHTS', 20, yPosition);
    
    yPosition += 8;
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    // Top device type
    const topDevice = Object.entries(analytics.deviceTypes).sort((a, b) => b[1] - a[1])[0];
    if (topDevice) {
      doc.text(`• Most Common Device: ${topDevice[0]} (${topDevice[1]} warranties)`, 25, yPosition);
      yPosition += 5;
    }

    // Top client
    const topClient = Object.entries(analytics.clientDistribution).sort((a, b) => b[1] - a[1])[0];
    if (topClient) {
      doc.text(`• Top Client: ${topClient[0]} (${topClient[1]} warranties)`, 25, yPosition);
      yPosition += 5;
    }

    // Most common warranty period
    const topPeriod = Object.entries(analytics.warrantyPeriods).sort((a, b) => b[1] - a[1])[0];
    if (topPeriod) {
      doc.text(`• Most Common Warranty Period: ${topPeriod[0]} (${topPeriod[1]} warranties)`, 25, yPosition);
      yPosition += 5;
    }

    // Status distribution
    const activePercentage = ((analytics.activeWarranties / analytics.totalWarranties) * 100).toFixed(1);
    doc.text(`• Active Warranty Rate: ${activePercentage}%`, 25, yPosition);
    yPosition += 5;

    // Check if we need a new page
    if (yPosition > pageHeight - 80) {
      doc.addPage();
      yPosition = 20;
    }

    // Detailed Data Table
    yPosition += 15;
    doc.setFontSize(16);
    doc.setTextColor(30, 64, 175);
    doc.text('DETAILED WARRANTY DATA', 20, yPosition);

    // Prepare table data
    const tableData = filteredData.map((warranty, index) => {
      const expiryDate = new Date(
        new Date(warranty.purchase_date).getTime() + 
        parseInt(warranty.warranty_period.replace(' months', '')) * 30 * 24 * 60 * 60 * 1000
      );
      const isActive = expiryDate > new Date();
      
      return [
        (index + 1).toString(),
        warranty.warranty_code || 'N/A',
        warranty.device || 'N/A',
        `${warranty.client.first_name} ${warranty.client.last_name}`,
        new Date(warranty.purchase_date).toLocaleDateString(),
        warranty.warranty_period,
        isActive ? 'Active' : 'Expired'
      ];
    });

    yPosition += 5;

    // Add table
    doc.autoTable({
      startY: yPosition,
      head: [['#', 'Warranty Code', 'Device', 'Client', 'Purchase Date', 'Period', 'Status']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [30, 64, 175],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      bodyStyles: {
        textColor: [0, 0, 0],
        fontSize: 8
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { cellWidth: 25 },
        2: { cellWidth: 35 },
        3: { cellWidth: 40 },
        4: { cellWidth: 25 },
        5: { cellWidth: 20 },
        6: { halign: 'center', cellWidth: 20 }
      },
      margin: { left: 20, right: 20 }
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(107, 114, 128);
    doc.text('Warranty Management System - Confidential', 20, pageHeight - 10);
    doc.text(`Page 1 of 1`, pageWidth - 30, pageHeight - 10);

    // Save the PDF
    const fileName = `Warranty_Report_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  },

  // Enhanced Excel Export
  exportToExcel: (filteredData, searchQuery = '') => {
    const analytics = DownloadService.generateAnalytics(filteredData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();

    // Summary Sheet
    const summaryData = [
      ['WARRANTY MANAGEMENT REPORT'],
      [''],
      ['Generated on:', new Date().toLocaleDateString()],
      ['Generated at:', new Date().toLocaleTimeString()],
      ['Total Records:', filteredData.length],
      ['Filter Applied:', searchQuery || 'None'],
      [''],
      ['EXECUTIVE SUMMARY'],
      ['Metric', 'Value'],
      ['Total Warranties', analytics.totalWarranties],
      ['Active Warranties', analytics.activeWarranties],
      ['Expired Warranties', analytics.expiredWarranties],
      ['Expiring This Month', analytics.expiringThisMonth],
      ['Average Warranty Period (months)', analytics.averageWarrantyPeriod.toFixed(1)],
      ['Unique Clients', Object.keys(analytics.clientDistribution).length],
      [''],
      ['DEVICE DISTRIBUTION'],
      ['Device Type', 'Count']
    ];

    // Add device distribution
    Object.entries(analytics.deviceTypes).forEach(([device, count]) => {
      summaryData.push([device, count]);
    });

    summaryData.push(['']);
    summaryData.push(['WARRANTY PERIOD DISTRIBUTION']);
    summaryData.push(['Period', 'Count']);

    // Add warranty period distribution
    Object.entries(analytics.warrantyPeriods).forEach(([period, count]) => {
      summaryData.push([period, count]);
    });

    const summaryWS = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, summaryWS, 'Summary');

    // Detailed Data Sheet
    const detailedData = filteredData.map((warranty, index) => {
      const purchaseDate = new Date(warranty.purchase_date);
      const warrantyMonths = parseInt(warranty.warranty_period.replace(' months', ''));
      const expiryDate = new Date(purchaseDate.getTime() + warrantyMonths * 30 * 24 * 60 * 60 * 1000);
      const isActive = expiryDate > new Date();
      const daysUntilExpiry = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24));

      return {
        'S/N': index + 1,
        'Warranty Code': warranty.warranty_code || 'N/A',
        'Device': warranty.device || 'N/A',
        'Serial Number': warranty.serial_number || 'N/A',
        'Client Name': `${warranty.client.first_name} ${warranty.client.last_name}`,
        'Client Phone': warranty.client.phone_number || 'N/A',
        'Client Email': warranty.client.email || 'N/A',
        'Purchase Date': purchaseDate.toLocaleDateString(),
        'Warranty Period': warranty.warranty_period,
        'Expiry Date': expiryDate.toLocaleDateString(),
        'Status': isActive ? 'Active' : 'Expired',
        'Days Until Expiry': isActive ? daysUntilExpiry : 'Expired'
      };
    });

    const detailedWS = XLSX.utils.json_to_sheet(detailedData);
    XLSX.utils.book_append_sheet(wb, detailedWS, 'Detailed Data');

    // Analytics Sheet
    const analyticsData = [
      ['ANALYTICS DASHBOARD'],
      [''],
      ['CLIENT ANALYSIS'],
      ['Client Name', 'Warranty Count']
    ];

    Object.entries(analytics.clientDistribution).forEach(([client, count]) => {
      analyticsData.push([client, count]);
    });

    analyticsData.push(['']);
    analyticsData.push(['MONTHLY TRENDS']);
    analyticsData.push(['Month-Year', 'Warranties Purchased']);

    Object.entries(analytics.monthlyTrends).forEach(([month, count]) => {
      analyticsData.push([month, count]);
    });

    const analyticsWS = XLSX.utils.aoa_to_sheet(analyticsData);
    XLSX.utils.book_append_sheet(wb, analyticsWS, 'Analytics');

    // Save the Excel file
    const fileName = `Warranty_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  },

  // Enhanced CSV Export
  exportToCSV: (filteredData) => {
    const csvData = filteredData.map((warranty, index) => {
      const purchaseDate = new Date(warranty.purchase_date);
      const warrantyMonths = parseInt(warranty.warranty_period.replace(' months', ''));
      const expiryDate = new Date(purchaseDate.getTime() + warrantyMonths * 30 * 24 * 60 * 60 * 1000);
      const isActive = expiryDate > new Date();

      return {
        'S/N': index + 1,
        'Warranty Code': warranty.warranty_code || 'N/A',
        'Device': warranty.device || 'N/A',
        'Serial Number': warranty.serial_number || 'N/A',
        'Client Name': `${warranty.client.first_name} ${warranty.client.last_name}`,
        'Client Phone': warranty.client.phone_number || 'N/A',
        'Client Email': warranty.client.email || 'N/A',
        'Purchase Date': purchaseDate.toLocaleDateString(),
        'Warranty Period': warranty.warranty_period,
        'Expiry Date': expiryDate.toLocaleDateString(),
        'Status': isActive ? 'Active' : 'Expired',
        'Generated Date': new Date().toLocaleDateString(),
        'Generated Time': new Date().toLocaleTimeString()
      };
    });

    // Convert to CSV
    const headers = Object.keys(csvData[0] || {});
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Warranty_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

const cleanName = (name) => {
  if (!name) return "";
  return name
    .toString()
    .replace(/[("',)]/g, "")
    .trim();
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
        <div className="p-4 text-blue-100 bg-red-900 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-red-600 text-blue-700 rounded-md hover:bg-red-700"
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
        parseInt(warrantyData.warranty_period.replace(' months', '')) * 30 * 24 * 60 * 60 * 1000
    ).toLocaleDateString();

    return (
      <div
        ref={ref}
        className={`bg-white p-8 border-4 border-blue-600 rounded-xl shadow-2xl ${
          isVisible ? "" : "absolute -top-[9999px] left-0"
        }`}
        style={{ width: "800px", minHeight: "600px" }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-800 mb-2">
            WARRANTY CERTIFICATE
          </h1>
          <p className="text-lg text-gray-600">Official Product Warranty</p>
          <div className="w-full h-1 bg-gradient-to-r from-blue-400 to-blue-600 rounded"></div>
        </div>

        {/* Certificate Number */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-500">Certificate No:</p>
          <p className="text-xl font-bold text-blue-800">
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
                <span className="font-medium text-gray-600">
                  Serial Number:
                </span>
                <p className="text-gray-800 font-mono">
                  {warrantyData.serial_number}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">
                  Purchase Date:
                </span>
                <p className="text-gray-800">
                  {new Date(warrantyData.purchase_date).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="font-medium text-gray-600">
                  Warranty Period:
                </span>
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
                <span className="font-medium text-gray-600">
                  Customer Name:
                </span>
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
          <h3 className="text-lg font-semibold text-blue-800 mb-4">
            Warranty Coverage
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium text-blue-700">Valid Until:</p>
              <p className="text-blue-800 font-semibold">{expiryDate}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">Coverage Type:</p>
              <p className="text-blue-800">Manufacturing Defects</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs text-blue-600">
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
          <div className="mt-4 text-blue-800 font-medium">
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-50">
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
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-gray-700 flex items-center"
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

function WarrantyManagement() {
  const [warrantiesData, setWarrantiesData] = useState([]);
  const [clientsData, setClientsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [warrantiesPerPage, setWarrantiesPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [currentWarranty, setCurrentWarranty] = useState(null);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [numberOfCopies, setNumberOfCopies] = useState(1);
  const REPORT_LOGO = logo;

  // Refs for certificate generation
  const certificateRef = useRef();
  const hiddenCertificateRef = useRef();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [warrantiesRes, clientsRes] = await Promise.all([
          WarrantyService.getAllWarranties(),
          WarrantyService.getClients(),
        ]);

        setWarrantiesData(warrantiesRes.warranties || []);
        setClientsData(clientsRes.users || []);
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
    const uniqueClients = new Set(warrantiesData.map((w) => w.client.id)).size;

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
        color: "bg-gray-500",
      },
      {
        title: "Unique Clients",
        value: uniqueClients,
        icon: faUsers,
        color: "bg-purple-500",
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

  // Generate warranty code
  const generateWarrantyCode = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `WRT-${year}-${random}`;
  };

  // Generate serial number
  const generateSerialNumber = () => {
    return "SN" + Math.random().toString(36).substr(2, 9).toUpperCase();
  };

  // Function to generate certificate as blob
  // Fixed function to generate certificate as blob
 const generateCertificateBlob = async (warrantyData) => {
    return new Promise((resolve, reject) => {
      // Create temporary container
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "absolute";
      tempContainer.style.top = "-9999px";
      tempContainer.style.left = "0";
      tempContainer.style.width = "800px";
      tempContainer.style.minHeight = "800px"; // Increased height
      document.body.appendChild(tempContainer);

      const expiryDate = new Date(
        new Date(warrantyData.purchase_date).getTime() +
          parseInt(warrantyData.warranty_period) * 30 * 24 * 60 * 60 * 1000
      ).toLocaleDateString();

      const certificateElement = document.createElement("div");
      certificateElement.style.width = "800px";
      certificateElement.style.minHeight = "800px"; // Use minHeight instead of fixed height
      certificateElement.style.backgroundColor = "white";
      certificateElement.style.padding = "32px";
      certificateElement.style.border = "4px solid #2563eb";
      certificateElement.style.borderRadius = "8px";
      certificateElement.style.fontFamily = "Arial, sans-serif";
      certificateElement.style.boxSizing = "border-box";

      certificateElement.innerHTML = `
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="font-size: 32px; font-weight: bold; color: #1e40af; margin-bottom: 8px; margin-top: 0;">WARRANTY CERTIFICATE</h1>
        <p style="font-size: 18px; color: #6b7280; margin: 0;">Official Product Warranty</p>
        <div style="width: 100%; height: 4px; background: linear-gradient(to right, #60a5fa, #2563eb); border-radius: 2px; margin-top: 8px;"></div>
      </div>
      
      <div style="text-align: center; margin-bottom: 24px;">
        <p style="font-size: 14px; color: #6b7280; margin: 0;">Certificate No:</p>
        <p style="font-size: 20px; font-weight: bold; color: #1e40af; margin: 4px 0;">${
          warrantyData.warranty_code
        }</p>
      </div>
      
      <div style="margin-bottom: 32px;">
        <div style="display: flex; gap: 32px;">
          <div style="flex: 1; background: #f9fafb; padding: 24px; border-radius: 8px;">
            <h3 style="font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 16px; margin-top: 0;">Product Information</h3>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Device:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.device || warrantyData.device_name
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Serial Number:</span>
              <p style="color: #1f2937; font-family: 'Courier New', monospace; margin: 4px 0;">${
                warrantyData.serial_number
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Purchase Date:</span>
              <p style="color: #1f2937; margin: 4px 0;">${new Date(
                warrantyData.purchase_date
              ).toLocaleDateString()}</p>
            </div>
            <div>
              <span style="font-weight: 500; color: #6b7280; display: block;">Warranty Period:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.warranty_period
              } months</p>
            </div>
          </div>
          
          <div style="flex: 1; background: #f9fafb; padding: 24px; border-radius: 8px;">
            <h3 style="font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 16px; margin-top: 0;">Customer Information</h3>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Customer Name:</span>
              <p style="color: #1f2937; font-weight: 600; margin: 4px 0;">${
                warrantyData.client_name
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Phone Number:</span>
              <p style="color: #1f2937; margin: 4px 0;">${
                warrantyData.client_phone
              }</p>
            </div>
            <div style="margin-bottom: 12px;">
              <span style="font-weight: 500; color: #6b7280; display: block;">Email:</span>
              <p style="color: #1f2937; margin: 4px 0;">${
                warrantyData.client_email
              }</p>
            </div>
            <div>
              <span style="font-weight: 500; color: #6b7280; display: block;">Issue Date:</span>
              <p style="color: #1f2937; margin: 4px 0;">${new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div style="background: #dbeafe; padding: 24px; border-radius: 8px; margin-bottom: 32px;">
        <h3 style="font-size: 18px; font-weight: 600; color: #1e40af; margin-bottom: 16px; margin-top: 0;">Warranty Coverage</h3>
        <div style="margin-bottom: 16px;">
          <div style="display: flex; gap: 32px; font-size: 14px;">
            <div style="flex: 1;">
              <p style="font-weight: 500; color: #1c51b9; margin: 0;">Valid Until:</p>
              <p style="color: #1e40af; font-weight: 600; margin: 4px 0;">${expiryDate}</p>
            </div>
            <div style="flex: 1;">
              <p style="font-weight: 500; color: #1c51b9; margin: 0;">Coverage Type:</p>
              <p style="color: #1e40af; margin: 4px 0;">Manufacturing Defects</p>
            </div>
          </div>
        </div>
        <div>
          <p style="font-size: 12px; color: #2563eb; margin: 0; line-height: 1.4;">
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
        <div style="font-size: 14px; font-weight: 500; color: #1e40af;">
          Authenticated Digital Warranty
        </div>
      </div>
    `;

      tempContainer.appendChild(certificateElement);

      // Wait for fonts and images to load, then calculate actual height
      setTimeout(async () => {
        try {
          // Get the actual height of the content
          const actualHeight = certificateElement.scrollHeight;
          const actualWidth = 800;

          const canvas = await html2canvas(certificateElement, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: "white",
            width: actualWidth,
            height: actualHeight, // Use actual height instead of fixed height
            logging: false,
            scrollX: 0,
            scrollY: 0,
            windowWidth: actualWidth,
            windowHeight: actualHeight,
          });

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
        } catch (error) {
          document.body.removeChild(tempContainer);
          reject(error);
        }
      }, 1000); // Increased timeout to ensure proper rendering
    });
  };

  const handleWarrantySubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const form = e.target;
      const formValues = {
        device: form.device.value,
        client_id: form.client_id.value,
        warranty_period: form.warranty_period.value,
        purchase_date: form.purchase_date.value,
        serial_number: form.serial_number.value || generateSerialNumber(),
      };

      // Get client data
      const selectedClient = clientsData.find(
        (client) => client.id == formValues.client_id
      );

      if (!selectedClient) {
        throw new Error("Selected client not found");
      }

      if (currentWarranty) {
        // Update existing warranty
        const warrantyData = {
          device: formValues.device,
          client: formValues.client_id,
          serial_number: formValues.serial_number,
          purchase_date: formValues.purchase_date,
          warranty_period: formValues.warranty_period,
          warranty_code: currentWarranty.warranty_code,
        };

        // Generate certificate
        const certificateData = {
          device_name: formValues.device,
          client_id: formValues.client_id,
          warranty_period: formValues.warranty_period,
          purchase_date: formValues.purchase_date,
          serial_number: formValues.serial_number,
          warranty_code: currentWarranty.warranty_code,
          client_name: `${selectedClient.first_name} ${selectedClient.last_name}`,
          client_phone: selectedClient.phone_number,
          client_email: selectedClient.email,
        };

        const certificateBlob = await generateCertificateBlob(certificateData);
        const response = await WarrantyService.updateWarranty(
          currentWarranty.id,
          warrantyData,
          certificateBlob
        );

        setWarrantiesData((prev) =>
          prev.map((w) => (w.id === currentWarranty.id ? response : w))
        );
        setMessage("Warranty updated successfully");
      } else {
        // Create new warranty(ies) - Fixed FormData creation
        const responses = [];

        for (let i = 0; i < numberOfCopies; i++) {
          const warrantyData = {
            device: formValues.device,
            client: formValues.client_id, // Note: backend expects 'client', not 'client_id'
            warranty_period: formValues.warranty_period,
            purchase_date: formValues.purchase_date,
            serial_number: formValues.serial_number,
          };

          // Generate unique certificate for each copy
          const uniqueWarrantyCode = generateWarrantyCode();
          const certificateDataCopy = {
            device_name: formValues.device,
            client_id: formValues.client_id,
            warranty_period: formValues.warranty_period,
            purchase_date: formValues.purchase_date,
            serial_number: formValues.serial_number,
            warranty_code: uniqueWarrantyCode,
            client_name: selectedClient
              ? `${selectedClient.first_name} ${selectedClient.last_name}`
              : "",
            client_phone: selectedClient ? selectedClient.phone_number : "",
            client_email: selectedClient ? selectedClient.email : "",
          };

          const certificateBlob = await generateCertificateBlob(
            certificateDataCopy
          );

          console.log(`Creating warranty ${i + 1}:`, warrantyData);

          // Use the updated service method
          const response = await WarrantyService.createWarranty(
            warrantyData,
            certificateBlob
          );
          if (response.error) throw new Error(response.error);
          responses.push(response);
        }

        setWarrantiesData((prev) => [...prev, ...responses]);
        setMessage(
          `${numberOfCopies} warranty(ies) created successfully with certificates`
        );
      }

      setMessageType("success");
      setIsModalOpen(false);
      setCurrentWarranty(null);
      setNumberOfCopies(1);
    } catch (err) {
      console.error("Error submitting warranty:", err);
      setMessage(err.message || "An error occurred while processing warranty");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };
  // Enhanced Render Summary Cards
  const renderSummaryCards = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color.replace(
            "bg-",
            "bg-blue-"
          )} text-white rounded-xl p-4 shadow-lg border border-blue-700 flex items-center hover:scale-105 transition duration-300`}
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

  const renderWarrantyDetailsModal = () =>
    selectedWarranty && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-blue-800">
              Warranty Details
            </h2>
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="text-gray-600 hover:text-gray-900"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-blue-800">Warranty Code</p>
                <p className="font-mono text-gray-800">
                  {selectedWarranty.warranty_code}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Device</p>
                <p className="text-gray-800">{selectedWarranty.device}</p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Client Name</p>
                <p className="text-gray-800">
                  {selectedWarranty.client
                    ? `${selectedWarranty.client.first_name || ""} ${
                        selectedWarranty.client.last_name || ""
                      }`.trim()
                    : "No client data"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Phone Number</p>
                <p className="text-gray-800">
                  {selectedWarranty.client?.phone_number || "N/A"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Email</p>
                <p className="text-gray-800">
                  {selectedWarranty.client?.email || "N/A"}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Serial Number</p>
                <p className="font-mono text-gray-800">
                  {selectedWarranty.serial_number}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Purchase Date</p>
                <p className="text-gray-800">
                  {new Date(
                    selectedWarranty.purchase_date
                  ).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="font-semibold text-blue-800">Warranty Period</p>
                <p className="text-gray-800">
                  {selectedWarranty.warranty_period}
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-200 pt-4">
              <button
                onClick={() => {
                  setIsCertificateModalOpen(true);
                  setIsViewModalOpen(false);
                }}
                className="w-full px-4 py-2 bg-blue-600 text-blue-700 rounded hover:bg-blue-700 flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faCertificate} className="mr-2" />
                View Certificate
              </button>
            </div>
          </div>
        </div>
      </div>
    );

  const renderWarrantiesTable = () => (
    <div className="bg-blue-800 shadow-xl rounded-xl overflow-x-auto border border-blue-700">
      <table className="w-full" id="warranty-table">
        <thead className="bg-blue-900">
          <tr>
            <th className="p-4 text-left text-blue-200">Warranty Code</th>
            <th className="p-3 text-left text-blue-200">Device</th>
            <th className="p-3 text-left text-blue-200">Client</th>
            <th className="p-3 text-left text-blue-200">Purchase Date</th>
            <th className="p-3 text-left text-blue-200">Warranty Period</th>
            <th className="p-3 text-left text-blue-200">Status</th>
            <th className="p-3 text-left text-blue-200">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentWarranties.map((warranty) => {
            const expiryDate = new Date(
              new Date(warranty.purchase_date).getTime() +
                parseInt(warranty.warranty_period) * 30 * 24 * 60 * 60 * 1000
            );
            const isActive = expiryDate > new Date();
            const clientName = warranty.client
              ? `${warranty.client.first_name || ""} ${
                  warranty.client.last_name || ""
                }`.trim()
              : "No Client";
            const clientPhone = warranty.client?.phone_number || "N/A";
            const clientEmail = warranty.client?.email || "N/A";

            return (
              <tr
                key={warranty.id}
                className="border-b border-blue-700 hover:bg-blue-900 transition duration-200"
              >
                <td className="p-4 text-blue-100 font-mono">
                  {warranty.warranty_code}
                </td>
                <td className="p-3 text-blue-100">{warranty.device}</td>
                <td
                  className="p-3 text-blue-100"
                  title={`Phone: ${clientPhone}\nEmail: ${clientEmail}`}
                >
                  {clientName}
                </td>
                <td className="p-3 text-blue-100">
                  {new Date(warranty.purchase_date).toLocaleDateString()}
                </td>
                <td className="p-3 text-blue-100">
                  {warranty.warranty_period}
                </td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isActive
                        ? "bg-green-600 text-white"
                        : "bg-red-600 text-white"
                    }`}
                  >
                    {isActive ? "ACTIVE" : "EXPIRED"}
                  </span>
                </td>
                <td className="p-3 flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedWarranty(warranty);
                      setIsViewModalOpen(true);
                    }}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                    title="View Details"
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </button>
                  <button
                    onClick={() => {
                      setSelectedWarranty(warranty);
                      setIsCertificateModalOpen(true);
                    }}
                    className="text-green-500 hover:text-green-700"
                    title="View Certificate"
                  >
                    <FontAwesomeIcon icon={faCertificate} />
                  </button>
                  <button
                    onClick={() => handleEditWarranty(warranty)}
                    className="px-6 py-3 bg-blue-800 text-white rounded-xl hover:bg-blue-900 border border-blue-700"
                    title="Edit"
                  >
                    <FontAwesomeIcon icon={faEdit} />
                  </button>
                  <button
                    onClick={() => handleDelete(warranty.id)}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700"
                    title="Delete"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Pagination remains the same */}
      <div className="flex justify-between items-center p-4 bg-blue-900 rounded-b-xl">
        <div className="flex items-center space-x-2">
          <span className="text-blue-100">Items per page:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="bg-white text-black border border-gray-700 rounded px-2 py-1"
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
            className="text-blue-100 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <span className="text-blue-100">
            Page {currentPage} of{" "}
            {Math.ceil(filteredData.length / warrantiesPerPage)}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(
                  Math.ceil(filteredData.length / warrantiesPerPage),
                  prev + 1
                )
              )
            }
            disabled={
              currentPage === Math.ceil(filteredData.length / warrantiesPerPage)
            }
            className="text-blue-100 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    </div>
  );

  const handleEditWarranty = (warranty) => {
    setCurrentWarranty(warranty);
    setIsModalOpen(true);

    setTimeout(() => {
      const form = document.querySelector("form");
      if (form) {
        form.elements.device.value = warranty.device;
        form.elements.client_id.value = warranty.client.id;
        form.elements.warranty_period.value = warranty.warranty_period;
        form.elements.purchase_date.value = warranty.purchase_date;
        form.elements.serial_number.value = warranty.serial_number;
      }
    }, 100);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Do you want to delete this warranty?")) return;

    try {
      const response = await WarrantyService.deleteWarranty(id);
      if (response.error) throw new Error(response.error);

      setWarrantiesData((prev) => prev.filter((w) => w.id !== id));
      setMessage("Warranty deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      console.error("Error deleting warranty:", err);
      setMessage(err.message || "Failed to delete warranty");
      setMessageType("error");
    }
  };

const renderDownloadDropdown = () => (
  <div className="relative">
    <button
      onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
      className="bg-white text-black px-4 py-2 rounded flex items-center"
    >
      <FontAwesomeIcon icon={faDownload} className="mr-2" />
      Export
    </button>
    {downloadMenuVisible && (
      <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-700 rounded-lg shadow-lg z-50">
        <button
          onClick={() => {
            DownloadService.exportToPDF(filteredData, searchQuery);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100 text-black flex items-center"
        >
          <FontAwesomeIcon icon={faFile} className="mr-2" /> PDF Report
        </button>
        <button
          onClick={() => {
            DownloadService.exportToExcel(filteredData, searchQuery);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100 text-black flex items-center"
        >
          <FontAwesomeIcon icon={faFileExcel} className="mr-2" /> Excel
        </button>
        <button
          onClick={() => {
            DownloadService.exportToCSV(filteredData);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100 text-black flex items-center"
        >
          <FontAwesomeIcon icon={faFileCsv} className="mr-2" /> CSV
        </button>
      </div>
    )}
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
      <div className="container mx-auto p-6 bg-blue-900 min-h-screen text-white">
        {renderSummaryCards()}

        <div className="bg-blue-800 shadow-xl rounded-xl p-6 mb-8 border border-blue-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">
              Warranty Management
            </h2>
            <div className="flex space-x-4">
              {renderDownloadDropdown()}
              <button
                onClick={() => setIsFilterModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded flex items-center hover:bg-gray-700"
              >
                <FontAwesomeIcon icon={faFilter} className="mr-2" />
                Filter
              </button>
              <button
                onClick={() => {
                  setCurrentWarranty(null);
                  setIsModalOpen(true);
                }}
                className="bg-green-600 text-white px-4 py-2 rounded flex items-center hover:bg-gray-700"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                Add Warranty
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500"
              />
              <input
                type="text"
                placeholder="Search warranties..."
                className="w-full pl-10 pr-4 py-3 bg-blue-900 border border-blue-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Message Display */}
          {message && (
            <div
              className={`mb-4 p-4 rounded-lg ${
                messageType === "success"
                  ? "mb-4 p-4 rounded-xl bg-green-800 text-green-100 border border-green-700"
                  : "mb-4 p-4 rounded-xl bg-red-800 text-red-100 border border-red-700"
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

          {/* Warranties Table */}
          {renderWarrantiesTable()}
        </div>

        {/* Add/Edit Warranty Modal */}
        {isModalOpen && (
          <div className="bg-blue-800 rounded-xl w-full max-w-2xl p-6 border border-blue-700">
            <div className="bg-white rounded-lg w-full max-w-md p-6 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-700">
                  {currentWarranty ? "Edit Warranty" : "Add New Warranty"}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentWarranty(null);
                    setNumberOfCopies(1);
                  }}
                  className="text-gray-400 hover:text-gray-200"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>

              <form onSubmit={handleWarrantySubmit} className="space-y-4">
                <div>
                  <label className="block text-black text-sm font-medium mb-1">
                    Device *
                  </label>
                  <input
                    type="text"
                    name="device"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter device name"
                  />
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
                    Client *
                  </label>
                  <select
                    name="client_id"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a client</option>
                    {clientsData.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.first_name} {client.last_name} -{" "}
                        {client.phone_number}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
                    Warranty Period *
                  </label>
                  <select
                    name="warranty_period"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select warranty period</option>
                    <option value="6 months">6 months</option>
                    <option value="12 months">12 months</option>
                    <option value="18 months">18 months</option>
                    <option value="24 months">24 months</option>
                    <option value="36 months">36 months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
                    Purchase Date *
                  </label>
                  <input
                    type="date"
                    name="purchase_date"
                    required
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
                    Serial Number
                  </label>
                  <input
                    type="text"
                    name="serial_number"
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                    placeholder="Leave blank to auto-generate"
                  />
                </div>

                {/* {!currentWarranty && (
                  <div>
                    <label className="block text-black text-sm font-medium mb-1">
                      Number of Copies
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={numberOfCopies}
                      onChange={(e) =>
                        setNumberOfCopies(parseInt(e.target.value) || 1)
                      }
                      className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )} */}

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setCurrentWarranty(null);
                      setNumberOfCopies(1);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-700 text-black rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-gray-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <FontAwesomeIcon
                          icon={faSpinner}
                          className="animate-spin mr-2"
                        />
                        Processing...
                      </>
                    ) : currentWarranty ? (
                      "Update"
                    ) : (
                      "Create"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Warranty Details Modal */}
        {isViewModalOpen && renderWarrantyDetailsModal()}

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
          <div className="bg-blue-800 rounded-xl w-full max-w-2xl p-6 border border-blue-700">
            <div className="bg-white rounded-lg w-full max-w-md p-6 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-500">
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
                  <label className="block text-black text-sm font-medium mb-1">
                    Client
                  </label>
                  <select
                    value={filters.client}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        client: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black"
                  >
                    <option value="">All Clients</option>
                    {clientsData.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.first_name} {client.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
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
                    className="w-full px-3 py-2 bg-white border border-gray-700 rounded text-black"
                  >
                    <option value="">All Periods</option>
                    <option value="6 months">6 months</option>
                    <option value="12 months">12 months</option>
                    <option value="24 months">24 months</option>
                    <option value="36 months">36 months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-black text-sm font-medium mb-1">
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
                      className="px-3 py-2 bg-white border border-gray-700 rounded text-black"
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
                      className="px-3 py-2 bg-white border border-gray-700 rounded text-black"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setFilters({
                        client: "",
                        device: "",
                        warrantyPeriod: "",
                        dateRange: { start: "", end: "" },
                        sortBy: "",
                        sortOrder: "desc",
                      });
                      setIsFilterModalOpen(false);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-700 text-black rounded hover:bg-gray-600"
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

export default WarrantyManagement;
