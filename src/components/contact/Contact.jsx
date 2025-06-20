/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Send, Mail, User, FileText, MessageSquare, Scale } from "lucide-react";

import { useTranslation } from "react-i18next";

const Contact = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    names: "",
    email: "",
    subject: "",
    description: "",
  });
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({
    names: "",
    email: "",
    subject: "",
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
    if (name === "names" || name === "subject") {
      if (/[^a-zA-Z\s]/.test(value)) {
        error = t("noNumbersOrSpecialCharacters");
      } else if (!value.trim()) {
        error = t("fieldRequired");
      }
    } else if (name === "email") {
      if (!value.endsWith("@gmail.com")) {
        error = t("emailMustEndWithGmail");
      } else if (!value.trim()) {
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
      setMessage(t("messageSentSuccessfully"));
      setFormData({
        names: "",
        email: "",
        subject: "",
        description: "",
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <section className="bg-gray-900 py-16" id="contact">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t("connectWithLegalAssistance")}
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto">
            {t("legalTeamReadyDescription")}
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="bg-gray-800 rounded-lg shadow-xl overflow-hidden">
            <div className="p-6 bg-orange-700 text-white">
              <h3 className="text-xl font-semibold">
                {t("requestLegalConsultation")}
              </h3>
              <p className="text-gray-100 mt-1">
                {t("submitInquiryDescription")}
              </p>
            </div>

            <div className="p-6">
              {message && (
                <div
                  className={`mb-5 p-3 rounded ${
                    message.includes(t("messageSentSuccessfully"))
                      ? "bg-green-900 text-green-100"
                      : "bg-red-900 text-red-100"
                  }`}
                >
                  {message}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-gray-300 mb-2 font-medium">
                  {t("yourName")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="names"
                    value={formData.names}
                    onChange={handleChange}
                    placeholder={t("enterFullName")}
                    className="w-full p-3 pl-10 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                {errors.names && (
                  <p className="text-red-400 text-sm mt-1">{errors.names}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-gray-300 mb-2 font-medium">
                  {t("emailAddress")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("yourEmailGmail")}
                    className="w-full p-3 pl-10 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-400 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-gray-300 mb-2 font-medium">
                  {t("legalMatter")}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Scale className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder={t("legalMatterExamples")}
                    className="w-full p-3 pl-10 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                {errors.subject && (
                  <p className="text-red-400 text-sm mt-1">{errors.subject}</p>
                )}
              </div>

              <div className="mb-5">
                <label className="block text-gray-300 mb-2 font-medium">
                  {t("caseDetails")}
                </label>
                <div className="relative">
                  <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                    <FileText className="h-5 w-5 text-gray-400" />
                  </div>
                  <textarea
                    rows={4}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder={t("describeLegalSituation")}
                    className="w-full p-3 pl-10 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full p-3 bg-orange-700 text-white rounded-md hover:bg-orange-600 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center justify-center gap-2"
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
                    {t("requestConsultation")}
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

export default Contact;
