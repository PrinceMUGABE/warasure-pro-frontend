/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import { 
  ShieldCheck,
  Settings,
  FileSearch,
  ClipboardCheck,
  Headphones,
  Database,
  AlertCircle,
  Users,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useTranslation } from "react-i18next";

const WarrantyServices = () => {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [isHovering, setIsHovering] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const autoScrollTimerRef = useRef(null);
  const servicesPerPage = isMobile ? 1 : 4;
  
  // Updated services data for warranty management system
  const servicesData = [
    {
      name: "warrantyValidation",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <ShieldCheck color="white" size={30} />
      </div>,
      description: "warrantyValidationDesc",
      ctaText: "validateNow",
      link: "#validate",
    },
    {
      name: "claimSubmission",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <FileSearch color="white" size={30} />
      </div>,
      description: "claimSubmissionDesc",
      ctaText: "submitClaim",
      link: "#submit-claim",
    },
    {
      name: "statusTracking",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <ClipboardCheck color="white" size={30} />
      </div>,
      description: "statusTrackingDesc",
      ctaText: "trackStatus",
      link: "#tracking",
    },
    {
      name: "technicalSupport",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Headphones color="white" size={30} />
      </div>,
      description: "technicalSupportDesc",
      ctaText: "getSupport",
      link: "#support",
    },
    {
      name: "deviceDatabase",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Database color="white" size={30} />
      </div>,
      description: "deviceDatabaseDesc",
      ctaText: "browseDevices",
      link: "#devices",
    },
    {
      name: "repairServices",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Settings color="white" size={30} />
      </div>,
      description: "repairServicesDesc",
      ctaText: "requestRepair",
      link: "#repairs",
    },
    {
      name: "claimAssistance",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <AlertCircle color="white" size={30} />
      </div>,
      description: "claimAssistanceDesc",
      ctaText: "getHelp",
      link: "#assistance",
    },
    {
      name: "customerCommunity",
      icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
        <Users color="white" size={30} />
      </div>,
      description: "customerCommunityDesc",
      ctaText: "joinCommunity",
      link: "#community",
    },
  ];
  
  const totalPages = Math.ceil(servicesData.length / servicesPerPage);

  // Check for mobile/desktop view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Auto-scroll functionality
  useEffect(() => {
    const startAutoScroll = () => {
      autoScrollTimerRef.current = setInterval(() => {
        if (!isHovering) {
          setCurrentPage(prevPage => 
            prevPage === totalPages ? 1 : prevPage + 1
          );
        }
      }, 5000); // Change every 5 seconds
    };
    
    startAutoScroll();
    
    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
      }
    };
  }, [totalPages, isHovering]);

  const handleNextPage = () => {
    setCurrentPage(current => current < totalPages ? current + 1 : 1);
    resetAutoScrollTimer();
  };

  const handlePrevPage = () => {
    setCurrentPage(current => current > 1 ? current - 1 : totalPages);
    resetAutoScrollTimer();
  };

  const resetAutoScrollTimer = () => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = setInterval(() => {
        if (!isHovering) {
          setCurrentPage(prevPage => 
            prevPage === totalPages ? 1 : prevPage + 1
          );
        }
      }, 5000);
    }
  };

  // Get current services based on pagination
  const indexOfLastService = currentPage * servicesPerPage;
  const indexOfFirstService = indexOfLastService - servicesPerPage;
  const currentServices = servicesData.slice(indexOfFirstService, indexOfLastService);

  return (
    <section id="warranty-services">
      <div 
        className="bg-gradient-to-b from-blue-900 to-blue-800 text-white py-16"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="container mx-auto px-4 relative">
          <div className="pb-10 text-center">
            <h1 className="text-4xl font-bold mb-3">
              {t("warrantyServicesTitle")}
            </h1>
            <p className="text-blue-100 text-lg max-w-3xl mx-auto">
              {t("warrantyServicesDescription")}
            </p>
          </div>

          {/* Side buttons for desktop */}
          {!isMobile && (
            <>
              <button 
                onClick={handlePrevPage}
                className="absolute left-0 top-1/2 -translate-y-1/2 md:flex hidden items-center justify-center w-10 h-10 rounded-full bg-blue-700 bg-opacity-70 hover:bg-opacity-100 transition-all z-10"
                aria-label={t("previousServices")}
              >
                <ChevronLeft size={24} color="white" />
              </button>
              
              <button 
                onClick={handleNextPage}
                className="absolute right-0 top-1/2 -translate-y-1/2 md:flex hidden items-center justify-center w-10 h-10 rounded-full bg-blue-700 bg-opacity-70 hover:bg-opacity-100 transition-all z-10"
                aria-label={t("nextServices")}
              >
                <ChevronRight size={24} color="white" />
              </button>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-6 mb-8">
            {currentServices.map((service) => (
              <div
                key={service.name}
                className="flex flex-col items-center w-64 text-center p-6 bg-blue-800 rounded-xl border border-blue-700 hover:border-orange-500 shadow-lg hover:shadow-orange-500/20 transition-all duration-300"
              >
                <div className="mb-6 flex justify-center transform hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-medium mb-3">{t(service.name)}</h3>
                <p className="text-blue-100 mb-6 text-sm">{t(service.description)}</p>
                
                <a 
                  href={service.link} 
                  className="bg-orange-600 hover:bg-orange-500 text-white py-2 px-4 rounded-full text-sm transition-colors"
                >
                  {t(service.ctaText)}
                </a>
              </div>
            ))}
          </div>
          
          {/* Dot pagination for mobile */}
          {isMobile && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    currentPage === index + 1 ? 'bg-orange-500 w-6' : 'bg-blue-500'
                  }`}
                  aria-label={t("goToPage", { page: index + 1 })}
                  aria-current={currentPage === index + 1 ? 'true' : 'false'}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default WarrantyServices;