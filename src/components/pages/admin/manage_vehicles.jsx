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
  faEdit,
  faTrash,
  faDownload,
  faSearch,
  faFilter,
  faCalendarAlt,
  faLayerGroup,
  faPlus,
  faSortAmountDown,
  faSortAmountUp,
  faChartPie,
  faUserShield,
  faInfoCircle,
  faCheck,
  faTimes,
  faList,
  faEye,
} from "@fortawesome/free-solid-svg-icons";

import {
  ResponsiveContainer,
  LineChart,
  Line,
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
import {
  AddSpecializationModal,
  EditSpecializationModal,
  ConfirmationModal,
} from "./SpecializationModals";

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
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
          >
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
    <div
      className={`${bgColor} rounded-lg shadow-lg p-4 border border-gray-700 flex flex-col items-center text-center`}
    >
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

function Specializations() {
  const [specializationData, setSpecializationData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    active: "",
    dateFrom: "",
    dateTo: "",
    sortField: "created_at",
    sortDirection: "desc",
  });

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [specializationToDelete, setSpecializationToDelete] = useState(null);

  const navigate = useNavigate();

  const COLORS = ["#FF6B6B", "#4ECDC4", "#FFD166", "#F9F871"];
  const token = localStorage.getItem("token");
  const { t } = useTranslation();

  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState({
    title: "",
    description: "",
  });

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData
      ? JSON.parse(storedUserData).access_token
      : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetch();
  }, [navigate]);

  const handleFetch = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/specialization/specializations/",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Fetched specializations:", res.data);
      setSpecializationData(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      console.error("Error fetching specializations:", err);
      setMessage(t("errorFetchingSpecializations"));
      setMessageType("error");
    }
  };

  const handleAddSuccess = (newSpecialization) => {
    setSpecializationData([newSpecialization, ...specializationData]);
    setMessage(t("specializationAddedSuccess"));
    setMessageType("success");
  };

  const handleEditSuccess = (updatedSpecialization) => {
    const updatedData = specializationData.map((spec) =>
      spec.id === updatedSpecialization.id ? updatedSpecialization : spec
    );
    setSpecializationData(updatedData);
    setMessage(t("specializationUpdatedSuccess"));
    setMessageType("success");
  };

  const openEditModal = (specialization) => {
    setSelectedSpecialization(specialization);
    setIsEditModalOpen(true);
  };

  const confirmDelete = (id) => {
    setSpecializationToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!specializationToDelete) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/specialization/delete/${specializationToDelete}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedData = specializationData.filter(
        (spec) => spec.id !== specializationToDelete
      );
      setSpecializationData(updatedData);
      setMessage(t("specializationDeletedSuccess"));
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || t("errorOccurred"));
      setMessageType("error");
    } finally {
      setIsDeleteModalOpen(false);
      setSpecializationToDelete(null);
    }
  };

  const handleDownload = {
    PDF: () => {
      const doc = new jsPDF();
      doc.autoTable({ html: "#specialization-table" });
      doc.save("specializations.pdf");
    },
    Excel: () => {
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(filteredSortedData),
        "Specializations"
      );
      XLSX.writeFile(workbook, "specializations.xlsx");
    },
    CSV: () => {
      const csvContent =
        "data:text/csv;charset=utf-8," +
        Object.keys(filteredSortedData[0]).join(",") +
        "\n" +
        filteredSortedData
          .map((row) => Object.values(row).join(","))
          .join("\n");
      const link = document.createElement("a");
      link.setAttribute("href", encodeURI(csvContent));
      link.setAttribute("download", "specializations.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
  };

  const getStatusBadgeClass = (active) => {
    return active ? "bg-green-600 text-white" : "bg-red-600 text-white";
  };

  const getStatusIcon = (active) => {
    return active ? faCheck : faTimes;
  };

  // Filter and sort data
  const filteredSortedData = useMemo(() => {
    return specializationData
      .filter((spec) => {
        const matchesSearch = [
          spec.name,
          spec.description,
          spec.created_by?.email || "",
        ].some((field) =>
          field?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const matchesActive =
          filters.active === "" ||
          (filters.active === "true" && spec.active) ||
          (filters.active === "false" && !spec.active);

        const createdDate = new Date(spec.created_at);
        const matchesDateFrom =
          !filters.dateFrom || createdDate >= new Date(filters.dateFrom);
        const matchesDateTo =
          !filters.dateTo || createdDate <= new Date(filters.dateTo);

        return (
          matchesSearch && matchesActive && matchesDateFrom && matchesDateTo
        );
      })
      .sort((a, b) => {
        const fieldA = a[filters.sortField];
        const fieldB = b[filters.sortField];

        if (filters.sortDirection === "asc") {
          return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
        } else {
          return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
        }
      });
  }, [specializationData, searchQuery, filters]);

  // Calculate summary metrics
  const summaryMetrics = useMemo(() => {
    const activeCount = specializationData.filter((spec) => spec.active).length;
    const inactiveCount = specializationData.length - activeCount;

    const newSpecializationsLast30Days = specializationData.filter((spec) => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(spec.created_at) >= thirtyDaysAgo;
    }).length;

    return {
      total: specializationData.length,
      active: activeCount,
      inactive: inactiveCount,
      newLast30Days: newSpecializationsLast30Days,
    };
  }, [specializationData]);

  const renderCharts = () => {
    if (!specializationData.length) return null;

    const statusData = [
      { name: t("active"), value: summaryMetrics.active },
      { name: t("inactive"), value: summaryMetrics.inactive },
    ];

    const growthData = Object.entries(
      specializationData.reduce((acc, spec) => {
        const date = new Date(spec.created_at).toLocaleDateString();
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {})
    )
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
      <div className="w-full space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ErrorBoundary>
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 h-72">
              <h3 className="text-sm font-semibold mb-4 text-orange-400 flex items-center justify-center">
                <FontAwesomeIcon icon={faChartPie} className="mr-2" />
                {t("statusDistribution")}
              </h3>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={{
                      position: "outside",
                      offset: 10,
                      fill: "#e5e7eb",
                    }}
                  >
                    {statusData.map((_, index) => (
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
                    verticalAlign="bottom"
                    height={36}
                    wrapperStyle={{ color: "#e5e7eb" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ErrorBoundary>

          <ErrorBoundary>
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-800 h-72">
              <h3 className="text-sm font-semibold mb-4 text-orange-400 flex items-center justify-center">
                <FontAwesomeIcon icon={faLayerGroup} className="mr-2" />
                {t("specializationGrowthTrend")}
              </h3>
              <ResponsiveContainer>
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis
                    dataKey="date"
                    padding={{ left: 20, right: 20 }}
                    tick={{ fontSize: 12, fill: "#e5e7eb" }}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#e5e7eb" }}
                    padding={{ top: 20, bottom: 20 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      borderColor: "#374151",
                      color: "#f9fafb",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    wrapperStyle={{ color: "#e5e7eb" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#FF6B6B"
                    name={t("newSpecializations")}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ErrorBoundary>
        </div>
      </div>
    );
  };

  const currentItems = filteredSortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Description Modal Component
  const DescriptionModal = ({ isOpen, onClose, description, title }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 w-full max-w-lg">
          <div className="flex justify-between items-center border-b border-gray-700 p-4">
            <h3 className="text-xl font-semibold text-orange-400">{title}</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FontAwesomeIcon icon={faTimes} size="lg" />
            </button>
          </div>
          <div className="p-6 max-h-96 overflow-y-auto">
            <p className="text-gray-300 whitespace-pre-wrap">{description}</p>
          </div>
          <div className="flex justify-end p-4 border-t border-gray-700">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors"
            >
              {t("close")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const openDescriptionModal = (spec) => {
    setSelectedDescription({
      title: spec.name,
      description: spec.description || t("noDescription"),
    });
    setIsDescriptionModalOpen(true);
  };

  return (
    <ErrorBoundary>
      <div className="p-4 bg-gray-800 min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 p-6 bg-gray-900 rounded-lg shadow-lg border border-gray-700 text-center">
            <h1 className="text-orange-500 font-bold text-2xl mb-2">
              {t("Manage Specializations")}
            </h1>
            <p className="text-gray-400 text-sm max-w-2xl mx-auto">
              {t("viewEditManageSpecializations")}
            </p>
          </div>

          {message && (
            <div
              className={`text-center py-3 px-4 mb-6 rounded-lg shadow-md ${
                messageType === "success"
                  ? "bg-green-900 text-green-100"
                  : "bg-orange-900 text-orange-100"
              }`}
            >
              {message}
            </div>
          )}

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <SummaryCard
              icon={faLayerGroup}
              title="totalSpecializations"
              value={summaryMetrics.total}
              bgColor="bg-gray-900"
              textColor="text-blue-400"
            />
            <SummaryCard
              icon={faCheck}
              title="activeSpecializations"
              value={summaryMetrics.active}
              bgColor="bg-gray-900"
              textColor="text-green-400"
            />
            <SummaryCard
              icon={faTimes}
              title="inactiveSpecializations"
              value={summaryMetrics.inactive}
              bgColor="bg-gray-900"
              textColor="text-red-400"
            />
            <SummaryCard
              icon={faCalendarAlt}
              title="newSpecializations30Days"
              value={summaryMetrics.newLast30Days}
              bgColor="bg-gray-900"
              textColor="text-yellow-400"
            />
          </div>

          {/* Action Bar - Centered */}
          <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-700 mb-6">
            <div className="flex flex-col items-center gap-4 mb-6">
              <div className="text-orange-400 flex items-center text-lg mb-2">
                <FontAwesomeIcon icon={faLayerGroup} className="mr-2" />
                <span className="font-semibold">
                  {t("filteredSpecializations")}:
                </span>
                <span className="ml-2 px-3 py-1 bg-orange-600 text-white rounded-full">
                  {filteredSortedData.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-3xl">
                <div className="relative col-span-1 sm:col-span-2">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FontAwesomeIcon
                      icon={faSearch}
                      className="text-gray-400"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder={t("searchSpecializations")}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full text-gray-300 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                  />
                </div>

                <div className="relative">
                  <button
                    onClick={() => setFilterMenuVisible(!filterMenuVisible)}
                    className="py-2 bg-indigo-600 px-4 rounded-lg text-white flex items-center justify-center hover:bg-indigo-700 transition duration-200 w-full"
                  >
                    <FontAwesomeIcon icon={faFilter} className="mr-2" />
                    {t("filters")}
                  </button>
                  {filterMenuVisible && (
                    <div className="absolute right-0 mt-2 bg-gray-800 text-gray-200 shadow-lg rounded-lg p-4 z-10 border border-gray-700 w-64">
                      <h4 className="font-semibold mb-3 pb-2 border-b border-gray-700">
                        {t("advancedFilters")}
                      </h4>

                      <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">
                          {t("status")}
                        </label>
                        <select
                          value={filters.active}
                          onChange={(e) =>
                            setFilters({ ...filters, active: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        >
                          <option value="">{t("allStatuses")}</option>
                          <option value="true">{t("active")}</option>
                          <option value="false">{t("inactive")}</option>
                        </select>
                      </div>

                      <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">
                          {t("fromDate")}
                        </label>
                        <input
                          type="date"
                          value={filters.dateFrom}
                          onChange={(e) =>
                            setFilters({ ...filters, dateFrom: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        />
                      </div>

                      <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">
                          {t("toDate")}
                        </label>
                        <input
                          type="date"
                          value={filters.dateTo}
                          onChange={(e) =>
                            setFilters({ ...filters, dateTo: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        />
                      </div>

                      <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">
                          {t("sortBy")}
                        </label>
                        <div className="flex gap-2">
                          <select
                            value={filters.sortField}
                            onChange={(e) =>
                              setFilters({
                                ...filters,
                                sortField: e.target.value,
                              })
                            }
                            className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                          >
                            <option value="created_at">
                              {t("dateCreated")}
                            </option>
                            <option value="name">{t("name")}</option>
                            <option value="active">{t("status")}</option>
                          </select>
                          <button
                            onClick={() =>
                              setFilters({
                                ...filters,
                                sortDirection:
                                  filters.sortDirection === "asc"
                                    ? "desc"
                                    : "asc",
                              })
                            }
                            className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600"
                            title={
                              filters.sortDirection === "asc"
                                ? t("ascending")
                                : t("descending")
                            }
                          >
                            <FontAwesomeIcon
                              icon={
                                filters.sortDirection === "asc"
                                  ? faSortAmountUp
                                  : faSortAmountDown
                              }
                            />
                          </button>
                        </div>
                      </div>

                      <div className="flex justify-between mt-4">
                        <button
                          onClick={() => {
                            setFilters({
                              active: "",
                              dateFrom: "",
                              dateTo: "",
                              sortField: "created_at",
                              sortDirection: "desc",
                            });
                            setFilterMenuVisible(false);
                          }}
                          className="px-3 py-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 text-sm"
                        >
                          {t("reset")}
                        </button>
                        <button
                          onClick={() => setFilterMenuVisible(false)}
                          className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm"
                        >
                          {t("apply")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
                    className="py-2 bg-orange-600 px-4 rounded-lg text-white flex items-center justify-center hover:bg-orange-700 transition duration-200 w-full"
                  >
                    <FontAwesomeIcon icon={faDownload} className="mr-2" />
                    {t("export")}
                  </button>
                  {downloadMenuVisible && (
                    <div className="absolute right-0 mt-2 bg-gray-800 text-gray-200 shadow-lg rounded-lg p-2 z-10 border border-gray-700 w-32">
                      {Object.keys(handleDownload).map((format) => (
                        <button
                          key={format}
                          onClick={() => {
                            handleDownload[format]();
                            setDownloadMenuVisible(false);
                          }}
                          className="block w-full px-4 py-2 text-left hover:bg-gray-700 rounded transition"
                        >
                          {format}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="py-2 bg-blue-600 px-6 rounded-lg text-white flex items-center justify-center hover:bg-blue-700 transition duration-200"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                {t("addSpecialization")}
              </button>
            </div>

            {/* Active Filters Display */}
            {(filters.active || filters.dateFrom || filters.dateTo) && (
              <div className="flex flex-wrap justify-center gap-2 mb-4 bg-gray-800 p-3 rounded-lg border border-gray-700">
                <span className="text-gray-400 text-sm">
                  {t("activeFilters")}:
                </span>
                {filters.active && (
                  <span className="px-2 py-1 bg-indigo-900 text-indigo-200 text-xs rounded-full flex items-center">
                    {t("status")}:{" "}
                    {filters.active === "true" ? t("active") : t("inactive")}
                    <button
                      className="ml-1 text-indigo-300 hover:text-indigo-100"
                      onClick={() => setFilters({ ...filters, active: "" })}
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.dateFrom && (
                  <span className="px-2 py-1 bg-indigo-900 text-indigo-200 text-xs rounded-full flex items-center">
                    {t("from")}:{" "}
                    {new Date(filters.dateFrom).toLocaleDateString()}
                    <button
                      className="ml-1 text-indigo-300 hover:text-indigo-100"
                      onClick={() => setFilters({ ...filters, dateFrom: "" })}
                    >
                      ×
                    </button>
                  </span>
                )}
                {filters.dateTo && (
                  <span className="px-2 py-1 bg-indigo-900 text-indigo-200 text-xs rounded-full flex items-center">
                    {t("to")}: {new Date(filters.dateTo).toLocaleDateString()}
                    <button
                      className="ml-1 text-indigo-300 hover:text-indigo-100"
                      onClick={() => setFilters({ ...filters, dateTo: "" })}
                    >
                      ×
                    </button>
                  </span>
                )}
                <button
                  className="px-2 py-1 text-xs text-gray-300 hover:text-gray-100 underline"
                  onClick={() =>
                    setFilters({
                      active: "",
                      dateFrom: "",
                      dateTo: "",
                      sortField: "created_at",
                      sortDirection: "desc",
                    })
                  }
                >
                  {t("clearAll")}
                </button>
              </div>
            )}

            <div className="overflow-x-auto rounded-lg shadow-md border border-gray-700">
              <table
                id="specialization-table"
                className="w-full text-sm text-left"
              >
                <thead className="text-xs uppercase bg-orange-800 text-white">
                  <tr>
                    <th className="px-6 py-3 rounded-tl-lg">#</th>
                    <th className="px-6 py-3">
                      <div className="flex items-center">
                        <FontAwesomeIcon icon={faLayerGroup} className="mr-2" />
                        {t("name")}
                      </div>
                    </th>
                    <th className="px-6 py-3">
                      <div className="flex items-center">
                        <FontAwesomeIcon icon={faInfoCircle} className="mr-2" />
                        {t("description")}
                      </div>
                    </th>
                    <th className="px-6 py-3">
                      <div className="flex items-center">
                        <FontAwesomeIcon icon={faCheck} className="mr-2" />
                        {t("status")}
                      </div>
                    </th>
                    <th className="px-6 py-3">
                      <div className="flex items-center">
                        <FontAwesomeIcon icon={faUserShield} className="mr-2" />
                        {t("createdBy")}
                      </div>
                    </th>
                    <th className="px-6 py-3">
                      <div className="flex items-center">
                        <FontAwesomeIcon
                          icon={faCalendarAlt}
                          className="mr-2"
                        />
                        {t("createdDate")}
                      </div>
                    </th>
                    <th className="px-6 py-3 rounded-tr-lg">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="text-center py-8 text-gray-400 bg-gray-800"
                      >
                        <div className="flex flex-col items-center">
                          <FontAwesomeIcon
                            icon={faLayerGroup}
                            className="text-4xl mb-3 text-gray-600"
                          />
                          <p>{t("noSpecializationsFound")}</p>
                          {(filters.active ||
                            filters.dateFrom ||
                            filters.dateTo ||
                            searchQuery) && (
                            <button
                              onClick={() => {
                                setFilters({
                                  active: "",
                                  dateFrom: "",
                                  dateTo: "",
                                  sortField: "created_at",
                                  sortDirection: "desc",
                                });
                                setSearchQuery("");
                              }}
                              className="mt-2 text-indigo-400 hover:underline"
                            >
                              {t("clearAllFilters")}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentItems.map((spec, index) => (
                      <tr
                        key={spec.id}
                        className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700 transition duration-200"
                      >
                        <td className="px-6 py-4 text-gray-300">
                          {(currentPage - 1) * itemsPerPage + index + 1}
                        </td>
                        <td className="px-6 py-4 text-gray-300 font-medium">
                          {spec.name}
                        </td>
                        <td className="px-6 py-4 text-gray-300">
                          <div className="flex items-center">
                            {spec.description ? (
                              <>
                                <span>
                                  {spec.description.substring(0, 10)}
                                  {spec.description.length > 10 ? "..." : ""}
                                </span>
                                <button
                                  onClick={() => openDescriptionModal(spec)}
                                  className="ml-2 text-blue-400 hover:text-blue-300 transition-colors"
                                  title={t("viewFullDescription")}
                                >
                                  <FontAwesomeIcon icon={faEye} />
                                </button>
                              </>
                            ) : (
                              <span className="text-gray-500 italic">
                                {t("noDescription")}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(
                              spec.active
                            )}`}
                          >
                            <FontAwesomeIcon
                              icon={getStatusIcon(spec.active)}
                              className="mr-1"
                            />
                            {spec.active ? t("active") : t("inactive")}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300">
                          {spec.created_by ? (
                            spec.created_by.email
                          ) : (
                            <span className="text-gray-500 italic">
                              {t("unknown")}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-300">
                          {new Date(spec.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => openEditModal(spec)}
                              className="px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                            >
                              <FontAwesomeIcon icon={faEdit} />
                            </button>
                            <button
                              onClick={() => confirmDelete(spec.id)}
                              className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredSortedData.length > 0 && (
              <div className="flex flex-col sm:flex-row justify-between items-center mt-6 bg-gray-900 p-4 rounded-lg border border-gray-700 text-gray-300">
                <div className="mb-4 sm:mb-0">
                  <span className="text-sm">
                    {t("showing")} {(currentPage - 1) * itemsPerPage + 1}{" "}
                    {t("to")}{" "}
                    {Math.min(
                      currentPage * itemsPerPage,
                      filteredSortedData.length
                    )}{" "}
                    {t("of")} {filteredSortedData.length} {t("entries")}
                  </span>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="mr-4">
                    <label className="text-sm mr-2">{t("itemsPerPage")}:</label>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="bg-gray-800 border border-gray-700 text-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {[5, 10, 25, 50].map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 rounded ${
                        currentPage === 1
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      &laquo;
                    </button>
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 rounded ${
                        currentPage === 1
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      &lt;
                    </button>

                    {/* Page numbers */}
                    {Array.from(
                      {
                        length: Math.min(
                          5,
                          Math.ceil(filteredSortedData.length / itemsPerPage)
                        ),
                      },
                      (_, i) => {
                        const pageNum = i + 1;
                        const isWithinRange =
                          currentPage - 2 <= pageNum &&
                          pageNum <= currentPage + 2;
                        const isFirstPage = pageNum === 1;
                        const isLastPage =
                          pageNum ===
                          Math.ceil(filteredSortedData.length / itemsPerPage);

                        if (isWithinRange || isFirstPage || isLastPage) {
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                              className={`w-8 h-8 flex items-center justify-center rounded ${
                                currentPage === pageNum
                                  ? "bg-orange-600 text-white"
                                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        } else if (
                          pageNum === currentPage - 3 ||
                          pageNum === currentPage + 3
                        ) {
                          return (
                            <span
                              key={pageNum}
                              className="w-8 h-8 flex items-center justify-center text-gray-500"
                            >
                              ...
                            </span>
                          );
                        }
                        return null;
                      }
                    )}

                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={
                        currentPage >=
                        Math.ceil(filteredSortedData.length / itemsPerPage)
                      }
                      className={`px-3 py-1 rounded ${
                        currentPage >=
                        Math.ceil(filteredSortedData.length / itemsPerPage)
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      &gt;
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage(
                          Math.ceil(filteredSortedData.length / itemsPerPage)
                        )
                      }
                      disabled={
                        currentPage >=
                        Math.ceil(filteredSortedData.length / itemsPerPage)
                      }
                      className={`px-3 py-1 rounded ${
                        currentPage >=
                        Math.ceil(filteredSortedData.length / itemsPerPage)
                          ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                          : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    >
                      &raquo;
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Analytics Section */}
          <div className="mt-8">
            <div className="bg-gray-900 p-6 rounded-lg shadow-lg border border-gray-700 mb-6">
              <h2 className="text-xl font-bold text-orange-500 mb-4 flex items-center">
                <FontAwesomeIcon icon={faChartPie} className="mr-2" />
                {t("specializationAnalytics")}
              </h2>

              {specializationData.length > 0 ? (
                renderCharts()
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <FontAwesomeIcon
                    icon={faChartPie}
                    className="text-4xl mb-3 text-gray-600"
                  />
                  <p>{t("noDataForCharts")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Add Modal */}
        {isAddModalOpen && (
          <AddSpecializationModal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            onSuccess={handleAddSuccess}
            token={token}
          />
        )}

        {/* Edit Modal */}
        {isEditModalOpen && selectedSpecialization && (
          <EditSpecializationModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={handleEditSuccess}
            specialization={selectedSpecialization}
            token={token}
          />
        )}

        {/* Delete Confirmation Modal */}
        {isDeleteModalOpen && (
          <ConfirmationModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            onConfirm={handleDelete}
            title={t("deleteSpecialization")}
            message={t("deleteSpecializationConfirmation")}
          />
        )}

        {/* Description Modal */}
        {isDescriptionModalOpen && (
          <DescriptionModal
            isOpen={isDescriptionModalOpen}
            onClose={() => setIsDescriptionModalOpen(false)}
            title={selectedDescription.title}
            description={selectedDescription.description}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}

export default Specializations;
