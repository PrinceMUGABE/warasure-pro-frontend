/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import warrantyImage from "../../assets/pictures/searchWarrant2.jpg"; // Image representing warranty claims
import techSupportImage from "../../assets/pictures/Technical-Tech-Support-Screen.jpg"; // Image representing technical support
import junctionLogo from "../../assets/pictures/logo.jpg"; // Junction Solutions logo

import { useTranslation } from "react-i18next";

const Hero = () => {
  const { t } = useTranslation();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeContentIndex, setActiveContentIndex] = useState(0);
  
  // Updated images for warranty claims system
  const images = [
    warrantyImage, 
    techSupportImage,
    junctionLogo
  ];
  
  // Updated content slides for Warrasure Pro system
  const contentSlides = [
    {
      title: "warrantyClaimAutomation",
      description: "warrantyClaimAutomationDesc",
      ctaPrimary: "startClaim",
      ctaSecondary: "learnMore"
    },
    {
      title: "deviceValidationSystem",
      description: "deviceValidationSystemDesc",
      ctaPrimary: "validateDevice",
      ctaSecondary: "supportCenter"
    },
    {
      title: "seamlessSupportIntegration",
      description: "seamlessSupportIntegrationDesc",
      ctaPrimary: "contactSupport",
      ctaSecondary: "faqs"
    }
  ];

  useEffect(() => {
    const imageInterval = setInterval(() => {
      setActiveImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    
    const contentInterval = setInterval(() => {
      setActiveContentIndex((prevIndex) => (prevIndex + 1) % contentSlides.length);
    }, 5000);
    
    return () => {
      clearInterval(imageInterval);
      clearInterval(contentInterval);
    };
  }, [images.length, contentSlides.length]);

  // const handlePrimaryAction = () => {
  //   // Route to appropriate action based on current slide
  //   switch(activeContentIndex) {
  //     case 0: 
  //       window.location.href = "/new-claim";
  //       break;
  //     case 1:
  //       window.location.href = "/validate";
  //       break;
  //     case 2:
  //       window.location.href = "/support";
  //       break;
  //     default:
  //       window.location.href = "/";
  //   }
  // };

  // const handleSecondaryAction = () => {
  //   // Route to appropriate secondary action
  //   switch(activeContentIndex) {
  //     case 0: 
  //       window.location.href = "/about-warranty";
  //       break;
  //     case 1:
  //       window.location.href = "/support-center";
  //       break;
  //     case 2:
  //       window.location.href = "/faqs";
  //       break;
  //     default:
  //       window.location.href = "/";
  //   }
  // };

  return (
    <div className="bg-white relative overflow-hidden pt-28 pb-10">
      {/* Main content container */}
      <div className="relative z-20 flex flex-col lg:flex-row max-w-7xl mx-auto">
        {/* Left side - Image slider */}
        <div className="w-full lg:w-1/2 h-[400px] lg:h-[550px] relative overflow-hidden rounded-lg shadow-xl">
          {images.map((img, index) => (
            <div 
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                activeImageIndex === index ? "opacity-100" : "opacity-0"
              }`}
            >
              <img 
                src={img} 
                alt={t(`hero.imageAlt${index + 1}`)} 
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
        
        {/* Right side - Content slider */}
        <div className="w-full lg:w-1/2 bg-blue-900 text-white p-6 lg:p-10 flex flex-col justify-center relative z-20 min-h-[400px] rounded-lg shadow-xl ml-0 lg:ml-6 mt-6 lg:mt-0">
          {contentSlides.map((slide, index) => (
            <div 
              key={index}
              className={`transition-opacity duration-1000 absolute inset-0 p-6 lg:p-10 flex flex-col justify-center ${
                activeContentIndex === index ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <h2 className="text-2xl md:text-3xl xl:text-4xl font-bold mb-4">
                {t(`hero.${slide.title}`)}
              </h2>
              <p className="text-sm md:text-base lg:text-lg mb-8 text-blue-100">
                {t(`hero.${slide.description}`)}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick=""
                  className="bg-white text-blue-900 py-3 px-6 rounded-lg hover:bg-blue-50 transition font-semibold text-sm md:text-base shadow-md"
                >
                  {t(`hero.${slide.ctaPrimary}`)}
                </button>
                <button 
                  onClick=""
                  className="border-2 border-white text-white py-3 px-6 rounded-lg hover:bg-blue-800 transition font-semibold text-sm md:text-base"
                >
                  {t(`hero.${slide.ctaSecondary}`)}
                </button>
              </div>
            </div>
          ))}
          
          {/* Dots navigation */}
          <div className="flex justify-center mt-6 gap-2 relative z-30">
            {contentSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setActiveContentIndex(index);
                  setActiveImageIndex(index);
                }}
                className={`h-3 w-3 rounded-full transition-all ${
                  activeContentIndex === index ? "bg-white w-6" : "bg-blue-700"
                }`}
                aria-label={`${t("hero.goToSlide")} ${index + 1}`}
              ></button>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
};

export default Hero;