/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { 
  FaUserCircle, 
  FaSignOutAlt, 
  FaComments,
  FaBalanceScale,
  FaGlobe
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { X, Menu, LogOut, ChevronDown, ChevronUp } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Logo from "../../assets/pictures/logo.jpg";
import { useTranslation } from "react-i18next";

const Languages = [
  { id: 1, name: "English", code: "en" },
  { id: 2, name: "Kinyarwanda", code: "rw" },
  { id: 3, name: "French", code: "fr" },
];

const Customer_Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  
  const { t, i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    const savedLang = localStorage.getItem('i18nextLng');
    const langObj = Languages.find(lang => lang.code === savedLang);
    return langObj ? langObj.name : "English";
  });

  const userData = JSON.parse(localStorage.getItem("userData")) || {};
  const userId = userData.id || "";
  const userName = userData.phone || "User";

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData && userData.phone) {
      setPhone(userData.phone);
    }
  }, []);

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setDropdownOpen(!dropdownOpen);
  };
  
  const toggleLanguageDropdown = (e) => {
    e.stopPropagation();
    setLanguageDropdownOpen(!languageDropdownOpen);
  };
  
  const changeLanguage = (langName, langCode, e) => {
    if (e) e.stopPropagation();
    i18n.changeLanguage(langCode);
    setCurrentLanguage(langName);
    setLanguageDropdownOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = () => {
      if (languageDropdownOpen) {
        setLanguageDropdownOpen(false);
      }
      if (dropdownOpen) {
        setDropdownOpen(false);
      }
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [languageDropdownOpen, dropdownOpen]);

  const Navbar_Links = [
    { id: 1, name: "Warranty", path: "/customer", icon: <FaBalanceScale className="text-xl text-blue-400" /> },
    { id: 2, name: "Claims", path: "/customer/cases", icon: <FaBalanceScale className="text-xl text-blue-400" /> },
    { id: 3, name: "Feedbacks", path: "/customer/feedbacks", icon: <FaComments className="text-xl text-blue-400" /> },
    { id: 4, name: "Profile", path: `/customer/profile`, icon: <FaUserCircle className="text-xl text-blue-400" /> },
  ];

  const Desktop_Nav_Links = Navbar_Links.filter(link => link.name !== "Profile");

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-gradient-to-r from-blue-900 to-blue-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/customer" className="flex items-center">
              <img src={Logo} alt="Logo" className="h-12 w-auto mr-3 rounded-lg" />
              <span className="text-white font-bold text-xl hidden sm:block">Warrasure Pro</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {Desktop_Nav_Links.map((link) => (
              <Link
                key={link.id}
                to={link.path}
                className={`flex items-center space-x-2 px-5 py-3 rounded-lg transition-all duration-200 ${
                  isActive(link.path)
                    ? "bg-blue-700 text-white font-medium shadow-md"
                    : "text-blue-100 hover:text-white hover:bg-blue-700/50"
                }`}
              >
                <span>{link.icon}</span>
                <span className="text-sm font-medium">{t(`${link.name}`)}</span>
              </Link>
            ))}
          </div>

          {/* User Menu & Language (Desktop) */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Language Selector */}
            <div className="relative">
              <button
                className="text-blue-100 hover:text-white flex items-center space-x-2 rounded-lg px-4 py-2 hover:bg-blue-700/50 transition-colors"
                onClick={toggleLanguageDropdown}
              >
                <FaGlobe className="text-lg" />
                <span className="text-sm font-medium">{currentLanguage}</span>
                {languageDropdownOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>
              
              {languageDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl z-50 border border-blue-200">
                  {Languages.map((lang) => (
                    <button
                      key={lang.id}
                      className={`block w-full text-left px-4 py-2.5 text-sm ${
                        currentLanguage === lang.name 
                          ? "bg-blue-100 text-blue-800 font-medium" 
                          : "text-gray-700 hover:bg-blue-50"
                      }`}
                      onClick={(e) => changeLanguage(lang.name, lang.code, e)}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* User Menu */}
            <div className="relative">
              <button 
                onClick={(e) => toggleDropdown(e)}
                className="flex items-center space-x-2 text-blue-100 hover:text-white rounded-lg px-4 py-2 hover:bg-blue-700/50 transition-colors"
              >
                <FaUserCircle className="text-xl" />
                <span className="text-sm font-medium">{userName}</span>
                {dropdownOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl z-50 border border-blue-200">
                  <Link 
                    to={`/customer/profile`}
                    className="block px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 rounded-t-lg"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="flex items-center">
                      <FaUserCircle className="mr-3 text-blue-500" />
                      <span>{t("My Profile")}</span>
                    </div>
                  </Link>
                  <div className="border-t border-blue-100"></div>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 rounded-b-lg"
                  >
                    <div className="flex items-center">
                      <LogOut className="h-4 w-4 mr-3" />
                      {t("Logout")}
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-blue-100 hover:text-white focus:outline-none p-2 rounded-lg hover:bg-blue-700/50"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-gradient-to-b from-blue-900 to-blue-800 transform transition-transform duration-300 ease-in-out z-50 shadow-2xl ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center p-6 border-b border-blue-700">
          <div className="flex items-center">
            <img src={Logo} alt="Logo" className="h-10 w-auto mr-3 rounded-lg" />
            <h2 className="text-white text-lg font-semibold">Warrasure Pro</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-blue-100 hover:text-white focus:outline-none p-2 rounded-lg hover:bg-blue-700/50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        {/* User Info in Mobile Menu */}
        <div className="p-6 border-b border-blue-700">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-700 rounded-full p-3">
              <FaUserCircle className="text-blue-200 text-2xl" />
            </div>
            <div>
              <p className="text-white font-medium">{userName}</p>
              <p className="text-blue-300 text-sm">{phone}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col p-6 overflow-y-auto h-[calc(100%-180px)]">
          {/* Language Selector in Mobile Menu */}
          <div className="mb-6 border-b border-blue-700 pb-6">
            <p className="text-blue-300 mb-3 text-sm font-medium">{t("Select Language")}</p>
            <div className="flex flex-wrap gap-3">
              {Languages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => changeLanguage(lang.name, lang.code)}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    currentLanguage === lang.name
                      ? "bg-blue-600 text-white"
                      : "bg-blue-800 text-blue-200 hover:bg-blue-700"
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
          
          {Navbar_Links.map((link) => (
            <Link
              key={link.id}
              to={link.path}
              className={`flex items-center space-x-4 p-4 rounded-lg mb-3 transition-colors ${
                isActive(link.path)
                  ? "bg-blue-700 text-white"
                  : "text-blue-200 hover:text-white hover:bg-blue-700/50"
              }`}
              onClick={() => setIsOpen(false)}
            >
              <span>{link.icon}</span>
              <span className="text-sm font-medium">{t(`${link.name}`)}</span>
            </Link>
          ))}
          
          <div className="border-t border-blue-700 my-6"></div>
          
          <button
            onClick={() => {
              handleLogout();
              setIsOpen(false);
            }}
            className="flex items-center space-x-4 p-4 text-blue-200 hover:text-white rounded-lg hover:bg-blue-700/50 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span className="text-sm font-medium">{t("Logout")}</span>
          </button>
        </div>
      </div>

      {/* Overlay for mobile menu */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </nav>
  );
};

export default Customer_Header;