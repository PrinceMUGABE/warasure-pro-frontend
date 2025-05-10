/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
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
} from "@fortawesome/free-solid-svg-icons";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
// import { useTransition } from "react-i18next";
import mapData from "../../mapData/mapData.json";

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

function Admin_Manage_Lawyers() {
  const [lawyersData, setLawyersData] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [lawyersPerPage, setLawyersPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentLawyer, setCurrentLawyer] = useState(null);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSpecializations, setSelectedSpecializations] = useState([]);
  const [allDistricts, setAllDistricts] = useState([]);
  const [allSectors, setAllSectors] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedSector, setSelectedSector] = useState("");

  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);


  const navigate = useNavigate();
  // const { t } = useTransition();

  const BASE_URL = "http://127.0.0.1:8000/lawyer/";
  const SPECIALIZATION_URL =
    "http://127.0.0.1:8000/specialization/specializations/";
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

  // Modified data fetching function
  const handleFetchLawyers = async () => {
    try {
      const res = await axios.get(`${BASE_URL}lawyers/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Extract the actual data array from the response
      const lawyers = res.data.data || [];
      console.log("Lawyers: ", lawyers);

      setLawyersData(lawyers);
      setTotalPages(Math.ceil(lawyers.length / lawyersPerPage));
    } catch (err) {
      console.error("Error fetching lawyers:", err);
      setMessage("Error fetching lawyers. Please try again.");
      setMessageType("error");
    }
  };

  const handleFetchSpecializations = async () => {
    try {
      const res = await axios.get(SPECIALIZATION_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Specializations: ", res.data);

      // Check if the response is an array or has a data property
      const specializationsData = Array.isArray(res.data)
        ? res.data
        : res.data.data || [];

      // Store fetched specializations in state
      setSpecializations(specializationsData);

      // If editing a lawyer, set their current specializations
      if (currentLawyer && currentLawyer.specializations) {
        const selectedIds = currentLawyer.specializations.map(
          (spec) => spec.id
        );
        setSelectedSpecializations(selectedIds);
      }
    } catch (err) {
      console.error("Error fetching specializations:", err);
      alert.error("Failed to load specializations. Please try again.");
    }
  };

  // Populate districts on component mount
  useEffect(() => {
    const districts = getAllDistricts();
    setAllDistricts(districts);
  }, []);

  // Update sectors when origin district changes
  useEffect(() => {
    if (selectedDistrict) {
      const sectorsForDistrict = getSectorsForDistrict(selectedDistrict);
      setAllSectors(sectorsForDistrict);
    }
  }, [selectedDistrict]);

  // Get all districts from provinces
  const getAllDistricts = () => {
    const districts = mapData.provinces.flatMap((province) =>
      province.coordinates.districts.map((district) => ({
        name: district.name,
        provinceName: province.city || province.province,
      }))
    );
    return districts;
  };

  // Get sectors for a specific district
  const getSectorsForDistrict = (districtName) => {
    const allSectorsData = mapData.provinces.flatMap((province) =>
      province.coordinates.districts
        .filter((district) => district.name === districtName)
        .flatMap((district) =>
          district.sectors.map((sector) => ({
            ...sector,
            districtName: district.name,
            provinceName: province.city || province.province,
          }))
        )
    );
    return allSectorsData;
  };

  // Sector change handlers
  const handleSectorChange = (sectorName) => {
    setSelectedSector(sectorName);
  };


// Add this useEffect in your main component
useEffect(() => {
  if (currentLawyer && isModalOpen) {
    // Set location fields
    setSelectedDistrict(currentLawyer.residence_district || "");
    setSelectedSector(currentLawyer.residence_sector || "");
    
    // Set specializations if they exist
    if (Array.isArray(currentLawyer.specializations)) {
      const specIds = currentLawyer.specializations.map(spec => spec.id);
      setSelectedSpecializations(specIds);
    }
    
    // If the district is set, fetch sectors for that district
    if (currentLawyer.residence_district) {
      // You would have your function to fetch sectors based on district
      // fetchSectorsForDistrict(currentLawyer.residence_district);
    }
  } else {
    // Reset form when adding a new lawyer
    setSelectedDistrict("");
    setSelectedSector("");
    setSelectedSpecializations([]);
  }
}, [currentLawyer, isModalOpen]);



  const [filters, setFilters] = useState({
    status: "",
    availability: "",
    specializations: [],
    gender: "",
    educationLevel: "",
    experience: { min: "", max: "" },
    sortBy: "",
    sortOrder: "asc",
  });

  // Summary data calculation
  const summaryData = useMemo(() => {
    if (!lawyersData.length) return [];

    const totalLawyers = lawyersData.length;
    const acceptedLawyers = lawyersData.filter(
      (lawyer) => lawyer.status === "accepted"
    ).length;
    const pendingLawyers = lawyersData.filter(
      (lawyer) => lawyer.status === "pending"
    ).length;
    const activeLawyers = lawyersData.filter(
      (lawyer) => lawyer.availability_status === "active"
    ).length;

    return [
      {
        title: "Total Lawyers",
        value: totalLawyers,
        icon: faGavel,
        color: "bg-blue-500",
      },
      {
        title: "Accepted Lawyers",
        value: acceptedLawyers,
        icon: faCheckCircle,
        color: "bg-green-500",
      },
      {
        title: "Pending Lawyers",
        value: pendingLawyers,
        icon: faUser,
        color: "bg-yellow-500",
      },
      {
        title: "Active Lawyers",
        value: activeLawyers,
        icon: faBriefcase,
        color: "bg-purple-500",
      },
    ];
  }, [lawyersData]);

  const filteredData = lawyersData.filter((lawyer) => {
    const nameMatch = [lawyer.first_name, lawyer.middle_name, lawyer.last_name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const statusMatch = !filters.status || lawyer.status === filters.status;
    const availabilityMatch =
      !filters.availability ||
      lawyer.availability_status === filters.availability;
    const genderMatch = !filters.gender || lawyer.gender === filters.gender;
    const educationMatch =
      !filters.educationLevel ||
      lawyer.education_level === filters.educationLevel;

    // For specializations filtering
    const specializationsMatch =
      filters.specializations.length === 0 ||
      filters.specializations.some((specialization) =>
        lawyer.specializations.some((spec) => spec.id === specialization)
      );

    // For experience filtering
    const experienceMatch =
      (!filters.experience.min ||
        lawyer.years_of_experience >= parseInt(filters.experience.min)) &&
      (!filters.experience.max ||
        lawyer.years_of_experience <= parseInt(filters.experience.max));

    return (
      nameMatch &&
      statusMatch &&
      availabilityMatch &&
      genderMatch &&
      educationMatch &&
      specializationsMatch &&
      experienceMatch
    );
  });

  // Calculate current page lawyers
  const currentLawyers = filteredData.slice(
    (currentPage - 1) * lawyersPerPage,
    currentPage * lawyersPerPage
  );

  useEffect(() => {
    setTotalPages(Math.ceil(filteredData.length / lawyersPerPage));
  }, [filteredData, lawyersPerPage]);

  // Render summary cards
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

  const handleViewDocument = (documentUrl) => {
    if (documentUrl) {
      // Check if documentUrl starts with http or https
      if (!documentUrl.startsWith('http://') && !documentUrl.startsWith('https://')) {
        // If it's a relative URL, prepend the origin
        const baseUrl = window.location.origin;
        documentUrl = `${baseUrl}${documentUrl.startsWith('/') ? '' : '/'}${documentUrl}`;
      }
      window.open(documentUrl, "_blank");
    } else {
      alert("Document not available");
    }
  };

  const renderLawyerDetailsModal = () =>
    selectedLawyer && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-red-800">Lawyer Details</h2>
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="text-gray-600 hover:text-gray-900"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-semibold text-red-800">Full Name</p>
              <p className="font-medium text-gray-800">
                {selectedLawyer.first_name}{" "}
                {selectedLawyer.middle_name
                  ? selectedLawyer.middle_name + " "
                  : ""}
                {selectedLawyer.last_name}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Gender</p>
              <p className="capitalize text-gray-800">
                {selectedLawyer.gender}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Phone Number</p>
              <p className="text-gray-800">
                {selectedLawyer.user?.phone_number}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Email</p>
              <p className="text-gray-800">{selectedLawyer.user?.email}</p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Specializations</p>
              <p className="text-gray-800">
                {selectedLawyer.specializations
                  .map((spec) => spec.name)
                  .join(", ")}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Status</p>
              <p className="uppercase text-gray-800">{selectedLawyer.status}</p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Education Level</p>
              <p className="capitalize text-gray-800">
                {selectedLawyer.education_level}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Availability Status</p>
              <p className="uppercase text-gray-800">
                {selectedLawyer.availability_status}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Experience</p>
              <p className="text-gray-800">
                {selectedLawyer.years_of_experience} years
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">National ID</p>
              <p className="text-gray-800">
                {selectedLawyer.national_id_number}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Location</p>
              <p className="text-gray-800">
                {selectedLawyer.residence_district},{" "}
                {selectedLawyer.residence_sector}
              </p>
            </div>
          </div>

          {/* Document Viewer Buttons */}
          <div className="mt-6 border-t border-gray-200 pt-4">
            <h3 className="font-semibold text-red-800 mb-3">
              Lawyer Documents
            </h3>
            <div className="flex space-x-4">
            <button
              onClick={() =>
                handleViewDocument(selectedLawyer.national_id_card)
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
              disabled={!selectedLawyer.national_id_card}
            >
              <FontAwesomeIcon icon={faIdCard} className="mr-2" />
              View National ID
            </button>
            <button
              onClick={() => handleViewDocument(selectedLawyer.diploma)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center"
              disabled={!selectedLawyer.diploma}
            >
              <FontAwesomeIcon icon={faUniversity} className="mr-2" />
              View Diploma
            </button>
            </div>
          </div>
        </div>
      </div>
    );

  

  // Updated table rendering function to match the serializer data structure
  const renderLawyersTable = () => (
    <div className="bg-gray-900 shadow-md rounded-lg overflow-x-auto border border-gray-800">
      <table className="w-full" id="lawyer-table">
        <thead className="bg-gray-800">
          <tr>
            <th className="p-3 text-left text-gray-300">Name</th>
            <th className="p-3 text-left text-gray-300">Phone</th>
            <th className="p-3 text-left text-gray-300">Email</th>
            <th className="p-3 text-left text-gray-300">Specializations</th>
            <th className="p-3 text-left text-gray-300">Status</th>
            <th className="p-3 text-left text-gray-300">Availability</th>
            <th className="p-3 text-left text-gray-300">Experience</th>
            <th className="p-3 text-left text-gray-300">Address</th>
            <th className="p-3 text-left text-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentLawyers && currentLawyers.length > 0 ? (
            currentLawyers.map((lawyer) => (
              <tr
                key={lawyer.id}
                className="border-b border-gray-700 hover:bg-gray-800 transition duration-200"
              >
                <td className="p-3 text-gray-300">
                  {lawyer.full_name ||
                    `${lawyer.first_name} ${lawyer.last_name}`}
                </td>
                <td className="p-3 text-gray-300">
                  {lawyer.user_phone ||
                    (lawyer.user && lawyer.user.phone_number) ||
                    "N/A"}
                </td>
                <td className="p-3 text-gray-300">
                  {lawyer.email || (lawyer.user && lawyer.user.email) || "N/A"}
                </td>
                <td className="p-3 text-gray-300">
                  {Array.isArray(lawyer.specializations) &&
                  lawyer.specializations.length > 0
                    ? lawyer.specializations.map((spec) => spec.name).join(", ")
                    : "None specified"}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      lawyer.status === "accepted"
                        ? "bg-green-900 text-green-400"
                        : lawyer.status === "pending"
                        ? "bg-yellow-900 text-yellow-400"
                        : "bg-red-900 text-red-400"
                    }`}
                  >
                    {(lawyer.status || "unknown").toUpperCase()}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      lawyer.availability_status === "active"
                        ? "bg-green-900 text-green-400"
                        : "bg-red-900 text-red-400"
                    }`}
                  >
                    {(lawyer.availability_status || "unknown").toUpperCase()}
                  </span>
                </td>
                <td className="p-3 text-gray-300">
                  {lawyer.years_of_experience || 0} years
                </td>
                <td className="p-3 text-gray-300">
                  {lawyer.residence_district && lawyer.residence_sector
                    ? `${lawyer.residence_sector}, ${lawyer.residence_district}`
                    : "N/A"}
                </td>
                <td className="p-3 flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedLawyer(lawyer);
                      setIsViewModalOpen(true);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </button>



                  <button
                    onClick={() => {
                      setCurrentLawyer(lawyer); // Set the entire lawyer object, not just the ID
                      setIsModalOpen(true);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FontAwesomeIcon icon={faEdit} />
                  </button>

                  <button
                    onClick={() => handleDelete(lawyer.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="p-4 text-center text-gray-400">
                No lawyers found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-between items-center p-4 bg-gray-800">
        <div className="flex items-center space-x-2">
          <span className="text-gray-300">Items per page:</span>
          <select
            value={lawyersPerPage}
            onChange={(e) => setLawyersPerPage(Number(e.target.value))}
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
            className="text-gray-300 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <span className="text-gray-300">
            Page {currentPage} of {totalPages || 1}
          </span>
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.min(totalPages || 1, prev + 1))
            }
            disabled={!totalPages || currentPage === totalPages}
            className="text-gray-300 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>
      </div>
    </div>
  );

  const renderCharts = () => {
    const COLORS = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FDCB6E", "#6C5CE7"];

    const statusData = Object.entries(
      lawyersData.reduce((acc, lawyer) => {
        acc[lawyer.status] = (acc[lawyer.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name, value }));

    // Get specialization counts
    const specializationCounts = {};
    lawyersData.forEach((lawyer) => {
      lawyer.specializations.forEach((spec) => {
        specializationCounts[spec.name] =
          (specializationCounts[spec.name] || 0) + 1;
      });
    });

    const specializationData = Object.entries(specializationCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Show top 5 specializations

    return (
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h3 className="text-lg font-semibold mb-4 text-gray-300">
            Lawyer Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {statusData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  borderColor: "#374151",
                  color: "#f9fafb",
                }}
              />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{ color: "#f9fafb" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h3 className="text-lg font-semibold mb-4 text-gray-300">
            Top Specializations
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={specializationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {specializationData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  borderColor: "#374151",
                  color: "#f9fafb",
                }}
              />
              <Legend
                layout="horizontal"
                verticalAlign="bottom"
                align="center"
                wrapperStyle={{ color: "#f9fafb" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // Filter modal component
  const renderFilterModal = () => (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${
        isFilterModalOpen ? "visible" : "invisible"
      }`}
    >
      <div
        className={`fixed inset-0 bg-black opacity-50 ${
          isFilterModalOpen ? "block" : "hidden"
        }`}
        onClick={() => setIsFilterModalOpen(false)}
      ></div>
      <div className="bg-gray-900 rounded-lg shadow-xl p-6 z-50 w-[500px] border border-gray-800">
        <h2 className="text-xl font-bold mb-4 text-red-500">
          Advanced Filters
        </h2>
        <div className="space-y-4">
          {/* Status and Availability Filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
                className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Availability</label>
              <select
                value={filters.availability}
                onChange={(e) =>
                  setFilters({ ...filters, availability: e.target.value })
                }
                className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
              >
                <option value="">All Availabilities</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Education and Gender Filters */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">
                Education Level
              </label>
              <select
                value={filters.educationLevel}
                onChange={(e) =>
                  setFilters({ ...filters, educationLevel: e.target.value })
                }
                className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
              >
                <option value="">All Levels</option>
                <option value="bachelor">Bachelor Degree</option>
                <option value="master">Master Degree</option>
                <option value="phd">PhD</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Gender</label>
              <select
                value={filters.gender}
                onChange={(e) =>
                  setFilters({ ...filters, gender: e.target.value })
                }
                className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
              >
                <option value="">All Genders</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Experience Range Filter */}
          <div>
            <label className="block text-gray-300 mb-2">
              Years of Experience
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.experience.min}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      experience: {
                        ...filters.experience,
                        min: e.target.value,
                      },
                    })
                  }
                  className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                />
              </div>
              <div>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.experience.max}
                  onChange={(e) =>
                    setFilters({
                      ...filters,
                      experience: {
                        ...filters.experience,
                        max: e.target.value,
                      },
                    })
                  }
                  className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                />
              </div>
            </div>
          </div>

          {/* Specialization Filter */}
          <div>
            <label className="block text-gray-300 mb-2">Specializations</label>
            <div className="max-h-40 overflow-y-auto bg-gray-800 border border-gray-700 rounded p-2">
              {specializations.map((specialization) => (
                <label
                  key={specialization.id}
                  className="flex items-center p-1 hover:bg-gray-700"
                >
                  <input
                    type="checkbox"
                    value={specialization.id}
                    checked={filters.specializations.includes(
                      specialization.id
                    )}
                    onChange={(e) => {
                      const id = specialization.id;
                      const updatedSpecializations = e.target.checked
                        ? [...filters.specializations, id]
                        : filters.specializations.filter(
                            (specId) => specId !== id
                          );

                      setFilters({
                        ...filters,
                        specializations: updatedSpecializations,
                      });
                    }}
                    className="form-checkbox h-4 w-4 text-red-600 bg-gray-800 border-gray-700 rounded"
                  />
                  <span className="ml-2 text-gray-300">
                    {specialization.name}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            onClick={() => {
              // Reset all filters
              setFilters({
                status: "",
                availability: "",
                specializations: [],
                gender: "",
                educationLevel: "",
                experience: { min: "", max: "" },
                sortBy: "",
                sortOrder: "asc",
              });
            }}
            className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
          >
            Reset
          </button>
          <button
            onClick={() => setIsFilterModalOpen(false)}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );

  // Completing the Admin_Manage_Lawyers component from where the code left off (form.elements.last_name...)

  // Modified renderEditModal function to pre-populate form fields
// Your renderEditModal function without the useEffect
const renderEditModal = () => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto py-6">
    <div className="bg-white rounded-lg w-full max-w-4xl p-6 my-4 max-h-[90vh] flex flex-col">
      <div className="flex justify-between items-center mb-4 sticky top-0 bg-white pt-2">
        <h2 className="text-xl font-bold text-red-800">
          {currentLawyer ? "Edit Lawyer" : "Add New Lawyer"}
        </h2>
        <button
          onClick={() => setIsModalOpen(false)}
          className="text-gray-600 hover:text-gray-900"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      <div className="overflow-y-auto flex-grow pr-2">
        <form id="lawyer-form" onSubmit={handleSubmitLawyer}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Personal Information Section */}
            <div className="col-span-3">
              <h3 className="text-lg font-semibold text-red-700 mb-2">
                Personal Information
              </h3>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                First Name *
              </label>
              <input
                type="text"
                name="first_name"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.first_name || ""}
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Middle Name
              </label>
              <input
                type="text"
                name="middle_name"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.middle_name || ""}
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Last Name *
              </label>
              <input
                type="text"
                name="last_name"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.last_name || ""}
                required
              />
            </div>

            {/* Add these fields to your form */}
            <div className="form-group">
              <label htmlFor="phone_number" className="text-black">
                Phone Number*
              </label>
              <input
                type="tel"
                className="form-control text-gray-700"
                id="phone_number"
                name="phone_number"
                defaultValue={currentLawyer?.user?.phone_number || ""}
                required
                placeholder="e.g., 0712345678"
                pattern="0[0-9]{9}"
                title="Phone number must be 10 digits and start with 0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="text-black">
                Email Address*
              </label>
              <input
                type="email"
                className="form-control text-gray-700"
                id="email"
                name="email"
                defaultValue={currentLawyer?.user?.email || ""}
                required
                placeholder="e.g., example@email.com"
              />
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Gender *
              </label>
              <select
                name="gender"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.gender || "male"}
                required
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Marital Status *
              </label>
              <select
                name="marital_status"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.marital_status || "single"}
                required
              >
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                National ID Number *
              </label>
              <input
                type="text"
                name="national_id_number"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.national_id_number || ""}
                required
              />
            </div>

            {/* Location Section */}
            <div className="col-span-3">
              <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                Location Information
              </h3>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                District *
              </label>
              <select
                value={selectedDistrict}
                onChange={(e) => {
                  setSelectedDistrict(e.target.value);
                  // Reset origin sector when district changes
                  setSelectedSector("");
                }}
                className="mt-1 text-black block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select Origin District</option>
                {allDistricts.map((district) => (
                  <option
                    key={`${district.name}-${district.provinceName}`}
                    value={district.name}
                  >
                    {district.name} ({district.provinceName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Origin Sector
              </label>
              <select
                value={selectedSector}
                onChange={(e) => handleSectorChange(e.target.value)}
                disabled={!selectedDistrict}
                className="mt-1 text-black block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select Origin Sector</option>
                {allSectors.map((sector) => (
                  <option
                    key={`${sector.name}-${sector.districtName}`}
                    value={sector.name}
                  >
                    {sector.name} (District: {sector.districtName})
                  </option>
                ))}
              </select>
            </div>

            {/* Professional Information Section */}
            <div className="col-span-3">
              <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                Professional Information
              </h3>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Education Level *
              </label>
              <select
                name="education_level"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.education_level || "bachelor"}
                required
              >
                <option value="bachelor">Bachelor Degree</option>
                <option value="master">Master Degree</option>
                <option value="phd">PhD</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Years of Experience *
              </label>
              <input
                type="number"
                name="years_of_experience"
                min="0"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.years_of_experience || "0"}
                required
              />
            </div>

            {/* Status Information */}
            <div className="col-span-3">
              <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                Status Information
              </h3>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Status *
              </label>
              <select
                name="status"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.status || "pending"}
                required
              >
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Availability Status *
              </label>
              <select
                name="availability_status"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.availability_status || "active"}
                required
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Specializations Section */}
            <div className="col-span-3">
              <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                Specializations
              </h3>
              <div className="relative">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Select Specializations *
                </label>
                <select
                  multiple
                  name="specializations"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-32"
                  value={selectedSpecializations}
                  onChange={(e) => {
                    const selected = Array.from(
                      e.target.selectedOptions,
                      (option) => parseInt(option.value)
                    );
                    setSelectedSpecializations(selected);
                  }}
                >
                  {specializations.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.name}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-gray-500 mt-1">
                  Hold Ctrl (or Cmd on Mac) to select multiple specializations
                </p>
              </div>
            </div>

            {/* Bio Section */}
            <div className="col-span-3">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Biography
              </label>
              <textarea
                name="bio"
                rows="4"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                defaultValue={currentLawyer?.bio || ""}
              ></textarea>
            </div>

            {/* Documents Upload Section - Only show for new lawyers */}
            {!currentLawyer && (
              <>
                <div className="col-span-3">
                  <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                    Documents
                  </h3>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    National ID Card
                  </label>
                  <input
                    type="file"
                    name="national_id_card"
                    accept=".pdf"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Diploma
                  </label>
                  <input
                    type="file"
                    name="diploma"
                    accept=".pdf"
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end mt-6 space-x-2 sticky bottom-0 pt-4 bg-white">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-red-700 hover:bg-red-800 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex items-center"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FontAwesomeIcon
                    icon={faSpinner}
                    className="animate-spin mr-2"
                  />
                  Saving...
                </>
              ) : (
                "Save"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
);

  const handleSubmitLawyer = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.target;
    const formData = new FormData();

    // Add basic fields
    formData.append("first_name", form.first_name.value);
    formData.append("middle_name", form.middle_name.value || "");
    formData.append("last_name", form.last_name.value);
    formData.append("gender", form.gender.value);
    formData.append("marital_status", form.marital_status.value);

    // Location information
    formData.append("residence_district", selectedDistrict);
    formData.append("residence_sector", selectedSector);

    // Professional information
    formData.append("education_level", form.education_level.value);
    formData.append("years_of_experience", form.years_of_experience.value);
    formData.append("bio", form.bio.value || "");
    formData.append("status", form.status.value);
    formData.append("availability_status", form.availability_status.value);
    formData.append("national_id", form.national_id_number.value);

    // Add phone number and email
    if (form.phone_number) {
      formData.append("phone_number", form.phone_number.value);
    } else if (currentLawyer?.user?.phone_number) {
      formData.append("phone_number", currentLawyer.user.phone_number);
    } else {
      setMessage("Phone number is required");
      setMessageType("error");
      setIsSubmitting(false);
      return;
    }

    if (form.email) {
      formData.append("email", form.email.value);
    } else if (currentLawyer?.user?.email) {
      formData.append("email", currentLawyer.user.email);
    } else {
      setMessage("Email is required");
      setMessageType("error");
      setIsSubmitting(false);
      return;
    }

    // Add selected specializations - ensuring they're properly sent to backend
    console.log("Selected specializations:", selectedSpecializations);
    if (selectedSpecializations.length === 0) {
      setMessage("Please select at least one specialization");
      setMessageType("error");
      setIsSubmitting(false);
      return;
    }

    // Append each specialization ID individually to the FormData
    selectedSpecializations.forEach((specId) => {
      formData.append("specializations", specId);
    });

    // For debugging - log all form data being sent
    for (let [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }

    // Handle file uploads for new lawyers
    if (!currentLawyer) {
      if (form.national_id_card?.files[0]) {
        formData.append("national_id_card", form.national_id_card.files[0]);
      }
      if (form.diploma?.files[0]) {
        formData.append("diploma", form.diploma.files[0]);
      }
    }

    try {
      let response;

      if (currentLawyer) {
        // Update existing lawyer
        response = await axios.put(
          `${BASE_URL}update/${currentLawyer.id}/`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        setMessage("Lawyer updated successfully!");
      } else {
        // Create new lawyer
        console.log("Submitting new lawyer data");
        response = await axios.post(`${BASE_URL}create/`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        setMessage("Lawyer added successfully!");
      }

      setMessageType("success");
      setIsModalOpen(false);
      handleFetchLawyers(); // Refresh the list
    } catch (err) {
      console.error("Error saving lawyer:", err);
      // Improved error handling to display more specific errors from the backend
      const errorMessage = err.response?.data?.errors
        ? Array.isArray(err.response.data.errors)
          ? err.response.data.errors.join(", ")
          : err.response.data.errors
        : err.response?.data?.message ||
          "Error saving lawyer. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lawyer?")) {
      return;
    }

    try {
      await axios.delete(`${BASE_URL}delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Lawyer deleted successfully!");
      setMessageType("success");
      handleFetchLawyers(); // Refresh the list
    } catch (err) {
      console.error("Error deleting lawyer:", err);
      setMessage(
        err.response?.data?.message ||
          "Error deleting lawyer. Please try again."
      );
      setMessageType("error");
    }
  };

  const renderDownloadMenu = () => (
    <div className="relative">
      <button
        onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded flex items-center space-x-1"
      >
        <FontAwesomeIcon icon={faDownload} className="mr-1" />
        <span>Export</span>
      </button>
      {downloadMenuVisible && (
        <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-md shadow-xl z-20 border border-gray-200">
          <button
            onClick={() => handleExportPDF()}
            className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
          >
            <FontAwesomeIcon icon={faFile} className="mr-2 text-red-600" />
            Export as PDF
          </button>
          <button
            onClick={() => handleExportExcel()}
            className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
          >
            <FontAwesomeIcon
              icon={faFileExcel}
              className="mr-2 text-green-600"
            />
            Export as Excel
          </button>
          <button
            onClick={() => handleExportCSV()}
            className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
          >
            <FontAwesomeIcon icon={faFileCsv} className="mr-2 text-blue-600" />
            Export as CSV
          </button>
        </div>
      )}
    </div>
  );

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const tableData = filteredData.map((lawyer) => [
      `${lawyer.first_name} ${lawyer.middle_name || ""} ${lawyer.last_name}`,
      lawyer.user?.phone_number || "",
      lawyer.specializations.map((spec) => spec.name).join(", "),
      lawyer.status,
      lawyer.availability_status,
      `${lawyer.years_of_experience} years`,
    ]);

    doc.text("Lawyers Management Report", 14, 15);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 23);

    doc.autoTable({
      head: [
        [
          "Name",
          "Phone",
          "Specializations",
          "Status",
          "Availability",
          "Experience",
        ],
      ],
      body: tableData,
      startY: 30,
    });

    doc.save("lawyers_report.pdf");
  };

  const handleExportExcel = () => {
    const excelData = filteredData.map((lawyer) => ({
      Name: `${lawyer.first_name} ${lawyer.middle_name || ""} ${
        lawyer.last_name
      }`,
      Phone: lawyer.user?.phone_number || "",
      Email: lawyer.user?.email || "",
      Specializations: lawyer.specializations
        .map((spec) => spec.name)
        .join(", "),
      Status: lawyer.status,
      Availability: lawyer.availability_status,
      Experience: `${lawyer.years_of_experience} years`,
      Education: lawyer.education_level,
      Location: `${lawyer.residence_district}, ${lawyer.residence_sector}`,
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Lawyers");
    XLSX.writeFile(workbook, "lawyers_report.xlsx");
  };

  const handleExportCSV = () => {
    const csvData = filteredData.map((lawyer) => ({
      Name: `${lawyer.first_name} ${lawyer.middle_name || ""} ${
        lawyer.last_name
      }`,
      Phone: lawyer.user?.phone_number || "",
      Email: lawyer.user?.email || "",
      Specializations: lawyer.specializations
        .map((spec) => spec.name)
        .join(", "),
      Status: lawyer.status,
      Availability: lawyer.availability_status,
      Experience: `${lawyer.years_of_experience} years`,
      Education: lawyer.education_level,
      Location: `${lawyer.residence_district}, ${lawyer.residence_sector}`,
    }));

    const worksheet = XLSX.utils.json_to_sheet(csvData);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "lawyers_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Messages display
  const renderMessage = () => {
    if (!message) return null;

    return (
      <div
        className={`p-4 mb-4 rounded-md ${
          messageType === "success"
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        <div className="flex items-center">
          <FontAwesomeIcon
            icon={messageType === "success" ? faCheckCircle : faTimesCircle}
            className="mr-2"
          />
          <span>{message}</span>
        </div>
      </div>
    );
  };

  // Main component return
  return (
    <ErrorBoundary>
      <div className="p-6 bg-gray-950 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-6 text-gray-200">
            Lawyers Management
          </h1>

          {renderMessage()}
          {renderSummaryCards()}

          <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 mb-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 space-y-4 md:space-y-0">
              <div className="flex items-center space-x-2 w-full md:w-auto">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Search lawyers..."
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
                  <span>Filter</span>
                </button>
              </div>

              <div className="flex space-x-2 w-full md:w-auto justify-end">
                {renderDownloadMenu()}
                <button
                  onClick={() => {
                    setCurrentLawyer(null);
                    setSelectedSpecializations([]);
                    setIsModalOpen(true);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded flex items-center space-x-1"
                >
                  <FontAwesomeIcon icon={faPlus} className="mr-1" />
                  <span>Add Lawyer</span>
                </button>
              </div>
            </div>

            {renderLawyersTable()}
          </div>

          {renderCharts()}
        </div>

        {isModalOpen && renderEditModal()}
        {isViewModalOpen && renderLawyerDetailsModal()}
        {isFilterModalOpen && renderFilterModal()}
      </div>
    </ErrorBoundary>
  );
}

export default Admin_Manage_Lawyers;
