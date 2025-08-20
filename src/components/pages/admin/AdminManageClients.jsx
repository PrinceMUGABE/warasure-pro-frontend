/* eslint-disable react/display-name */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import axios from "axios";
import { useNavigate } from "react-router-dom";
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
  faExclamationTriangle,
  faCheck,
  faUserShield,
  faClock,
  faBan,
} from "@fortawesome/free-solid-svg-icons";
import Logo from "../../../assets/pictures/logo.jpg";

import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const API_BASE_URL = "http://127.0.0.1:8000";
import { useTranslation } from "react-i18next";
const token = localStorage.getItem("token");
const CHAT_URL = "http://127.0.0.1:8000/chat/";

// Enhanced Export Utilities
const ExportUtils = {
  // Convert image to base64 for PDF
  imageToBase64: (img) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  },

  // Generate professional PDF report
  exportToPDF: async (data, filters, statistics, userRole) => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    try {
      // Add logo
      const img = new Image();
      img.onload = function() {
        const logoBase64 = ExportUtils.imageToBase64(img);
        
        // Header with logo and title
        pdf.addImage(logoBase64, 'PNG', 15, 15, 30, 20);
        pdf.setFontSize(24);
        pdf.setTextColor(40, 44, 52);
        pdf.text('WARRANTY CLAIMS MANAGEMENT REPORT', 50, 25);
        
        // Report metadata
        pdf.setFontSize(10);
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Generated on: ${new Date().toLocaleDateString('en-US', { 
          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        })}`, 15, 45);
        pdf.text(`Report Type: ${userRole.toUpperCase()} Dashboard Export`, 15, 50);
        pdf.text(`Total Records: ${data.length}`, 15, 55);

        // Executive Summary Section
        pdf.setFontSize(16);
        pdf.setTextColor(40, 44, 52);
        pdf.text('EXECUTIVE SUMMARY', 15, 70);
        
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        let yPosition = 80;
        
        // Key Metrics
        const keyMetrics = [
          `• Total Claims: ${statistics.total_claims}`,
          `• Pending Claims: ${statistics.status_breakdown.pending || 0}`,
          `• Under Review: ${statistics.status_breakdown.under_review || 0}`,
          `• Resolved Claims: ${statistics.status_breakdown.resolved || 0}`,
          `• Rejected Claims: ${statistics.status_breakdown.rejected || 0}`,
          `• High Priority Claims: ${statistics.priority_breakdown.high || 0}`,
          `• Urgent Claims: ${statistics.priority_breakdown.urgent || 0}`
        ];
        
        keyMetrics.forEach(metric => {
          pdf.text(metric, 20, yPosition);
          yPosition += 6;
        });

        // Applied Filters Section
        yPosition += 10;
        pdf.setFontSize(14);
        pdf.setTextColor(40, 44, 52);
        pdf.text('APPLIED FILTERS', 15, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        const activeFilters = Object.entries(filters)
          .filter(([key, value]) => value && value !== '')
          .map(([key, value]) => `${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}: ${value}`);
        
        if (activeFilters.length > 0) {
          activeFilters.forEach(filter => {
            pdf.text(`• ${filter}`, 20, yPosition);
            yPosition += 6;
          });
        } else {
          pdf.text('• No filters applied - showing all data', 20, yPosition);
          yPosition += 6;
        }

        // Analysis Section
        yPosition += 10;
        pdf.setFontSize(14);
        pdf.setTextColor(40, 44, 52);
        pdf.text('KEY INSIGHTS', 15, yPosition);
        yPosition += 10;
        
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        
        // Calculate insights
        const totalClaims = statistics.total_claims;
        const resolvedRate = totalClaims > 0 ? ((statistics.status_breakdown.resolved || 0) / totalClaims * 100).toFixed(1) : 0;
        const urgentRate = totalClaims > 0 ? ((statistics.priority_breakdown.urgent || 0) / totalClaims * 100).toFixed(1) : 0;
        const pendingRate = totalClaims > 0 ? ((statistics.status_breakdown.pending || 0) / totalClaims * 100).toFixed(1) : 0;
        
        const insights = [
          `• Resolution Rate: ${resolvedRate}% of total claims have been resolved`,
          `• Urgent Claims: ${urgentRate}% of claims are marked as urgent priority`,
          `• Pending Processing: ${pendingRate}% of claims are awaiting review`,
          `• Most Common Status: ${Object.entries(statistics.status_breakdown).reduce((a, b) => statistics.status_breakdown[a[0]] > statistics.status_breakdown[b[0]] ? a : b)[0].replace('_', ' ')}`,
          `• Most Common Priority: ${Object.entries(statistics.priority_breakdown).reduce((a, b) => statistics.priority_breakdown[a[0]] > statistics.priority_breakdown[b[0]] ? a : b)[0]}`
        ];
        
        insights.forEach(insight => {
          pdf.text(insight, 20, yPosition);
          yPosition += 6;
        });

        // Detailed Claims Data Table
        yPosition += 15;
        if (yPosition > pageHeight - 50) {
          pdf.addPage();
          yPosition = 20;
        }
        
        pdf.setFontSize(14);
        pdf.setTextColor(40, 44, 52);
        pdf.text('DETAILED CLAIMS DATA', 15, yPosition);
        yPosition += 10;

        // Prepare table data
        const tableColumns = userRole === 'admin' 
          ? ['Claim #', 'Title', 'Client', 'Type', 'Status', 'Priority', 'Created', 'Assigned To']
          : ['Claim #', 'Title', 'Type', 'Status', 'Priority', 'Created'];
        
        const tableRows = data.map(claim => {
          const clientName = claim.claimant 
            ? `${claim.claimant.first_name || ''} ${claim.claimant.last_name || ''}`.trim()
            : 'No Client';
          
          const baseRow = [
            claim.claim_number,
            claim.title.length > 30 ? claim.title.substring(0, 30) + '...' : claim.title,
            claim.claim_type.replace('_', ' '),
            claim.status.replace('_', ' ').toUpperCase(),
            claim.priority.toUpperCase(),
            new Date(claim.created_at).toLocaleDateString()
          ];
          
          if (userRole === 'admin') {
            baseRow.splice(2, 0, clientName);
            baseRow.push(claim.assigned_to ? `${claim.assigned_to.first_name} ${claim.assigned_to.last_name}` : 'Unassigned');
          }
          
          return baseRow;
        });

        // Generate table
        pdf.autoTable({
          head: [tableColumns],
          body: tableRows,
          startY: yPosition,
          styles: {
            fontSize: 8,
            cellPadding: 3,
          },
          headStyles: {
            fillColor: [41, 128, 185],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [245, 245, 245]
          },
          columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: userRole === 'admin' ? 35 : 40 },
            2: { cellWidth: userRole === 'admin' ? 30 : 25 },
            3: { cellWidth: userRole === 'admin' ? 25 : 25 },
            4: { cellWidth: userRole === 'admin' ? 20 : 20 },
            5: { cellWidth: userRole === 'admin' ? 20 : 25 },
            6: { cellWidth: userRole === 'admin' ? 25 : 30 },
            7: userRole === 'admin' ? { cellWidth: 30 } : undefined
          }
        });

        // Footer
        const finalY = pdf.lastAutoTable.finalY || yPosition + 50;
        if (finalY > pageHeight - 30) {
          pdf.addPage();
        }
        
        pdf.setFontSize(8);
        pdf.setTextColor(120, 120, 120);
        pdf.text('This report was generated automatically by the Warranty Claims Management System', 15, pageHeight - 20);
        pdf.text(`Page 1 of ${pdf.internal.getNumberOfPages()}`, pageWidth - 30, pageHeight - 20);

        // Save the PDF
        pdf.save(`Claims_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      };
      
      img.onerror = function() {
        // Fallback without logo
        ExportUtils.generatePDFWithoutLogo(pdf, data, filters, statistics, userRole);
      };
      
      img.src = Logo;
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Fallback without logo
      ExportUtils.generatePDFWithoutLogo(pdf, data, filters, statistics, userRole);
    }
  },

  // Fallback PDF generation without logo
  generatePDFWithoutLogo: (pdf, data, filters, statistics, userRole) => {
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    
    // Header without logo
    pdf.setFontSize(20);
    pdf.setTextColor(40, 44, 52);
    pdf.text('WARRANTY CLAIMS MANAGEMENT REPORT', 15, 25);
    
    // Continue with the rest of the report generation...
    // (Same content as above but starting from report metadata)
    pdf.setFontSize(10);
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 15, 35);
    pdf.text(`Total Records: ${data.length}`, 15, 40);
    
    pdf.save(`Claims_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // Enhanced Excel export
  exportToExcel: (data, filters, statistics, userRole) => {
    const workbook = XLSX.utils.book_new();
    
    // Summary Sheet
    const summaryData = [
      ['WARRANTY CLAIMS MANAGEMENT REPORT'],
      [''],
      ['Report Generated:', new Date().toLocaleDateString()],
      ['User Role:', userRole.toUpperCase()],
      ['Total Records:', data.length],
      [''],
      ['EXECUTIVE SUMMARY'],
      ['Total Claims:', statistics.total_claims],
      ['Pending Claims:', statistics.status_breakdown.pending || 0],
      ['Under Review:', statistics.status_breakdown.under_review || 0],
      ['Resolved Claims:', statistics.status_breakdown.resolved || 0],
      ['Rejected Claims:', statistics.status_breakdown.rejected || 0],
      [''],
      ['PRIORITY BREAKDOWN'],
      ['Low Priority:', statistics.priority_breakdown.low || 0],
      ['Medium Priority:', statistics.priority_breakdown.medium || 0],
      ['High Priority:', statistics.priority_breakdown.high || 0],
      ['Urgent Priority:', statistics.priority_breakdown.urgent || 0],
      [''],
      ['APPLIED FILTERS']
    ];
    
    // Add filter information
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '') {
        summaryData.push([key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()) + ':', value]);
      }
    });
    
    const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    // Claims Data Sheet
    const claimsData = data.map(claim => ({
      'Claim Number': claim.claim_number,
      'Title': claim.title,
      'Client Name': claim.claimant ? `${claim.claimant.first_name} ${claim.claimant.last_name}` : 'No Client',
      'Client Phone': claim.claimant?.phone_number || 'N/A',
      'Client Email': claim.claimant?.email || 'N/A',
      'Claim Type': claim.claim_type.replace('_', ' '),
      'Status': claim.status.replace('_', ' ').toUpperCase(),
      'Priority': claim.priority.toUpperCase(),
      'Description': claim.description,
      'Issue Date': claim.issue_date,
      'Created At': new Date(claim.created_at).toLocaleDateString(),
      'Updated At': new Date(claim.updated_at).toLocaleDateString(),
      'Assigned To': userRole === 'admin' && claim.assigned_to 
        ? `${claim.assigned_to.first_name} ${claim.assigned_to.last_name}` 
        : userRole === 'admin' ? 'Unassigned' : 'N/A',
      'Admin Notes': userRole === 'admin' ? claim.admin_notes || 'No notes' : 'N/A',
      'Resolution Notes': userRole === 'admin' ? claim.resolution_notes || 'No resolution notes' : 'N/A',
      'Approved Amount': claim.approved_amount ? `$${claim.approved_amount.toFixed(2)}` : 'N/A'
    }));
    
    const claimsSheet = XLSX.utils.json_to_sheet(claimsData);
    XLSX.utils.book_append_sheet(workbook, claimsSheet, 'Claims Data');
    
    // Save the Excel file
    XLSX.writeFile(workbook, `Claims_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // Enhanced CSV export
  exportToCSV: (data, userRole) => {
    const csvData = data.map(claim => ({
      'Claim_Number': claim.claim_number,
      'Title': claim.title,
      'Client_Name': claim.claimant ? `${claim.claimant.first_name} ${claim.claimant.last_name}` : 'No Client',
      'Client_Phone': claim.claimant?.phone_number || 'N/A',
      'Client_Email': claim.claimant?.email || 'N/A',
      'Claim_Type': claim.claim_type,
      'Status': claim.status,
      'Priority': claim.priority,
      'Description': claim.description,
      'Issue_Date': claim.issue_date,
      'Created_At': claim.created_at,
      'Updated_At': claim.updated_at,
      'Assigned_To': userRole === 'admin' && claim.assigned_to 
        ? `${claim.assigned_to.first_name} ${claim.assigned_to.last_name}` 
        : userRole === 'admin' ? 'Unassigned' : 'N/A',
      'Admin_Notes': userRole === 'admin' ? claim.admin_notes || '' : 'N/A',
      'Resolution_Notes': userRole === 'admin' ? claim.resolution_notes || '' : 'N/A',
      'Approved_Amount': claim.approved_amount || ''
    }));
    
    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      ).join(',')
    );
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `Claims_Report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
};

const ClaimService = {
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

  getAllClaims: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/claims/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await ClaimService.handleResponse(response);
      console.log("Fetched claims: ", data);
      return data;
    } catch (error) {
      console.error("Error fetching claims:", error);
      throw error;
    }
  },

  getClientClaims: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/client/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // Check if response is forbidden
      if (response.status === 403) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Client access required");
      }

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching client claims:", error);
      throw error;
    }
  },

  getClaimDetail: async (claimId) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/${claimId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await ClaimService.handleResponse(response);
      return data;
    } catch (error) {
      console.error("Error fetching claim detail:", error);
      throw error;
    }
  },

  createClaim: async (claimData) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/create/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(claimData),
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in createClaim:", error);
      throw error;
    }
  },

  updateClaimStatus: async (claimId, updateData) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `${API_BASE_URL}/claim/update-status/${claimId}/`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        }
      );

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in updateClaimStatus:", error);
      throw error;
    }
  },
  updateClaim: async (claimId, claimData) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(
        `${API_BASE_URL}/claim/update-status/${claimId}/`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(claimData),
        }
      );

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error updating claim:", error);
      throw error;
    }
  },

  assignClaim: async (claimId, adminId) => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/assign/${claimId}/`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ admin_id: adminId }),
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error in assignClaim:", error);
      throw error;
    }
  },

  getClaimStatistics: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/claim/statistics/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching claim statistics:", error);
      throw error;
    }
  },

  getAdmins: async () => {
    try {
      const token = ClaimService.getToken();
      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${API_BASE_URL}/admins/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      return await ClaimService.handleResponse(response);
    } catch (error) {
      console.error("Error fetching admins:", error);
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

function ClaimManagement() {
  const [claimsData, setClaimsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [claimsPerPage, setClaimsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentClaim, setCurrentClaim] = useState(null);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [admins, setAdmins] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [userRole, setUserRole] = useState("client");
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);
  const { t } = useTranslation();
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  const calculateStatistics = (claims) => {
    const statusCounts = {
      pending: 0,
      under_review: 0,
      resolved: 0,
      rejected: 0,
    };

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0,
    };

    claims.forEach((claim) => {
      statusCounts[claim.status] = (statusCounts[claim.status] || 0) + 1;
      priorityCounts[claim.priority] =
        (priorityCounts[claim.priority] || 0) + 1;
    });

    return {
      total_claims: claims.length,
      status_breakdown: statusCounts,
      priority_breakdown: priorityCounts,
    };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem("token");
        let role = "client"; // default role
        const userDataString = localStorage.getItem("userData");

        if (userDataString) {
          try {
            const userData = JSON.parse(userDataString);
            console.log("Parsed user details: ", userData);
            role = userData.role || role;
            console.log("User role: ", role);
            setUserRole(role);
            setCurrentUser(userData); // Store the entire user object
            console.log("User role:", role);
          } catch (error) {
            console.error("Error parsing user data:", error);
          }
        }

        let claimsRes;
        if (role === "admin") {
          claimsRes = await ClaimService.getAllClaims();
        } else {
          try {
            claimsRes = await ClaimService.getClientClaims();
            console.log("Client claims response:", claimsRes);
          } catch (error) {
            if (error.message.includes("Client access required")) {
              claimsRes = await ClaimService.getAllClaims();
            } else {
              throw error;
            }
          }
        }

        const adminsRes =
          role === "admin" ? await ClaimService.getAdmins() : { admins: [] };

        console.log("Retrieved claims: ", claimsRes);

        setClaimsData(claimsRes?.claims || []);
        setAdmins(adminsRes?.admins || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage(error.message || t("failed_load_data"));
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [t]);

  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    claimType: "",
    assignedTo: "",
    sortBy: "",
    sortOrder: "desc",
  });

  // Summary data calculation
  const summaryData = React.useMemo(() => {
    const stats = calculateStatistics(claimsData);

    return [
      {
        title: t("total_claims"),
        value: stats.total_claims || 0,
        icon: faShield,
        color: "bg-blue-100 text-blue-800",
      },
      {
        title: t("pending"),
        value: stats.status_breakdown.pending || 0,
        icon: faClock,
        color: "bg-yellow-100 text-yellow-800",
      },
      {
        title: t("under_review"),
        value: stats.status_breakdown.under_review || 0,
        icon: faUserShield,
        color: "bg-purple-100 text-purple-800",
      },
      {
        title: t("resolved"),
        value: stats.status_breakdown.resolved || 0,
        icon: faCheck,
        color: "bg-green-100 text-green-800",
      },
      {
        title: t("rejected"),
        value: stats.status_breakdown.rejected || 0,
        icon: faBan,
        color: "bg-red-100 text-red-800",
      },
      {
        title: t("approved"),
        value: stats.status_breakdown.approved || 0,
        icon: faCheck,
        color: "bg-gray-600 text-white",
      },
    ];
  }, [claimsData, userRole, t, currentUser?.id]);

  const filteredData = useMemo(() => {
    return claimsData.filter((claim) => {
      // Search query filter
      const clientMatch = claim.claimant
        ? `${claim.claimant.first_name} ${claim.claimant.last_name}`
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        : false;

      const titleMatch = claim.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const claimNumberMatch = claim.claim_number
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const searchMatch =
        searchQuery === "" || clientMatch || titleMatch || claimNumberMatch;

      // Status filter
      const statusMatch =
        filters.status === "" || claim.status === filters.status;

      // Priority filter
      const priorityMatch =
        filters.priority === "" || claim.priority === filters.priority;

      // Claim type filter
      const claimTypeMatch =
        filters.claimType === "" || claim.claim_type === filters.claimType;

      // Assigned to filter (only for admins)
      let assignedMatch = true;
      if (userRole === "admin" && filters.assignedTo) {
        if (filters.assignedTo === "me") {
          assignedMatch =
            claim.assigned_to && claim.assigned_to.id === currentUser?.id;
        } else if (filters.assignedTo === "unassigned") {
          assignedMatch = !claim.assigned_to;
        } else {
          assignedMatch =
            claim.assigned_to &&
            claim.assigned_to.id.toString() === filters.assignedTo;
        }
      }

      return (
        searchMatch &&
        statusMatch &&
        priorityMatch &&
        claimTypeMatch &&
        assignedMatch
      );
    });
  }, [claimsData, searchQuery, filters, userRole, currentUser?.id]);

  // Calculate statistics for filtered data
  const filteredStatistics = useMemo(() => {
    return calculateStatistics(filteredData);
  }, [filteredData]);

  const currentClaims = filteredData.slice(
    (currentPage - 1) * claimsPerPage,
    currentPage * claimsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-900 text-yellow-400";
      case "under_review":
        return "bg-purple-900 text-purple-400";
      case "approved":
        return "bg-blue-900 text-blue-400";
      case "rejected":
        return "bg-red-900 text-red-400";
      case "resolved":
        return "bg-green-900 text-green-400";
      default:
        return "bg-gray-900 text-gray-400";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "low":
        return "bg-green-900 text-green-400";
      case "medium":
        return "bg-blue-900 text-blue-400";
      case "high":
        return "bg-yellow-900 text-yellow-400";
      case "urgent":
        return "bg-red-900 text-red-400";
      default:
        return "bg-gray-900 text-gray-400";
    }
  };

  const renderSummaryCards = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
      {summaryData.map((card, index) => (
        <div
          key={index}
          className={`${card.color
            .replace("bg-", "bg-blue-")
            .replace(
              "text-",
              "text-blue-"
            )} rounded-xl p-4 shadow-lg border border-blue-700 flex items-center hover:scale-105 transition duration-300`}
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

  const renderClaimDetailsModal = () =>
    selectedClaim && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-blue-800">Claim Details</h2>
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
                <p className="font-semibold text-gray-600">Claim Number</p>
                <p className="font-mono text-gray-800">
                  {selectedClaim.claim_number}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Status</p>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                    selectedClaim.status
                  )}`}
                >
                  {selectedClaim.status.replace("_", " ").toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Priority</p>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                    selectedClaim.priority
                  )}`}
                >
                  {selectedClaim.priority.toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Claim Type</p>
                <p className="text-gray-800 capitalize">
                  {selectedClaim.claim_type.replace("_", " ")}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Created At</p>
                <p className="text-gray-800">
                  {new Date(selectedClaim.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Last Updated</p>
                <p className="text-gray-800">
                  {new Date(selectedClaim.updated_at).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-semibold text-gray-600 mb-2">
                Claim Information
              </h3>
              <div className="space-y-2">
                <div>
                  <p className="font-semibold text-gray-600">Title</p>
                  <p className="text-gray-800">{selectedClaim.title}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">
                    {t("description")}
                  </p>
                  <div className="flex items-start">
                    <p className="text-gray-800">
                      {selectedClaim.description.length > 20
                        ? `${selectedClaim.description.substring(0, 20)}...`
                        : selectedClaim.description}
                    </p>
                    {selectedClaim.description.length > 20 && (
                      <button
                        onClick={() => setIsDescriptionModalOpen(true)}
                        className="ml-2 text-blue-600 hover:text-blue-800 text-sm"
                      >
                        {t("read_more")}
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Issue Date</p>
                  <p className="text-gray-800">
                    {new Date(selectedClaim.issue_date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <h3 className="font-semibold text-gray-600 mb-2">
                Client Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-semibold text-gray-600">Client Name</p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.first_name}{" "}
                    {selectedClaim.claimant.last_name}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Phone Number</p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.phone_number}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-gray-600">Email</p>
                  <p className="text-gray-800">
                    {selectedClaim.claimant.email}
                  </p>
                </div>
              </div>
            </div>

            {selectedClaim.warranty && (
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-600 mb-2">
                  Warranty Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-gray-600">Device</p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.device}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">Serial Number</p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.serial_number}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">Purchase Date</p>
                    <p className="text-gray-800">
                      {new Date(
                        selectedClaim.warranty.purchase_date
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      Warranty Period
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.warranty.warranty_period}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {userRole === "admin" && (
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-600 mb-2">
                  Admin Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="font-semibold text-gray-600">Assigned To</p>
                    <p className="text-gray-800">
                      {selectedClaim.assigned_to
                        ? `${selectedClaim.assigned_to.first_name} ${selectedClaim.assigned_to.last_name}`
                        : "Unassigned"}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">Admin Notes</p>
                    <p className="text-gray-800 whitespace-pre-line">
                      {selectedClaim.admin_notes || "No notes available"}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      Resolution Notes
                    </p>
                    <p className="text-gray-800 whitespace-pre-line">
                      {selectedClaim.resolution_notes ||
                        "No resolution notes available"}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-600">
                      Approved Amount
                    </p>
                    <p className="text-gray-800">
                      {selectedClaim.approved_amount
                        ? `${selectedClaim.approved_amount.toFixed(2)}`
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {userRole === "admin" && (
              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-600 mb-2">
                  Update Status
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        className="w-full px-3 py-2 border text-gray-700 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        value={selectedClaim.status}
                        onChange={(e) =>
                          setSelectedClaim({
                            ...selectedClaim,
                            status: e.target.value,
                          })
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="under_review">Under Review</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority
                      </label>
                      <select
                        className="w-full px-3 py-2 border text-gray-700 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        value={selectedClaim.priority}
                        onChange={(e) =>
                          setSelectedClaim({
                            ...selectedClaim,
                            priority: e.target.value,
                          })
                        }
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Admin Notes
                    </label>
                    <textarea
                      className="w-full px-3 text-gray-700 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      rows="3"
                      value={selectedClaim.admin_notes || ""}
                      onChange={(e) =>
                        setSelectedClaim({
                          ...selectedClaim,
                          admin_notes: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Resolution Notes
                    </label>
                    <textarea
                      className="w-full px-3 py-2 text-gray-700 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      rows="3"
                      value={selectedClaim.resolution_notes || ""}
                      onChange={(e) =>
                        setSelectedClaim({
                          ...selectedClaim,
                          resolution_notes: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => setIsViewModalOpen(false)}
                      className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          setIsSubmitting(true);
                          const response = await ClaimService.updateClaimStatus(
                            selectedClaim.id,
                            {
                              status: selectedClaim.status,
                              priority: selectedClaim.priority,
                              admin_notes: selectedClaim.admin_notes,
                              resolution_notes: selectedClaim.resolution_notes,
                            }
                          );
                          setClaimsData((prev) =>
                            prev.map((c) =>
                              c.id === selectedClaim.id ? response : c
                            )
                          );
                          setMessage("Claim updated successfully");
                          setMessageType("success");
                          setIsViewModalOpen(false);
                        } catch (error) {
                          console.error("Error updating claim:", error);
                          setMessage(error.message || "Failed to update claim");
                          setMessageType("error");
                        } finally {
                          setIsSubmitting(false);
                        }
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <FontAwesomeIcon
                            icon={faSpinner}
                            className="animate-spin mr-2"
                          />
                          Updating...
                        </>
                      ) : (
                        "Update Claim"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );

  const renderClaimsTable = () => (
    <div className="bg-blue-800 shadow-xl rounded-xl overflow-x-auto border border-blue-700">
      <table className="w-full">
        <thead className="bg-blue-900">
          <tr>
            <th className="p-4 text-left text-blue-200">Claim Number</th>
            <th className="p-3 text-left text-gray-300">Title</th>
            {userRole === "admin" && (
              <th className="p-3 text-left text-gray-300">Client</th>
            )}
            <th className="p-3 text-left text-gray-300">Type</th>
            <th className="p-3 text-left text-gray-300">Status</th>
            <th className="p-3 text-left text-gray-300">Priority</th>
            <th className="p-3 text-left text-gray-300">Created</th>
            <th className="p-3 text-left text-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentClaims.map((claim) => {
            const clientName = claim.claimant
              ? `${claim.claimant.first_name || ""} ${
                  claim.claimant.last_name || ""
                }`.trim()
              : "No Client";

            return (
              <tr
                key={claim.id}
                className="border-b border-blue-700 hover:bg-blue-900 transition duration-200"
              >
                <td className="p-4 text-blue-100 font-mono">
                  {claim.claim_number}
                </td>
                <td className="p-3 text-gray-300">{claim.title}</td>
                {userRole === "admin" && (
                  <td
                    className="p-3 text-gray-300"
                    title={`Phone: ${claim.claimant?.phone_number || "N/A"}`}
                  >
                    {clientName}
                  </td>
                )}
                <td className="p-3 text-gray-300 capitalize">
                  {claim.claim_type.replace("_", " ")}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                      claim.status
                    )}`}
                  >
                    {claim.status.replace("_", " ").toUpperCase()}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(
                      claim.priority
                    )}`}
                  >
                    {claim.priority.toUpperCase()}
                  </span>
                </td>
                <td className="p-3 text-gray-300">
                  {new Date(claim.created_at).toLocaleDateString()}
                </td>
                <td className="p-3 flex space-x-2">
                  <button
                    onClick={async () => {
                      try {
                        setIsLoading(true);
                        const claimDetail = await ClaimService.getClaimDetail(
                          claim.id
                        );
                        setSelectedClaim(claimDetail);
                        setIsViewModalOpen(true);
                      } catch (error) {
                        console.error("Error fetching claim detail:", error);
                        setMessage("Failed to load claim details");
                        setMessageType("error");
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    className="px-6 py-3 bg-blue-800 text-white rounded-xl hover:bg-blue-900 border border-blue-700"
                    title="View Details"
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </button>
                  {/* Debug log */}
                  {console.log("Current user role:", userRole)}
                  {userRole === "admin" && (
                    <>
                      <button
                        onClick={() => handleEditClaim(claim)}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                        title="Edit"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                      <button
                        onClick={() => handleDelete(claim.id)}
                        className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700"
                        title="Delete"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>

                      <button
                        onClick={() => handleSendMessage(claim)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Send message
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="flex justify-between items-center p-4 bg-blue-900 rounded-b-xl">
        <div className="flex items-center space-x-2">
          <span className="text-gray-300">Items per page:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="bg-gray-900 text-gray-300 border border-gray-700 rounded px-2 py-1"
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
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <span className="text-gray-300">
            Page {currentPage} of{" "}
            {Math.ceil(filteredData.length / claimsPerPage)}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(
                  Math.ceil(filteredData.length / claimsPerPage),
                  prev + 1
                )
              )
            }
            disabled={
              currentPage === Math.ceil(filteredData.length / claimsPerPage)
            }
            className="text-gray-300 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    </div>
  );

  const handleEditClaim = (claim) => {
    setCurrentClaim({
      ...claim,
      // Convert dates to format expected by date inputs
      issue_date: claim.issue_date.split("T")[0],
      warranty_id: claim.warranty?.id || "",
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this claim?")) return;

    try {
      const token = ClaimService.getToken();
      const response = await fetch(`${API_BASE_URL}/claim/delete/${id}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete claim");
      }

      setClaimsData((prev) => prev.filter((c) => c.id !== id));
      setMessage("Claim deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      console.error("Error deleting claim:", err);
      setMessage(err.message || "Failed to delete claim");
      setMessageType("error");
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const form = e.target;
      const formValues = {
        warranty_id: form.warranty_id.value,
        claim_type: form.claim_type.value,
        title: form.title.value,
        description: form.description.value,
        issue_date: form.issue_date.value,
        priority: form.priority.value,
        status: form.status.value,
      };

      let response;
      if (currentClaim) {
        // Update existing claim
        response = await ClaimService.updateClaim(currentClaim.id, formValues);
        setClaimsData((prev) =>
          prev.map((c) => (c.id === currentClaim.id ? response : c))
        );
        setMessage("Claim updated successfully");
      } else {
        // Create new claim
        response = await ClaimService.createClaim(formValues);
        setClaimsData((prev) => [...prev, response]);
        setMessage("Claim created successfully");
      }

      setMessageType("success");
      setIsModalOpen(false);
    } catch (err) {
      console.error("Error submitting claim:", err);
      setMessage(err.message || "An error occurred while processing claim");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

const renderDownloadDropdown = () => (
  <div className="relative">
    <button
      onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
      className="bg-gray-800 text-gray-300 px-4 py-2 rounded flex items-center"
    >
      <FontAwesomeIcon icon={faDownload} className="mr-2" />
      Export
    </button>
    {downloadMenuVisible && (
      <div className="absolute right-0 mt-2 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-lg z-50">
        <button
          onClick={() => {
            ExportUtils.exportToPDF(filteredData, filters, filteredStatistics, userRole);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-800 text-gray-300 flex items-center"
        >
          <FontAwesomeIcon icon={faFile} className="mr-2" /> PDF Report
        </button>
        <button
          onClick={() => {
            ExportUtils.exportToExcel(filteredData, filters, filteredStatistics, userRole);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-800 text-gray-300 flex items-center"
        >
          <FontAwesomeIcon icon={faFileExcel} className="mr-2" /> Excel
        </button>
        <button
          onClick={() => {
            ExportUtils.exportToCSV(filteredData, userRole);
            setDownloadMenuVisible(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-800 text-gray-300 flex items-center"
        >
          <FontAwesomeIcon icon={faFileCsv} className="mr-2" /> CSV
        </button>
      </div>
    )}
  </div>
);

const handleSendMessage = async (claim) => {
  try {
    console.log("Handling send message for claim:", claim.id);
    
    // First check if the claim has a chat_room property
    if (claim.chat_room?.id) {
      console.log("Chat room exists, navigating to it");
      navigate(`/admin/chat/${claim.chat_room.id}`, {
        state: {
          claimId: claim.id,
          claimTitle: claim.title,
          chatRoomId: claim.chat_room.id,
        },
      });
      return;
    }

    // If no chat room exists, try to create one
    try {
      console.log("Creating new chat room for claim:", claim.id);
      const response = await axios.post(
        `${CHAT_URL}rooms/create/${claim.id}/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data?.id) {
        console.log("Successfully created chat room:", response.data.id);
        navigate(`/admin/chat/${response.data.id}`, {
          state: {
            claimId: claim.id,
            claimTitle: claim.title,
            chatRoomId: response.data.id,
          },
        });
      }
    } catch (createError) {
      console.log("Create error:", createError.response?.data);
      
      // If creation fails because room exists, try to fetch existing room
      if (createError.response?.status === 400 && 
          createError.response?.data?.error === "Chat room already exists for this claim") {
        
        // Fetch the existing chat room for this claim
        const roomResponse = await axios.get(
          `${CHAT_URL}rooms/claim/${claim.id}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        if (roomResponse.data?.id) {
          console.log("Fetched existing chat room:", roomResponse.data.id);
          navigate(`/admin/chat/${roomResponse.data.id}`, {
            state: {
              claimId: claim.id,
              claimTitle: claim.title,
              chatRoomId: roomResponse.data.id,
            },
          });
        }
      } else {
        throw createError;
      }
    }
  } catch (error) {
    console.error("Error accessing chat room:", error);
    setMessage("Failed to access chat room. Please try again.");
    setMessageType("error");
  }
};




  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <FontAwesomeIcon
          icon={faSpinner}
          className="animate-spin text-4xl text-blue-500"
        />
        <span className="ml-2 text-lg">Loading claims...</span>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto p-6 bg-blue-900 min-h-screen text-white">
        {renderSummaryCards()}

        <div className="bg-blue-900 shadow-md rounded-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">
              Claim Management
            </h2>
            <div className="flex space-x-4">
              {renderDownloadDropdown()}
              <button
                onClick={() => setIsFilterModalOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded flex items-center hover:bg-blue-700"
              >
                <FontAwesomeIcon icon={faFilter} className="mr-2" />
                Filter
              </button>
              {userRole === "client" && (
                <button
                  onClick={() => {
                    setCurrentClaim(null);
                    setIsModalOpen(true);
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded flex items-center hover:bg-green-700"
                >
                  <FontAwesomeIcon icon={faPlus} className="mr-2" />
                  New Claim
                </button>
              )}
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
                placeholder="Search claims..."
                className="w-full pl-10 pr-4 py-3 bg-blue-900 border border-blue-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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

          {/* Claims Table */}
          {renderClaimsTable()}
        </div>

        {/* Add/Edit Claim Modal */}
        {isModalOpen && (
          <div className="bg-blue-800 rounded-xl w-full max-w-2xl p-6 border border-blue-700">
            <div className="bg-gray-900 rounded-lg w-full max-w-md p-6 border border-gray-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-500">
                  {currentClaim ? "Edit Claim" : "Create New Claim"}
                </h2>
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setCurrentClaim(null);
                  }}
                  className="text-gray-400 hover:text-gray-200"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>

              <form onSubmit={handleClaimSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Warranty ID *
                  </label>
                  <input
                    type="text"
                    name="warranty_id"
                    required
                    readOnly
                    defaultValue={currentClaim?.warranty_id || ""}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter warranty ID"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Claim Type *
                  </label>
                  <select
                    name="claim_type"
                    required
                    defaultValue={currentClaim?.claim_type || ""}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select claim type</option>
                    <option value="defect">Product Defect</option>
                    <option value="damage">Accidental Damage</option>
                    <option value="malfunction">Malfunction</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    required
                    defaultValue={currentClaim?.title || ""}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter claim title"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    required
                    rows="4"
                    defaultValue={currentClaim?.description || ""}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe the issue in detail"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Issue Date *
                  </label>
                  <input
                    type="date"
                    name="issue_date"
                    required
                    readOnly
                    defaultValue={currentClaim?.issue_date || ""}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Priority *
                  </label>
                  <select
                    name="priority"
                    required
                    defaultValue={currentClaim?.priority || "medium"}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Status *
                  </label>
                  <select
                    name="status"
                    required
                    defaultValue={currentClaim?.status || "pending"}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setCurrentClaim(null);
                    }}
                    className="flex-1 px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <FontAwesomeIcon
                          icon={faSpinner}
                          className="animate-spin mr-2"
                        />
                        Processing...
                      </>
                    ) : currentClaim ? (
                      "Update Claim"
                    ) : (
                      "Create Claim"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Claim Details Modal */}
        {isViewModalOpen && renderClaimDetailsModal()}

        {/* Filter Modal */}
        {isFilterModalOpen && (
          <div className="bg-blue-800 rounded-xl w-full max-w-2xl p-6 border border-blue-700">
            <div className="bg-blue-900 rounded-lg w-full max-w-md p-6 border border-white">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-blue-500">
                  Filter Claims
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
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-blue-800 border border-white rounded text-black"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Priority
                  </label>
                  <select
                    value={filters.priority}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                  >
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-300 text-sm font-medium mb-1">
                    Claim Type
                  </label>
                  <select
                    value={filters.claimType}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        claimType: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                  >
                    <option value="">All Types</option>
                    <option value="defect">Product Defect</option>
                    <option value="damage">Accidental Damage</option>
                    <option value="malfunction">Malfunction</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* {userRole === "admin" && (
                  <div>
                    <label className="block text-gray-300 text-sm font-medium mb-1">
                      Assigned To
                    </label>
                    <select
                      value={filters.assignedTo}
                      onChange={(e) =>
                        setFilters((prev) => ({
                          ...prev,
                          assignedTo: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                    >
                      <option value="">All Assignees</option>
                      <option value="me">Assigned to Me</option>
                      <option value="unassigned">Unassigned</option>
                      {admins.map((admin) => (
                        <option key={admin.id} value={admin.id.toString()}>
                          {admin.first_name} {admin.last_name}
                        </option>
                      ))}
                    </select>
                  </div>
                )} */}

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={() => {
                      setFilters({
                        status: "",
                        priority: "",
                        claimType: "",
                        assignedTo: "",
                        sortBy: "",
                        sortOrder: "desc",
                      });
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

        {isDescriptionModalOpen && selectedClaim && (
          <div className="bg-blue-800 rounded-xl w-full max-w-2xl p-6 border border-blue-700">
            <div className="bg-white rounded-lg w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                  {t("full_description")}
                </h2>
                <button
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="whitespace-pre-line text-gray-800">
                {selectedClaim.description}
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {t("close")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}

export default ClaimManagement;
