/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import { 
  Scale, 
  MessagesSquare, 
  FileText, 
  Search, 
  BookOpen, 
  AlertCircle, 
  Users, 
  ClipboardList,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

// Simple translation function (same as in other components)
const useTranslation = () => {
  return {
    t: (text) => text, // For now, just return the original text
  };
};

const servicesData = [
  {
    name: "AI Legal Matchmaking",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <Search color="white" size={30} />
    </div>,
    description: "Find the right lawyer based on your case needs and preferences",
    ctaText: "Find a Lawyer",
    link: "#find-lawyer",
  },
  {
    name: "Virtual Consultations",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <MessagesSquare color="white" size={30} />
    </div>,
    description: "Connect with legal professionals through secure video conferencing",
    ctaText: "Schedule Consultation",
    link: "#consultations",
  },
  {
    name: "Document Management",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <FileText color="white" size={30} />
    </div>,
    description: "Securely upload, store, and share legal documents",
    ctaText: "Manage Documents",
    link: "#documents",
  },
  {
    name: "Case Tracking",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <ClipboardList color="white" size={30} />
    </div>,
    description: "Monitor your case progress and receive real-time updates",
    ctaText: "Track Your Case",
    link: "#case-tracking",
  },
  {
    name: "Legal Resources",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <BookOpen color="white" size={30} />
    </div>,
    description: "Access our library of legal articles, FAQs, and templates",
    ctaText: "Browse Resources",
    link: "#resources",
  },
  {
    name: "Legal Advisory",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <Scale color="white" size={30} />
    </div>,
    description: "Get professional legal advice tailored to your situation",
    ctaText: "Get Advice",
    link: "#advisory",
  },
  {
    name: "Client Feedback",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <AlertCircle color="white" size={30} />
    </div>,
    description: "Rate your experience and view advocate ratings",
    ctaText: "View Ratings",
    link: "#feedback",
  },
  {
    name: "Community Support",
    icon: <div className="rounded-full bg-blue-700 p-6 w-20 h-20 flex items-center justify-center">
      <Users color="white" size={30} />
    </div>,
    description: "Connect with others facing similar legal challenges",
    ctaText: "Join Community",
    link: "#community",
  },
];

const LegalServices = () => {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [isHovering, setIsHovering] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const autoScrollTimerRef = useRef(null);
  const servicesPerPage = isMobile ? 1 : 4;
  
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
    // Reset timer when manually changing pages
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

  const handlePrevPage = () => {
    setCurrentPage(current => current > 1 ? current - 1 : totalPages);
    // Reset timer when manually changing pages
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = setInterval(() => {
        if (!isHovering) {
          setCurrentPage(prevPage => 
            prevPage === totalPages ? 1 : prevPage + 1
          );
        }
      }, 6000);
    }
  };

  // Get current services based on pagination
  const indexOfLastService = currentPage * servicesPerPage;
  const indexOfFirstService = indexOfLastService - servicesPerPage;
  const currentServices = servicesData.slice(indexOfFirstService, indexOfLastService);

  return (
    <section id="services">
      <div 
        className="bg-gradient-to-b from-gray-900 to-gray-800 text-white py-16"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="container mx-auto px-4 relative">
          <div className="pb-10 text-center">
            <h1 className="text-4xl font-bold mb-3">
              {t("Bridge to Legal Services")}
            </h1>
            <p className="text-gray-300 text-lg max-w-3xl mx-auto">
              {t("Comprehensive legal support through innovative technology and professional expertise")}
            </p>
          </div>

          {/* Side buttons for desktop */}
          {!isMobile && (
            <>
              <button 
                onClick={handlePrevPage}
                className="absolute left-0 top-1/2 -translate-y-1/2 md:flex hidden items-center justify-center w-10 h-10 rounded-full bg-blue-800 bg-opacity-50 hover:bg-opacity-80 transition-all z-10"
                aria-label="Previous services"
              >
                <ChevronLeft size={24} color="white" />
              </button>
              
              <button 
                onClick={handleNextPage}
                className="absolute right-0 top-1/2 -translate-y-1/2 md:flex hidden items-center justify-center w-10 h-10 rounded-full bg-blue-800 bg-opacity-50 hover:bg-opacity-80 transition-all z-10"
                aria-label="Next services"
              >
                <ChevronRight size={24} color="white" />
              </button>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-6 mb-8">
            {currentServices.map((service) => (
              <div
                key={service.name}
                className="flex flex-col items-center w-64 text-center p-6 bg-gray-800 rounded-xl border border-gray-700 hover:border-blue-500 shadow-lg hover:shadow-blue-800/20 transition-all duration-300"
              >
                <div className="mb-6 flex justify-center transform hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-xl font-medium mb-3">{t(service.name)}</h3>
                <p className="text-gray-300 mb-6 text-sm">{t(service.description)}</p>
                
                {/* Button is now commented out but kept in code */}
                {/* <a 
                  href={service.link} 
                  className="bg-blue-700 hover:bg-blue-600 text-white py-2 px-4 rounded-full text-sm transition-colors"
                >
                  {t(service.ctaText)}
                </a> */}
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
                    currentPage === index + 1 ? 'bg-blue-500 w-6' : 'bg-gray-500'
                  }`}
                  aria-label={`Go to page ${index + 1}`}
                  aria-current={currentPage === index + 1 ? 'true' : 'false'}
                />
              ))}
            </div>
          )}
          
          {/* Page indicator completely removed */}
        </div>
      </div>
    </section>
  );
};

export default LegalServices;