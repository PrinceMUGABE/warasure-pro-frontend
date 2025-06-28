/* eslint-disable no-unused-vars */
import React from "react";
import { BarChart2, ShieldCheck, Clock, Database, TrendingUp, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

const WarrantyAnalytics = () => {
  const { t } = useTranslation();
  const analyticsFeatures = [
    {
      title: "claimAnalysisIntelligence",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <BarChart2 color="white" size={30} strokeWidth={2} />
      </div>,
      description: "claimAnalysisIntelligenceDesc"
    },
    {
      title: "repairTimeOptimization",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Clock color="white" size={30} strokeWidth={2} />
      </div>,
      description: "repairTimeOptimizationDesc"
    },
    {
      title: "warrantyCostAnalytics",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <TrendingUp color="white" size={30} strokeWidth={2} />
      </div>,
      description: "warrantyCostAnalyticsDesc"
    },
    {
      title: "deviceRiskAssessment",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <AlertCircle color="white" size={30} strokeWidth={2} />
      </div>,
      description: "deviceRiskAssessmentDesc"
    },
    {
      title: "coverageCompliance",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <ShieldCheck color="white" size={30} strokeWidth={2} />
      </div>,
      description: "coverageComplianceDesc"
    },
    {
      title: "devicePerformanceInsights",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Database color="white" size={30} strokeWidth={2} />
      </div>,
      description: "devicePerformanceInsightsDesc"
    }
  ];

  return (
    <section id="warranty-analytics" className="py-16 bg-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-blue-900 mb-3">
            {t("warrantyAnalyticsTitle")}
          </h2>
          <p className="text-blue-800 max-w-3xl mx-auto">
            {t("warrantyAnalyticsSubtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {analyticsFeatures.map((feature, index) => (
            <div 
              key={index} 
              className="flex flex-col bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300 border border-blue-100 hover:border-orange-300"
            >
              <div className="flex-shrink-0 mb-4 self-center">
                {feature.icon}
              </div>
              <div className="text-center">
                <h3 className="text-xl font-semibold text-blue-800 mb-3">
                  {t(feature.title)}
                </h3>
                <p className="text-blue-700">
                  {t(feature.description)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg text-center shadow-sm border border-blue-100">
            <div className="text-3xl font-bold text-blue-700 mb-2">95%</div>
            <p className="text-blue-800">{t("claimApprovalRate")}</p>
          </div>
          <div className="bg-white p-6 rounded-lg text-center shadow-sm border border-blue-100">
            <div className="text-3xl font-bold text-blue-700 mb-2">40%</div>
            <p className="text-blue-800">{t("fasterProcessing")}</p>
          </div>
          <div className="bg-white p-6 rounded-lg text-center shadow-sm border border-blue-100">
            <div className="text-3xl font-bold text-blue-700 mb-2">10K+</div>
            <p className="text-blue-800">{t("devicesAnalyzed")}</p>
          </div>
          <div className="bg-white p-6 rounded-lg text-center shadow-sm border border-blue-100">
            <div className="text-3xl font-bold text-blue-700 mb-2">99%</div>
            <p className="text-blue-800">{t("complianceRate")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WarrantyAnalytics;