/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Send, Mail, User, FileText, Smartphone, Package } from "lucide-react";
import { useTranslation } from "react-i18next";

const WarrantyContact = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    device: "",
    serialNumber: "",
    issueDescription: "",
  });
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    device: "",
    serialNumber: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    validateField(e.target.name, e.target.value);
  };

  const validateField = (name, value) => {
    let error = "";
    if (name === "name") {
      if (!value.trim()) {
        error = t("fieldRequired");
      }
    } else if (name === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        error = t("validEmailRequired");
      }
    } else if (name === "device") {
      if (!value.trim()) {
        error = t("fieldRequired");
      }
    } else if (name === "serialNumber") {
      if (!value.trim()) {
        error = t("fieldRequired");
      }
    }
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasErrors = Object.values(errors).some((error) => error);
    const hasEmptyFields = Object.values(formData).some(
      (field) => !field.trim()
    );

    if (hasErrors || hasEmptyFields) {
      setMessage(t("fixErrorsAndFillFields"));
      return;
    }

    setLoading(true);

    // Simulate an API call
    setTimeout(() => {
      setMessage(t("claimSubmittedSuccessfully"));
      setFormData({
        name: "",
        email: "",
        device: "",
        serialNumber: "",
        issueDescription: "",
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <section className="bg-blue-900 py-16" id="warranty-contact">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t("warrantySupportTitle")}
          </h2>
          <p className="text-blue-100 max-w-2xl mx-auto">
            {t("warrantySupportDescription")}
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-blue-800 rounded-lg shadow-xl overflow-hidden">
            <div className="p-6 bg-blue-700 text-white">
              <h3 className="text-xl font-semibold">
                {t("submitWarrantyClaim")}
              </h3>
              <p className="text-blue-100 mt-1">
                {t("claimSubmissionGuidelines")}
              </p>
            </div>

            <div className="p-6">
              {message && (
                <div
                  className={`mb-5 p-3 rounded ${
                    message.includes(t("claimSubmittedSuccessfully"))
                      ? "bg-green-900 text-green-100"
                      : "bg-red-900 text-red-100"
                  }`}
                >
                  {message}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-blue-100 mb-2 font-medium">
                  {t("yourName")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={t("enterFullName")}
                    className="w-full p-3 pl-10 bg-blue-700 border border-blue-600 rounded-md text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                {errors.name && (
                  <p className="text-orange-400 text-sm mt-1">{errors.name}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-blue-100 mb-2 font-medium">
                  {t("emailAddress")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("yourEmailAddress")}
                    className="w-full p-3 pl-10 bg-blue-700 border border-blue-600 rounded-md text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                {errors.email && (
                  <p className="text-orange-400 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-blue-100 mb-2 font-medium">
                  {t("deviceModel")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Smartphone className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="text"
                    name="device"
                    value={formData.device}
                    onChange={handleChange}
                    placeholder={t("enterDeviceModel")}
                    className="w-full p-3 pl-10 bg-blue-700 border border-blue-600 rounded-md text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                {errors.device && (
                  <p className="text-orange-400 text-sm mt-1">{errors.device}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-blue-100 mb-2 font-medium">
                  {t("serialNumber")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Package className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="text"
                    name="serialNumber"
                    value={formData.serialNumber}
                    onChange={handleChange}
                    placeholder={t("enterSerialNumber")}
                    className="w-full p-3 pl-10 bg-blue-700 border border-blue-600 rounded-md text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
                {errors.serialNumber && (
                  <p className="text-orange-400 text-sm mt-1">{errors.serialNumber}</p>
                )}
              </div>

              <div className="mb-5">
                <label className="block text-blue-100 mb-2 font-medium">
                  {t("issueDescription")}
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                    <FileText className="h-5 w-5 text-blue-300" />
                  </div>
                  <textarea
                    rows={4}
                    name="issueDescription"
                    value={formData.issueDescription}
                    onChange={handleChange}
                    placeholder={t("describeDeviceIssue")}
                    className="w-full p-3 pl-10 bg-blue-700 border border-blue-600 rounded-md text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full p-3 bg-orange-600 text-white rounded-md hover:bg-orange-500 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-400 disabled:opacity-50 flex items-center justify-center gap-2"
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
                  <>
                    <Send className="h-5 w-5" />
                    {t("submitClaim")}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WarrantyContact;