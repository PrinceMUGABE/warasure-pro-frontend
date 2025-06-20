/* eslint-disable no-unused-vars */
import React from "react";
import { 
  Scale, 
  MessagesSquare, 
  FileText, 
  Search, 
  BookOpen, 
  AlertCircle, 
  Users, 
  ClipboardList,
  ChevronUp,
  Phone,
  Briefcase,
  Mail,
  MapPin,
  Youtube,
  Linkedin,
  Globe
} from "lucide-react";
import logoImg from "../../assets/pictures/logo1.jpeg"; // Import logo directly
import { useTranslation } from "react-i18next";

const Footer = () => {
  const { t, i18n } = useTranslation();
  
  // Function to change the language
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <footer className="bg-gradient-to-b from-gray-800 to-gray-900 text-white py-12">
      <div className="container mx-auto px-4">
        {/* Language Selector */}
        <div className="flex justify-end mb-4">
          <div className="relative inline-block">
            <div className="flex items-center border border-gray-600 rounded-md p-2 bg-gray-800">
              <Globe className="h-4 w-4 mr-2 text-gray-300" />
              <select 
                value={i18n.language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="bg-transparent text-gray-300 focus:outline-none"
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
                  alt={t('legalBridgeAlt')} 
                  className="h-16"
                />
                <p className="text-gray-300 text-sm mt-1">{t('companySlogan')}</p>
              </div>
              <p className="text-gray-300 text-sm my-2">{t('companyDescription')}</p>
              
              <div className="flex items-center mt-4">
                <div className="mr-2">
                  <Phone className="text-gray-300 h-5 w-5" />
                </div>
                <a href="#contact" className="text-gray-300 hover:text-orange-400 transition-colors">{t('contactUs')}</a>
              </div>
              
              <div className="flex items-center mt-4">
                <div className="mr-2">
                  <Briefcase className="text-gray-300 h-5 w-5" />
                </div>
                <a href="#careers" className="text-gray-300 hover:text-orange-400 transition-colors">{t('careers')}</a>
              </div>
              
              <a href="#dashboard" className="bg-orange-700 hover:bg-orange-600 text-white px-4 py-2 rounded-full mt-4 inline-block font-bold transition-colors">
                {t('dashboard')}
              </a>
              
              {/* Social Media */}
              <div className="flex space-x-4 mt-6">
                <a href="#" className="text-gray-300 hover:text-orange-400 transition-colors" aria-label={t('youtubeLabel')}>
                  <Youtube size={24} />
                </a>
                <a href="#" className="text-gray-300 hover:text-orange-400 transition-colors" aria-label={t('linkedinLabel')}>
                  <Linkedin size={24} />
                </a>
              </div>
            </div>
          </div>
          
          {/* Legal Services Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('ourServices')}</h3>
            <ul className="space-y-2">
              <li>
                <a href="#find-lawyer" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Search className="mr-2 h-4 w-4" />
                  {t('aiLegalMatchmaking')}
                </a>
              </li>
              <li>
                <a href="#consultations" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <MessagesSquare className="mr-2 h-4 w-4" />
                  {t('virtualConsultations')}
                </a>
              </li>
              <li>
                <a href="#documents" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <FileText className="mr-2 h-4 w-4" />
                  {t('documentManagement')}
                </a>
              </li>
              <li>
                <a href="#case-tracking" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  {t('caseTracking')}
                </a>
              </li>
              <li>
                <a href="#resources" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <BookOpen className="mr-2 h-4 w-4" />
                  {t('legalResources')}
                </a>
              </li>
              <li>
                <a href="#advisory" className="text-gray-300 hover:text-orange-400 text-sm flex items-center transition-colors">
                  <Scale className="mr-2 h-4 w-4" />
                  {t('legalAdvisory')}
                </a>
              </li>
            </ul>
          </div>
          
          {/* Practice Areas Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('practiceAreas')}</h3>
            <ul className="space-y-2">
              <li><a href="#family-law" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('familyLaw')}</a></li>
              <li><a href="#corporate-law" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('corporateLaw')}</a></li>
              <li><a href="#real-estate" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('realEstate')}</a></li>
              <li><a href="#immigration" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('immigration')}</a></li>
              <li><a href="#criminal-defense" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('criminalDefense')}</a></li>
              <li><a href="#intellectual-property" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('intellectualProperty')}</a></li>
              <li><a href="#all-areas" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('allPracticeAreas')}</a></li>
            </ul>
          </div>
          
          {/* Updates Column */}
          <div className="mb-6 md:mb-0">
            <h3 className="text-xl font-bold mb-4">{t('latestUpdates')}</h3>
            <ul className="space-y-4">
              <li><a href="#" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('legalTechAdvancementsUpdate')}</a></li>
              <li><a href="#" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('newLawChangesUpdate')}</a></li>
              <li><a href="#" className="text-gray-300 hover:text-orange-400 text-sm transition-colors">{t('clientSuccessStoriesUpdate')}</a></li>
            </ul>
            
            {/* Certification Badge */}
            <div className="mt-6 flex items-center">
              <div className="rounded-full bg-orange-700 p-3 flex items-center justify-center">
                <AlertCircle className="text-white h-6 w-6" />
              </div>
              <span className="ml-2 text-sm text-gray-300">{t('certifiedLegalProfessionals')}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Copyright Section */}
      <div className="container mx-auto px-4 mt-8 pt-4 border-t border-gray-700 flex flex-col md:flex-row justify-between items-center">
        <div>
          <p className="text-sm text-gray-300">{t('copyrightText', { year: new Date().getFullYear() })}</p>
        </div>
        <div className="flex items-center mt-4 md:mt-0">
          <a href="#" className="text-sm mr-4 text-gray-300 hover:text-orange-400 transition-colors">{t('termsOfService')}</a>
          <span className="mx-2 text-gray-600">/</span>
          <a href="#" className="text-sm text-gray-300 hover:text-orange-400 transition-colors">{t('privacyPolicy')}</a>
          <span className="mx-2 text-gray-600">/</span>
          <a href="#" className="text-sm text-gray-300 hover:text-orange-400 transition-colors">{t('dataSecurity')}</a>
        </div>
        <div className="mt-4 md:mt-0">
          <a 
            href="#top" 
            className="bg-orange-700 hover:bg-orange-600 rounded-full p-2 flex items-center justify-center transition-colors" 
            aria-label={t('backToTop')}
          >
            <ChevronUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;