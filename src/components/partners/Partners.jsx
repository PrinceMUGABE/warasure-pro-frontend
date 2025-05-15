/* eslint-disable no-unused-vars */
import React from "react";
import { Scale, FileSearch, Clock, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";

// Simple translation function (same as in other components)


const LegalAnalytics = () => {
  const { t } = useTranslation();
  const serviceFeatures = [
    {
      title: "Case Analysis Intelligence",
      icon: <div className="rounded-full bg-orange-700 p-6 w-20 h-20 flex items-center justify-center">
        <FileSearch color="white" size={30} strokeWidth={2} />
      </div>,
      description: "Our system analyzes thousands of similar legal cases to predict outcomes and recommend optimal strategies. By processing precedents and current case law, we provide data-driven insights that increase favorable resolution rates by 40% and reduce case duration by up to 35%, helping clients make informed decisions about their legal matters."
    },
    {
      title: "Legal Resource Optimization",
      icon: <div className="rounded-full bg-orange-700 p-6 w-20 h-20 flex items-center justify-center">
        <Clock color="white" size={30} strokeWidth={2} />
      </div>,
      description: "The Bridge system intelligently matches clients with the most suitable legal professionals based on case type, expertise required, and historical success rates. Our advanced scheduling algorithms optimize attorney time allocation, reducing client wait times by 60% while ensuring each case receives appropriate attention from the right legal expert."
    },
    {
      title: "Cost Transparency Analytics",
      icon: <div className="rounded-full bg-orange-700 p-6 w-20 h-20 flex items-center justify-center">
        <Scale color="white" size={30} strokeWidth={2} />
      </div>,
      description: "Our comprehensive fee tracking provides upfront clarity on legal expenses with predictive cost modeling for different case scenarios. The system identifies cost-saving opportunities while maintaining service quality, helping clients understand potential expenses before they occur. With our transparent billing analytics, clients report 85% higher satisfaction regarding fee structures."
    },
    {
      title: "Security & Compliance Dashboard",
      icon: <div className="rounded-full bg-orange-700 p-6 w-20 h-20 flex items-center justify-center">
        <Shield color="white" size={30} strokeWidth={2} />
      </div>,
      description: "Our interactive dashboards ensure all case materials and communications adhere to the highest security standards and regulatory requirements. With real-time compliance monitoring and automated risk assessment, both clients and legal professionals can confidently exchange sensitive information while maintaining complete data protection and jurisdictional compliance."
    }
  ];

  return (
    <section id="legal-analytics" className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-orange-800 mb-3">
            {t("Legal Excellence Through Advanced Analytics")}
          </h2>
          <p className="text-gray-700 max-w-3xl mx-auto">
            {t("Our Bridge to Legal Help system processes over 20,000 legal data points daily to optimize case strategies, match clients with ideal legal representation, and provide unprecedented transparency in the legal process.")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {serviceFeatures.map((feature, index) => (
            <div key={index} className="flex gap-6 bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300">
              <div className="flex-shrink-0 mt-2">
                {feature.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">
                  {t(feature.title)}
                </h3>
                <p className="text-gray-600">
                  {t(feature.description)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LegalAnalytics;