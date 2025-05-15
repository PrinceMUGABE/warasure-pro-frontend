/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import React, { useEffect, useRef } from "react";
import { FaGlobe } from "react-icons/fa";
import { Languages } from "./Navbar";
import { useTranslation } from "react-i18next";

const ResponsiveMenu = ({ showMenu, setShowMenu, currentLanguage, changeLanguage, menuLinks }) => {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  
  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showMenu && menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showMenu, setShowMenu]);

  // Add body overflow control to prevent scrolling when menu is open
  useEffect(() => {
    if (showMenu) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [showMenu]);

  if (!showMenu) return null;

  return (
    <div className="fixed top-14 left-0 h-screen w-full bg-black bg-opacity-50 md:hidden z-30">
      <div 
        ref={menuRef}
        className="bg-white shadow-lg h-full w-3/4 max-w-xs overflow-y-auto transform transition-transform duration-300 ease-in-out"
      >
        <div className="p-5">
          {/* Navigation Links */}
          <ul className="flex flex-col gap-4">
            {menuLinks.map(({ id, name, link }) => (
              <li key={id}>
                <a 
                  href={link} 
                  className="text-lg text-gray-600 font-medium hover:text-orange-600 block py-2 border-b border-gray-100"
                  onClick={() => setShowMenu(false)}
                >
                  {t(`navbar.${name}`)}
                </a>
              </li>
            ))}
          </ul>

          {/* Language Selector in Mobile Menu */}
          <div className="mt-6 border-t pt-4">
            <p className="flex items-center gap-2 text-gray-700 mb-2">
              <FaGlobe /> {t("language") || "Language"}:
            </p>
            <div className="flex flex-col gap-2">
              {Languages.map(lang => (
                <button 
                  key={lang.id}
                  className={`text-left py-2 px-3 rounded ${
                    currentLanguage === lang.name 
                      ? "bg-orange-100 text-orange-700" 
                      : "hover:bg-gray-100"
                  }`}
                  onClick={() => changeLanguage(lang.name, lang.code)}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResponsiveMenu;