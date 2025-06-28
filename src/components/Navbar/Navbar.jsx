/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
// Navbar.jsx
import React, { useState, useEffect } from "react";
import { HiMenuAlt3, HiMenuAlt1 } from "react-icons/hi";
import { FaGlobe, FaUser, FaBalanceScale, FaFileAlt, FaComments, FaSearch } from "react-icons/fa";
import ResponsiveMenu from "./ResponsiveMenu";
import Logo from "../../assets/pictures/logo.jpg";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const MenuLinks = [
  { id: 1, name: "home", link: "/#home", icon: "home" },
  { id: 2, name: "findLawyer", link: "/#find-lawyer", icon: "search" },
  { id: 3, name: "legalServices", link: "/#services", icon: "services" },
  { id: 4, name: "caseTracking", link: "/#case-tracking", icon: "tracking" },
  { id: 5, name: "contact", link: "/#contact", icon: "contact" },
];

// Language options
export const Languages = [
  { id: 1, name: "English", code: "en" },
  { id: 2, name: "Kinyarwanda", code: "rw" },
  { id: 3, name: "French", code: "fr" },
];

const Navbar = () => {
  const [showMenu, setShowMenu] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  const navigate = useNavigate();
  
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    // Get language from local storage or use default
    const savedLang = localStorage.getItem('i18nextLng');
    const langObj = Languages.find(lang => lang.code === savedLang);
    return langObj ? langObj.name : "English";
  });
  
  const toggleMenu = () => setShowMenu(!showMenu);
  const handleLoginClick = () => navigate("/login");
  
  const toggleLanguageDropdown = () => {
    setShowLanguageDropdown(!showLanguageDropdown);
  };
  
  const changeLanguage = (langName, langCode) => {
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langName);
    setShowLanguageDropdown(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (showLanguageDropdown) {
        setShowLanguageDropdown(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showLanguageDropdown]);

   return (
    <header className="fixed top-0 left-0 right-0 z-20 w-full">
      {/* Top Bar - Updated to dark blue */}
      <div className="bg-blue-900 text-white py-2 text-sm flex justify-end px-6 md:px-12">
        <div className="flex items-center gap-4">
          <button onClick={handleLoginClick} className="flex items-center gap-1 hover:text-blue-300">
            <FaUser /> {t("navbar.login")}
          </button>
          <div className="relative">
            <button 
              className="flex items-center gap-1 hover:text-blue-300"
              onClick={(e) => {
                e.stopPropagation();
                toggleLanguageDropdown();
              }}
            >
              <FaGlobe /> {currentLanguage} ▼
            </button>
            
            {/* Language Dropdown */}
            {showLanguageDropdown && (
              <div className="absolute right-0 mt-2 w-36 bg-white rounded-md shadow-lg py-1 z-30">
                {Languages.map(lang => (
                  <button 
                    key={lang.id}
                    className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-blue-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      changeLanguage(lang.name, lang.code);
                    }}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white shadow-md py-3 px-6 md:px-12">
        <div className="flex justify-between items-center">
          {/* Mobile Hamburger */}
          <div className="md:hidden flex items-center">
            {showMenu ? (
              <HiMenuAlt1 onClick={toggleMenu} className="cursor-pointer text-blue-900" size={30} />
            ) : (
              <HiMenuAlt3 onClick={toggleMenu} className="cursor-pointer text-blue-900" size={30} />
            )}
          </div>
          
          {/* Logo */}
          <a href="#home" className="flex items-center gap-3 md:ml-0">
            <img src={Logo} alt="Junction Solutions Logo" className="w-24" />
            <span className="text-xl font-semibold text-blue-900">{t("brand.name")}</span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:block">
            <ul className="flex items-center gap-6">
              {MenuLinks.map(({ id, name, link }) => (
                <li key={id}>
                  <a 
                    href={link} 
                    className="text-lg text-gray-700 font-medium hover:text-blue-600 py-2 border-b-2 border-transparent hover:border-blue-600 transition-colors"
                  >
                    {t(`navbar.${name}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get Help Button - Updated to blue */}
          <div className="flex items-center">
            <button className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition">
              {t("navbar.getLegalHelp")}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Responsive Menu - Update colors similarly */}
      <ResponsiveMenu 
        showMenu={showMenu} 
        setShowMenu={setShowMenu} 
        currentLanguage={currentLanguage}
        changeLanguage={(name, code) => changeLanguage(name, code)}
        menuLinks={MenuLinks}
      />
    </header>
  );
};
export default Navbar;