/* eslint-disable no-unused-vars */
import React from "react";
import { 
  ShieldCheck,
  Settings,
  FileSearch,
  ClipboardCheck,
  Headphones,
  Database,
  AlertCircle,
  ChevronUp,
  Phone,
  Briefcase,
  Mail,
  MapPin,
  Youtube,
  Linkedin,
  Globe,
  HardDrive,
  Smartphone,
  Tablet,
  Laptop,
  Server
} from "lucide-react";
import logoImg from "../../assets/pictures/logo.jpg";
import { useTranslation } from "react-i18next";

const WarrantyFooter = () => {
  const { t, i18n } = useTranslation();
  
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <footer className="bg-gradient-to-b from-blue-900 to-blue-800 text-white py-12">
      <div className="container mx-auto px-4">
        {/* Language Selector */}
        <div className="flex justify-end mb-4">
          <div className="relative inline-block">
            <div className="flex items-center border border-blue-700 rounded-md p-2 bg-blue-800">
              <Globe className="h-4 w-4 mr-2 text-blue-300" />
              <select 
                value={i18n.language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="bg-transparent text-blue-100 focus:outline-none"
              >
                <option value="en">{t('english')}</option>
                <option value="fr">{t('french')}</option>
                <option value="rw">{t('kinyarwanda')}</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Logo and Info */}
          <div className="mb-6 md:mb-0">
            <div className="flex flex-col items-start">
              <div className="mb-2">
                <img 
                  src={logoImg} 
                  alt={t('junctionSolutionsAlt')} 
                  className="h-16"
                />
                <p className="text-blue-200 text-sm mt-1">{t('warrantySlogan')}</p>
              </div>
              <p className="text-blue-200 text-sm my-2">{t('warrantyCompanyDescription')}</p>
              
              <div className="flex items-center mt-4">
                <div className="mr-2">
                  <Phone className="text-blue-200 h-5 w-5" />
                </div>
                <a href="#contact" className="text-blue-200 hover:text-orange-400 transition-colors">{t('supportHotline')}</a>
              </div>
              
              <div className="flex items-center mt-4">
                <div className="mr-2">
                  <Mail className="text-blue-200 h-5 w-5" />
                </div>
                <a href="mailto:support@warrasurepro.com" className="text-blue-200 hover:text-orange-400 transition-colors">support@warrasurepro.com</a>
              </div>
              
              <a href="#dashboard" className="bg-orange-600 hover:bg-orange-500 text-white px-4 py-2 rounded-full mt-4 inline-block font-bold transition-colors">
                {t('clientPortal')}
              </a>
              
              {/* Social Media */}
              <div className="flex space-x-4 mt-6">
                <a href="#" className="text-blue-200 hover:text-orange-400 transition-colors" aria-label={t('youtubeLabel')}>
                  <Youtube size={24} />
                </a>
                <a href="#" className="text-blue-200 hover:text-orange-400 transition-colors" aria-label={t('linkedinLabel')}>
                  <Linkedin size={24} />
                </a>
              </div>
            </div>
          </div>
          
          {/* Warranty Services Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('ourServices')}</h3>
            <ul className="space-y-2">
              <li>
                <a href="#validate" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  {t('warrantyValidation')}
                </a>
              </li>
              <li>
                <a href="#submit-claim" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <FileSearch className="mr-2 h-4 w-4" />
                  {t('claimSubmission')}
                </a>
              </li>
              <li>
                <a href="#tracking" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <ClipboardCheck className="mr-2 h-4 w-4" />
                  {t('statusTracking')}
                </a>
              </li>
              <li>
                <a href="#support" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Headphones className="mr-2 h-4 w-4" />
                  {t('technicalSupport')}
                </a>
              </li>
              <li>
                <a href="#devices" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Database className="mr-2 h-4 w-4" />
                  {t('deviceDatabase')}
                </a>
              </li>
              <li>
                <a href="#repairs" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Settings className="mr-2 h-4 w-4" />
                  {t('repairServices')}
                </a>
              </li>
            </ul>
          </div>
          
          {/* Device Types Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('supportedDevices')}</h3>
            <ul className="space-y-2">
              <li>
                <a href="#smartphones" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Smartphone className="mr-2 h-4 w-4" />
                  {t('smartphones')}
                </a>
              </li>
              <li>
                <a href="#tablets" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Tablet className="mr-2 h-4 w-4" />
                  {t('tablets')}
                </a>
              </li>
              <li>
                <a href="#laptops" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Laptop className="mr-2 h-4 w-4" />
                  {t('laptops')}
                </a>
              </li>
              <li>
                <a href="#servers" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Server className="mr-2 h-4 w-4" />
                  {t('servers')}
                </a>
              </li>
              <li>
                <a href="#storage" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <HardDrive className="mr-2 h-4 w-4" />
                  {t('storageDevices')}
                </a>
              </li>
              <li>
                <a href="#all-devices" className="text-blue-200 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Database className="mr-2 h-4 w-4" />
                  {t('allSupportedDevices')}
                </a>
              </li>
            </ul>
          </div>
          
          {/* Updates Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('warrantyUpdates')}</h3>
            <ul className="space-y-4">
              <li><a href="#" className="text-blue-200 hover:text-orange-400 text-sm transition-colors">{t('newCoveragePoliciesUpdate')}</a></li>
              <li><a href="#" className="text-blue-200 hover:text-orange-400 text-sm transition-colors">{t('claimProcessImprovements')}</a></li>
              <li><a href="#" className="text-blue-200 hover:text-orange-400 text-sm transition-colors">{t('successfulClaimsUpdate')}</a></li>
            </ul>
            
            {/* Certification Badge */}
            <div className="mt-6 flex items-center">
              <div className="rounded-full bg-orange-600 p-3 flex items-center justify-center">
                <ShieldCheck className="text-white h-6 w-6" />
              </div>
              <span className="ml-2 text-sm text-blue-200">{t('certifiedWarrantyProvider')}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Copyright Section */}
      <div className="container mx-auto px-4 mt-8 pt-4 border-t border-blue-700 flex flex-col md:flex-row justify-between items-center">
        <div>
          <p className="text-sm text-blue-200">{t('copyrightText', { year: new Date().getFullYear() })}</p>
        </div>
        <div className="flex items-center mt-4 md:mt-0">
          <a href="#" className="text-sm mr-4 text-blue-200 hover:text-orange-400 transition-colors">{t('termsOfService')}</a>
          <span className="mx-2 text-blue-600">/</span>
          <a href="#" className="text-sm text-blue-200 hover:text-orange-400 transition-colors">{t('privacyPolicy')}</a>
          <span className="mx-2 text-blue-600">/</span>
          <a href="#" className="text-sm text-blue-200 hover:text-orange-400 transition-colors">{t('warrantyTerms')}</a>
        </div>
        <div className="mt-4 md:mt-0">
          <a 
            href="#top" 
            className="bg-orange-600 hover:bg-orange-500 rounded-full p-2 flex items-center justify-center transition-colors" 
            aria-label={t('backToTop')}
          >
            <ChevronUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default WarrantyFooter;