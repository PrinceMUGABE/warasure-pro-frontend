/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
// Use the images you provided
import justiceImage from "../../assets/pictures/justice-photo.jpg"; // Assuming the first image with scales and gavel
import legalServicesImage from "../../assets/pictures/legal2.jpeg"; // Assuming the second image with "LEGAL SERVICES" text
import fixLawLogo from "../../assets/pictures/logo1.jpeg"; // Assuming this is the circular FixLaw logo

// Simple translation function (same as in Navbar)
const useTranslation = () => {
  return {
    t: (text) => text, // For now, just return the original text
  };
};

const Hero = () => {
  const { t } = useTranslation();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeContentIndex, setActiveContentIndex] = useState(0);
  
  const images = [justiceImage, legalServicesImage];
  
  // Updated content slides for legal services
  const contentSlides = [
    {
      title: "AI-Powered Legal Matchmaking",
      description: "Our Bridge to Legal Help System analyzes your case details and connects you with the right legal professionals based on expertise, case type, and your preferences."
    },
    {
      title: "Virtual Consultations & Document Management",
      description: "Access secure video conferencing with legal experts and manage your case documents in one place. Our platform enables seamless communication and secure document sharing."
    },
    {
      title: "Comprehensive Legal Resources",
      description: "Access our extensive library of legal articles, FAQs, and document templates to help you understand your legal needs and make informed decisions about your case."
    }
  ];

  useEffect(() => {
    const imageInterval = setInterval(() => {
      setActiveImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    
    const contentInterval = setInterval(() => {
      setActiveContentIndex((prevIndex) => (prevIndex + 1) % contentSlides.length);
    }, 3000);
    
    return () => {
      clearInterval(imageInterval);
      clearInterval(contentInterval);
    };
  }, [images.length, contentSlides.length]);

  const handleGetLegalHelp = () => {
    window.location.href = "/legal-help";
  };

  return (
    <div className="bg-white relative overflow-hidden pt-40">
      {/* Main content container */}
      <div className="relative z-20 flex flex-col md:flex-row">
        {/* Left side - Image slider */}
        <div className="w-full md:w-1/2 h-[400px] md:h-[500px] relative overflow-hidden">
          {images.map((img, index) => (
            <div 
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                activeImageIndex === index ? "opacity-100" : "opacity-0"
              }`}
            >
              <img 
                src={img} 
                alt={`Legal Services ${index + 1}`} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        
        {/* Right side - Content slider */}
        <div className="w-full md:w-1/2 bg-blue-900 text-white p-4 flex flex-col justify-center relative z-20 min-h-[400px]">
          {contentSlides.map((slide, index) => (
            <div 
              key={index}
              className={`transition-opacity duration-1000 absolute inset-0 p-8 flex flex-col justify-center ${
                activeContentIndex === index ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <h2 className="text-2xl md:text-3xl font-semibold mb-4">
                {t(slide.title)}
              </h2>
              <p className="text-sm md:text-base mb-6">
                {t(slide.description)}
              </p>
              <div className="flex gap-4">
                <button className="border border-white text-white py-2 px-4 rounded hover:bg-white hover:text-blue-900 transition">
                  {t("EXPLORE RESOURCES")}
                </button>
                <button 
                  onClick={handleGetLegalHelp}
                  className="bg-white text-blue-900 py-2 px-4 rounded hover:bg-gray-200 transition"
                >
                  {t("GET LEGAL HELP")}
                </button>
              </div>
            </div>
          ))}
          
          {/* Dots navigation */}
          <div className="flex justify-center mt-auto gap-2 relative z-30">
            {contentSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveContentIndex(index)}
                className={`h-2 w-2 rounded-full transition-colors ${
                  activeContentIndex === index ? "bg-white" : "bg-blue-700"
                }`}
              ></button>
            ))}
          </div>
        </div>
      </div>
      
      {/* Bottom section with company information */}
      
    </div>
  );
};


// {/* <div className="text-center py-8 px-4 max-w-4xl mx-auto pt-8">
//         {/* <div className="flex justify-center mb-4">
//           <img src={fixLawLogo} alt="FixLaw Chambers Logo" className="h-16" />
//         </div> */}
//         {/* <h3 className="text-2xl font-bold text-blue-800">
//           {t("THE BRIDGE TO LEGAL HELP SYSTEM")}
//         </h3>
//         <p className="text-gray-700 mt-4">
//           {t("Revolutionizing access to legal services through innovative technology that bridges the gap between citizens and legal professionals")}
//         </p> */}
//         {/* <p className="text-gray-700 mt-2">
//           {t("We provide ")} 
//           <span className="text-blue-700">{t("tailored legal recommendations")}</span> 
//           {t(" and ")} 
//           <span className="text-blue-700">{t("real-time legal assistance")}</span>.
//         </p> */}
//         {/* <p className="text-blue-700 font-semibold mt-4 flex items-center justify-center">
//           <span className="text-4xl mr-2">"</span>
//           {t("Justice is accessible to all through technology")}
//           <span className="text-4xl ml-2">"</span>
//         </p> */}
//       </div> */}

export default Hero;