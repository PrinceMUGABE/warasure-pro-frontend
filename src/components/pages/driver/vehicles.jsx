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
  faGavel,
  faUserTie,
  faUser,
  faFileAlt,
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

function Driver_VehiclesDisplay() {
  const [casesData, setCasesData] = useState([]);
  const [clientsData, setClientsData] = useState([]);
  const [lawyersData, setLawyersData] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [casesPerPage, setCasesPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [currentCase, setCurrentCase] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filteredLawyers, setFilteredLawyers] = useState([]);

  const navigate = useNavigate();
  const { t } = useTranslation();

  const BASE_URL = "http://127.0.0.1:8000/case/";
  const CLIENT_URL = "http://127.0.0.1:8000/client/";
  const LAWYER_URL = "http://127.0.0.1:8000/lawyer/";
  const SPECIALIZATION_URL = "http://127.0.0.1:8000/specialization/";
  const token = localStorage.getItem("token");
  const CHAT_URL = "http://127.0.0.1:8000/chat/";

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData
      ? JSON.parse(storedUserData).access_token
      : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetchCases();
    handleFetchClients();
    // handleFetchLawyers();
    handleFetchSpecializations();
  }, [navigate]);

  const handleFetchCases = async () => {
    try {
      const res = await axios.get(`${BASE_URL}lawyer/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCasesData(res.data);
      setTotalPages(Math.ceil(res.data.length / casesPerPage));
    } catch (err) {
      console.error("Error fetching cases:", err);
      setMessage("Error fetching cases. Please try again.");
      setMessageType("error");
    }
  };

  const handleFetchClients = async () => {
    try {
      const res = await axios.get(`${CLIENT_URL}clients/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClientsData(res.data);
    } catch (err) {
      console.error("Error fetching clients:", err);
      setMessage("Error fetching clients. Please try again.");
      setMessageType("error");
    }
  };

  //   const handleFetchLawyers = async () => {
  //     try {
  //       const res = await axios.get(`${LAWYER_URL}specializations/`, {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });
  //       setLawyersData(res.data.data || []);
  //     } catch (err) {
  //       console.error("Error fetching lawyers:", err);
  //       setMessage("Error fetching lawyers. Please try again.");
  //       setMessageType("error");
  //     }
  //   };

  const handleFetchSpecializations = async () => {
    try {
      const res = await axios.get(`${SPECIALIZATION_URL}specializations/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSpecializations(
        Array.isArray(res.data) ? res.data : res.data.data || []
      );
    } catch (err) {
      console.error("Error fetching specializations:", err);
      setMessage("Failed to load specializations. Please try again.");
      setMessageType("error");
    }
  };

  // Modify the fetchLawyersBySpecialization function to include the current lawyer if needed
  const fetchLawyersBySpecialization = async (
    specializationId,
    currentLawyer = null
  ) => {
    if (!specializationId) {
      return currentLawyer ? [currentLawyer] : [];
    }

    try {
      const res = await axios.get(
        `${LAWYER_URL}specialization/${specializationId}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      let lawyers = res.data.data || [];

      // If there's a current lawyer and they're not in the list, add them
      if (currentLawyer) {
        const lawyerExists = lawyers.some(
          (lawyer) => lawyer.id === currentLawyer.id
        );
        if (!lawyerExists) {
          lawyers = [currentLawyer, ...lawyers];
        }
      }

      return lawyers;
    } catch (err) {
      console.error("Error fetching lawyers by specialization:", err);
      setMessage("Failed to load lawyers for this specialization.");
      setMessageType("error");
      return currentLawyer ? [currentLawyer] : [];
    }
  };

  const [filters, setFilters] = useState({
    status: "",
    client: "",
    lawyer: "",
    specialization: "",
    sortBy: "",
    sortOrder: "asc",
  });

  // Summary data calculation
  const summaryData = useMemo(() => {
    if (!casesData.length) return [];

    const totalCases = casesData.length;
    const pendingCases = casesData.filter(
      (caseItem) => caseItem.status === "pending"
    ).length;
    const assignedCases = casesData.filter(
      (caseItem) => caseItem.status === "assigned"
    ).length;
    const completedCases = casesData.filter(
      (caseItem) => caseItem.status === "completed"
    ).length;

    return [
      {
        title: "Total Cases",
        value: totalCases,
        icon: faGavel,
        color: "bg-blue-500",
      },
      {
        title: "Pending Cases",
        value: pendingCases,
        icon: faFileAlt,
        color: "bg-yellow-500",
      },
      {
        title: "Assigned Cases",
        value: assignedCases,
        icon: faUserTie,
        color: "bg-purple-500",
      },
      {
        title: "Completed Cases",
        value: completedCases,
        icon: faCheckCircle,
        color: "bg-green-500",
      },
    ];
  }, [casesData]);

  const filteredData = casesData.filter((caseItem) => {
    const titleMatch = caseItem.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const caseNumberMatch = caseItem.case_number
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const clientMatch =
      caseItem.client &&
      `${caseItem.client.first_name} ${caseItem.client.last_name}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const lawyerMatch =
      caseItem.lawyer &&
      `${caseItem.lawyer.first_name} ${caseItem.lawyer.last_name}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const statusMatch = !filters.status || caseItem.status === filters.status;
    const clientFilterMatch =
      !filters.client ||
      (caseItem.client && caseItem.client.id.toString() === filters.client);
    const lawyerFilterMatch =
      !filters.lawyer ||
      (caseItem.lawyer && caseItem.lawyer.id.toString() === filters.lawyer);
    const specializationMatch =
      !filters.specialization ||
      (caseItem.specialization &&
        caseItem.specialization.id.toString() === filters.specialization);

    return (
      (titleMatch || caseNumberMatch || clientMatch || lawyerMatch) &&
      statusMatch &&
      clientFilterMatch &&
      lawyerFilterMatch &&
      specializationMatch
    );
  });

  // Calculate current page cases
  const currentCases = filteredData.slice(
    (currentPage - 1) * casesPerPage,
    currentPage * casesPerPage
  );

  useEffect(() => {
    setTotalPages(Math.ceil(filteredData.length / casesPerPage));
  }, [filteredData, casesPerPage]);

  useEffect(() => {
    if (currentCase && currentCase.specialization) {
      fetchLawyersBySpecialization(
        currentCase.specialization.id,
        currentCase.lawyer
      ).then((lawyers) => setFilteredLawyers(lawyers));
    }
  }, [currentCase]);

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

  const renderCaseDetailsModal = () =>
    selectedCase && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-white rounded-lg w-full max-w-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-red-800">Case Details</h2>
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="text-gray-600 hover:text-gray-900"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-semibold text-red-800">Case Number</p>
              <p className="font-medium text-gray-800">
                {selectedCase.case_number}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Title</p>
              <p className="text-gray-800">{selectedCase.title}</p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Status</p>
              <p className="uppercase text-gray-800">{selectedCase.status}</p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Created At</p>
              <p className="text-gray-800">
                {new Date(selectedCase.created_at).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Client</p>
              <p className="text-gray-800">
                {selectedCase.client
                  ? `${selectedCase.client.first_name} ${selectedCase.client.last_name}`
                  : "N/A"}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Lawyer</p>
              <p className="text-gray-800">
                {selectedCase.lawyer
                  ? `${selectedCase.lawyer.first_name} ${selectedCase.lawyer.last_name}`
                  : "Not assigned"}
              </p>
            </div>
            <div>
              <p className="font-semibold text-red-800">Specialization</p>
              <p className="text-gray-800">
                {selectedCase.specialization
                  ? selectedCase.specialization.name
                  : "N/A"}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <p className="font-semibold text-red-800">Description</p>
            <p className="text-gray-800 mt-1 bg-gray-100 p-2 rounded">
              {selectedCase.description}
            </p>
          </div>
          {selectedCase.attachment && (
            <div className="mt-4">
              <button
                onClick={() => window.open(selectedCase.attachment, "_blank")}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center"
              >
                <FontAwesomeIcon icon={faFileAlt} className="mr-2" />
                View Attachment
              </button>
            </div>
          )}
        </div>
      </div>
    );

  const renderCasesTable = () => (
    <div className="bg-gray-900 shadow-md rounded-lg overflow-x-auto border border-gray-800">
      <table className="w-full" id="case-table">
        <thead className="bg-gray-800">
          <tr>
            <th className="p-3 text-left text-gray-300">Case Number</th>
            <th className="p-3 text-left text-gray-300">Title</th>
            <th className="p-3 text-left text-gray-300">Client</th>
            <th className="p-3 text-left text-gray-300">Lawyer</th>
            <th className="p-3 text-left text-gray-300">Status</th>
            <th className="p-3 text-left text-gray-300">Created</th>
            <th className="p-3 text-left text-gray-300">Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentCases && currentCases.length > 0 ? (
            currentCases.map((caseItem) => (
              <tr
                key={caseItem.id}
                className="border-b border-gray-700 hover:bg-gray-800 transition duration-200"
              >
                <td className="p-3 text-gray-300">{caseItem.case_number}</td>
                <td className="p-3 text-gray-300">{caseItem.title}</td>
                <td className="p-3 text-gray-300">
                  {caseItem.client
                    ? `${caseItem.client.first_name} ${caseItem.client.last_name}`
                    : "N/A"}
                </td>
                <td className="p-3 text-gray-300">
                  {caseItem.lawyer
                    ? `${caseItem.lawyer.first_name} ${caseItem.lawyer.last_name}`
                    : "Not assigned"}
                </td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      caseItem.status === "completed"
                        ? "bg-green-900 text-green-400"
                        : caseItem.status === "pending"
                        ? "bg-yellow-900 text-yellow-400"
                        : caseItem.status === "assigned"
                        ? "bg-blue-900 text-blue-400"
                        : "bg-gray-900 text-gray-400"
                    }`}
                  >
                    {caseItem.status.toUpperCase()}
                  </span>
                </td>
                <td className="p-3 text-gray-300">
                  {new Date(caseItem.created_at).toLocaleDateString()}
                </td>
                <td className="p-3 flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedCase(caseItem);
                      setIsViewModalOpen(true);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </button>
                  <button
                    onClick={() => {
                      setCurrentCase(caseItem);
                      setIsModalOpen(true);
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    <FontAwesomeIcon icon={faEdit} />
                  </button>

                  <button
                    onClick={async () => {
                      try {
                        // First check if the case has a chat room
                        if (!caseItem.chat_room || !caseItem.chat_room.id) {
                          // If not, create a new chat room using the correct endpoint
                          const response = await axios.post(
                            `${CHAT_URL}rooms/create/${caseItem.id}/`,
                            {}, // Empty body since we're just passing case_id in URL
                            { headers: { Authorization: `Bearer ${token}` } }
                          );

                          if (response.data && response.data.id) {
                            navigate(`/lawyer/chat/${response.data.id}`, {
                              state: {
                                caseId: caseItem.id,
                                caseTitle: caseItem.title,
                              },
                            });
                          } else {
                            throw new Error("Failed to create chat room");
                          }
                        } else {
                          // If chat room exists, navigate to it
                          navigate(`/lawyer/chat/${caseItem.chat_room.id}`, {
                            state: {
                              caseId: caseItem.id,
                              caseTitle: caseItem.title,
                            },
                          });
                        }
                      } catch (error) {
                        if (
                          error.response?.status === 400 &&
                          error.response?.data?.error ===
                            "Chat room already exists for this case"
                        ) {
                          // If the error is because chat room exists, try to get the existing chat room
                          try {
                            const chatRoomRes = await axios.get(
                              `${CHAT_URL}rooms/case/${caseItem.id}/`,
                              { headers: { Authorization: `Bearer ${token}` } }
                            );

                            if (chatRoomRes.data && chatRoomRes.data.id) {
                              navigate(
                                `/lawyer/chat/${chatRoomRes.data.id}`,
                                {
                                  state: {
                                    caseId: caseItem.id,
                                    caseTitle: caseItem.title,
                                  },
                                }
                              );
                            }
                          } catch (fetchError) {
                            console.error(
                              "Error fetching existing chat room:",
                              fetchError
                            );
                            setMessage(
                              "Failed to access chat room. Please try again."
                            );
                            setMessageType("error");
                          }
                        } else {
                          console.error("Error accessing chat room:", error);
                          setMessage(
                            "Failed to access chat room. Please try again."
                          );
                          setMessageType("error");
                        }
                      }
                    }}
                    className="text-blue-500 hover:text-blue-700"
                  >
                    Send message
                  </button>
                  {/* <button
                    onClick={() => handleDelete(caseItem.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button> */}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="p-4 text-center text-gray-400">
                No cases found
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
            value={casesPerPage}
            onChange={(e) => setCasesPerPage(Number(e.target.value))}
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
      casesData.reduce((acc, caseItem) => {
        acc[caseItem.status] = (acc[caseItem.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name, value }));

    // Get specialization counts for cases
    const specializationCounts = {};
    casesData.forEach((caseItem) => {
      if (caseItem.specialization) {
        specializationCounts[caseItem.specialization.name] =
          (specializationCounts[caseItem.specialization.name] || 0) + 1;
      }
    });

    const specializationData = Object.entries(specializationCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Show top 5 specializations

    return (
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h3 className="text-lg font-semibold mb-4 text-gray-300">
            Case Status Distribution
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

  // Update the handleSpecializationChange function
  const handleSpecializationChange = async (e) => {
    const specializationId = e.target.value;
    const currentLawyer = currentCase?.lawyer || null;
    if (specializationId) {
      const lawyers = await fetchLawyersBySpecialization(
        specializationId,
        currentLawyer
      );
      setFilteredLawyers(lawyers);
    } else {
      setFilteredLawyers(currentLawyer ? [currentLawyer] : []);
    }
  };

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
          {/* Status Filter */}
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
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Client Filter */}
          <div>
            <label className="block text-gray-300 mb-2">Client</label>
            <select
              value={filters.client}
              onChange={(e) =>
                setFilters({ ...filters, client: e.target.value })
              }
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
            >
              <option value="">All Clients</option>
              {clientsData.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.first_name} {client.last_name}
                </option>
              ))}
            </select>
          </div>

          {/* Lawyer Filter */}
          <div>
            <label className="block text-gray-300 mb-2">Lawyer</label>
            <select
              value={filters.lawyer}
              onChange={(e) =>
                setFilters({ ...filters, lawyer: e.target.value })
              }
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
            >
              <option value="">All Lawyers</option>
              {lawyersData.map((lawyer) => (
                <option key={lawyer.id} value={lawyer.id}>
                  {lawyer.first_name} {lawyer.last_name}
                </option>
              ))}
            </select>
          </div>

          {/* Specialization Filter */}
          <div>
            <label className="block text-gray-300 mb-2">Specialization</label>
            <select
              value={filters.specialization}
              onChange={(e) =>
                setFilters({ ...filters, specialization: e.target.value })
              }
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
            >
              <option value="">All Specializations</option>
              {specializations.map((spec) => (
                <option key={spec.id} value={spec.id}>
                  {spec.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            onClick={() => {
              setFilters({
                status: "",
                client: "",
                lawyer: "",
                specialization: "",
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

  const renderEditModal = () => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-y-auto py-6">
      <div className="bg-white rounded-lg w-full max-w-4xl p-6 my-4 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 sticky top-0 bg-white pt-2">
          <h2 className="text-xl font-bold text-red-800">
            {currentCase ? "Edit Case" : "Add New Case"}
          </h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="text-gray-600 hover:text-gray-900"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="overflow-y-auto flex-grow pr-2">
          <form id="case-form" onSubmit={handleSubmitCase}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Information Section */}
              <div className="col-span-2">
                <h3 className="text-lg font-semibold text-red-700 mb-2">
                  Basic Information
                </h3>
              </div>

              <div className="col-span-2">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.title || ""}
                  required
                />
              </div>

              <div className="col-span-2">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  rows="4"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.description || ""}
                  required
                ></textarea>
              </div>

              {/* Client and Lawyer Assignment */}
              <div className="col-span-2">
                <h3 className="text-lg font-semibold text-red-700 mb-2 mt-4">
                  Assignment
                </h3>
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Client *
                </label>
                <select
                  name="client"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.client?.id || ""}
                  required
                >
                  <option value="">Select Client</option>
                  {clientsData.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.first_name} {client.last_name} -{" "}
                      {client.user.phone_number}
                    </option>
                  ))}
                </select>
              </div>

              {/* <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Lawyer
                </label>
                <select
                  name="lawyer"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.lawyer?.id || ""}
                >
                  <option value="">Select Lawyer (Optional)</option>
                  {(filteredLawyers.length > 0
                    ? filteredLawyers
                    : lawyersData
                  ).map((lawyer) => (
                    <option key={lawyer.id} value={lawyer.id}>
                      {lawyer.first_name} {lawyer.last_name}
                    </option>
                  ))}
                </select>
              </div> */}

              {/* Specialization and Status */}
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Specialization *
                </label>
                <select
                  name="specialization"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.specialization?.id || ""}
                  onChange={handleSpecializationChange}
                  required
                >
                  <option value="">Select Specialization</option>
                  {specializations.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Status *
                </label>
                <select
                  name="status"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  defaultValue={currentCase?.status || "pending"}
                  required
                >
                  {/* <option value="pending">Pending</option>
                  <option value="assigned">Assigned</option> */}
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  {/* <option value="rejected">Rejected</option> */}
                </select>
              </div>

              {/* Attachment */}
              <div className="col-span-2">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Attachment
                </label>
                <input
                  type="file"
                  name="attachment"
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                />
                {currentCase?.attachment && (
                  <div className="mt-2">
                    <a
                      href={currentCase.attachment}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      View current attachment
                    </a>
                  </div>
                )}
              </div>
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

  const handleSubmitCase = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.target;
    const formData = new FormData();

    // Add basic fields
    formData.append("title", form.title.value);
    formData.append("description", form.description.value);
    formData.append("client", form.client.value);
    formData.append("specialization", form.specialization.value);
    formData.append("status", form.status.value);

    // Optional fields
    // if (form.lawyer.value) {
    //   formData.append("lawyer", form.lawyer.value);
    // }

    // Handle file upload
    if (form.attachment.files[0]) {
      formData.append("attachment", form.attachment.files[0]);
    }

    try {
      let response;

      if (currentCase) {
        // Update existing case
        response = await axios.put(
          `${BASE_URL}update/${currentCase.id}/`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        setMessage("Case updated successfully!");
      } else {
        // Create new case
        response = await axios.post(`${BASE_URL}lawyer/create/`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        setMessage("Case added successfully!");
      }

      setMessageType("success");
      setIsModalOpen(false);
      handleFetchCases(); // Refresh the list
    } catch (err) {
      console.error("Error saving case:", err);
      const errorMessage = err.response?.data?.errors
        ? Array.isArray(err.response.data.errors)
          ? err.response.data.errors.join(", ")
          : err.response.data.errors
        : err.response?.data?.message || "Error saving case. Please try again.";

      setMessage(errorMessage);
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this case?")) {
      return;
    }

    try {
      await axios.delete(`${BASE_URL}delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("Case deleted successfully!");
      setMessageType("success");
      handleFetchCases(); // Refresh the list
    } catch (err) {
      console.error("Error deleting case:", err);
      setMessage(
        err.response?.data?.message || "Error deleting case. Please try again."
      );
      setMessageType("error");
    }
  };

  {
    downloadMenuVisible && (
      <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-md shadow-xl z-20 border border-gray-200">
        <button
          onClick={() => handleExportPDF()}
          className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
        >
          <FontAwesomeIcon icon={faFile} className="mr-2 text-red-500" />
          PDF
        </button>
        <button
          onClick={() => handleExportExcel()}
          className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
        >
          <FontAwesomeIcon icon={faFileExcel} className="mr-2 text-green-500" />
          Excel
        </button>
        <button
          onClick={() => handleExportCSV()}
          className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100 flex items-center"
        >
          <FontAwesomeIcon icon={faFileCsv} className="mr-2 text-blue-500" />
          CSV
        </button>
      </div>
    );
  }

  const handleExportPDF = () => {
    setDownloadMenuVisible(false);
    const doc = new jsPDF();

    // Add title
    doc.text("Cases Report", 14, 15);

    // Add table
    doc.autoTable({
      head: [["Case #", "Title", "Client", "Lawyer", "Status", "Created"]],
      body: filteredData.map((caseItem) => [
        caseItem.case_number,
        caseItem.title,
        caseItem.client
          ? `${caseItem.client.first_name} ${caseItem.client.last_name}`
          : "N/A",
        caseItem.lawyer
          ? `${caseItem.lawyer.first_name} ${caseItem.lawyer.last_name}`
          : "Not assigned",
        caseItem.status,
        new Date(caseItem.created_at).toLocaleDateString(),
      ]),
      startY: 20,
      styles: {
        fontSize: 8,
        cellPadding: 2,
      },
      headStyles: {
        fillColor: [220, 53, 69],
        textColor: 255,
      },
    });

    doc.save("cases_report.pdf");
  };

  const handleExportExcel = () => {
    setDownloadMenuVisible(false);
    const ws = XLSX.utils.json_to_sheet(
      filteredData.map((caseItem) => ({
        "Case #": caseItem.case_number,
        Title: caseItem.title,
        Client: caseItem.client
          ? `${caseItem.client.first_name} ${caseItem.client.last_name}`
          : "N/A",
        Lawyer: caseItem.lawyer
          ? `${caseItem.lawyer.first_name} ${caseItem.lawyer.last_name}`
          : "Not assigned",
        Status: caseItem.status,
        Created: new Date(caseItem.created_at).toLocaleDateString(),
        Description: caseItem.description,
        Specialization: caseItem.specialization
          ? caseItem.specialization.name
          : "N/A",
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cases");
    XLSX.writeFile(wb, "cases_report.xlsx");
  };

  const handleExportCSV = () => {
    setDownloadMenuVisible(false);
    const csvData = filteredData.map((caseItem) => ({
      "Case #": caseItem.case_number,
      Title: caseItem.title,
      Client: caseItem.client
        ? `${caseItem.client.first_name} ${caseItem.client.last_name}`
        : "N/A",
      Lawyer: caseItem.lawyer
        ? `${caseItem.lawyer.first_name} ${caseItem.lawyer.last_name}`
        : "Not assigned",
      Status: caseItem.status,
      Created: new Date(caseItem.created_at).toLocaleDateString(),
      Description: caseItem.description,
      Specialization: caseItem.specialization
        ? caseItem.specialization.name
        : "N/A",
    }));

    const csvHeaders = Object.keys(csvData[0]);
    const csv = [
      csvHeaders.join(","),
      ...csvData.map((row) =>
        csvHeaders
          .map((header) => `"${String(row[header]).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cases_report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-300 mb-6">
          Case Management
        </h1>

        {/* Message Display */}
        {message && (
          <div
            className={`p-4 mb-6 rounded-lg ${
              messageType === "error"
                ? "bg-red-100 text-red-800"
                : "bg-green-100 text-green-800"
            }`}
          >
            {message}
          </div>
        )}

        {/* Summary Cards */}
        {renderSummaryCards()}

        {/* Charts Section */}
        {renderCharts()}

        {/* Action Bar */}
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Search cases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg bg-gray-800 text-gray-300 border-gray-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent"
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-3 text-gray-400"
              />
            </div>
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg border border-gray-700 hover:bg-gray-700 flex items-center"
            >
              <FontAwesomeIcon icon={faFilter} className="mr-2" />
              Filters
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <button
                onClick={() => {
                  setCurrentCase(null);
                  setIsModalOpen(true);
                }}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded flex items-center"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                Add Case
              </button>
            </div>

            {/* Download Menu */}
            <div className="relative">
              <button
                onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded flex items-center space-x-1"
              >
                <FontAwesomeIcon icon={faDownload} className="mr-1" />
                <span>Export</span>
              </button>
              {/* {renderDownloadMenu()} */}
            </div>
          </div>
        </div>

        {/* Cases Table */}
        {renderCasesTable()}

        {/* Modals */}
        {isModalOpen && renderEditModal()}
        {isViewModalOpen && renderCaseDetailsModal()}
        {isFilterModalOpen && renderFilterModal()}
      </div>
    </ErrorBoundary>
  );
}

export default Driver_VehiclesDisplay;
