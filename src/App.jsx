// eslint-disable-next-line no-unused-vars
import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";




// Imports
import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./components/MainLayout.jsx";
import Login from "./components/auth/Login.jsx";
import Register from "./components/auth/Register.jsx";
import VerifyPassword from "./components/auth/VerifyPassword.jsx";
import ResetPassword from "./components/auth/ResetPassword.jsx";
import ChangePassword from "./components/auth/ChangePassword.jsx";


// Admin imports
import Layout from "./components/admin/Layout.jsx";
import AdminHome from "./components/pages/admin/Home.jsx";
import Users from "./components/pages/admin/Users.jsx";
import CreateUser from "./components/pages/admin/CreateNewUser.jsx";
import EditUsers from "./components/pages/admin/EditUsers.jsx";




import AdminProfile from "./components/pages/admin/AdminProfile.jsx";
import UserProfile from "./components/pages/customer/UserProfile.jsx";
// import Admin_Manage_Inventory from "./components/pages/admin/manage_inventories.jsx";
import Admin_DemandForecast from "./components/pages/admin/manage_demandForecast.jsx";
import Admin_Manage_Drivers from "./components/pages/admin/manage_drivers.jsx";
import Customer_Layout from "./components/customer/Layout.jsx";
import Admin_Manage_Relocations from "./components/pages/admin/manage_relocations.jsx";
import Customer_Manage_Relocations from "./components/pages/customer/my_relocations.jsx";
import Admin_Create_Relocation from "./components/pages/admin/create_relocation.jsx";
import Admin_Manage_Feedbacks from "./components/pages/admin/manage_feedbacks.jsx";
import Driver_Layout from "./components/driver/Layout.jsx";
import Driver_Home from "./components/pages/driver/Home.jsx";
import Driver_VehiclesDisplay from "./components/pages/driver/vehicles.jsx";
// import Driver_Map from "./components/pages/driver/map.jsx";
import Driver_Manage_Feedbacks from "./components/pages/driver/manage_feedbacks.jsx";
import DriverProfile from "./components/pages/driver/UserProfile.jsx";
// import Driver_Manage_Relocations from "./components/pages/driver/my_relocations.jsx";
import Admin_Manage_Man_Powers from "./components/pages/admin/manage_manPowers.jsx";
import Specializations from "./components/pages/admin/manage_vehicles.jsx";
import Admin_Manage_Cases from "./components/pages/admin/AdminManageCases.jsx";
import Lawyer_Manage_clients from "./components/pages/driver/manageClients.jsx";
import Customer_Access_Lawyers from "./components/pages/customer/Home.jsx";
import Client_Register_Page from "./components/pages/customer/registrationPage.jsx";
import LaywerChatPage from "./components/pages/driver/case_chat_page.jsx";
import ClaimManagement from "./components/pages/admin/AdminManageClients.jsx";
import My_Claims from "./components/pages/customer/My_Claims.jsx";
import FeedbackManagement from "./components/pages/customer/manageFeedbacks.jsx";
import AdminChatPage from "./components/pages/admin/chat_page.jsx";
import ClientChatPage from "./components/pages/customer/chat_page.jsx";





const App = () => {
  useEffect(() => {
    AOS.init({
      offset: 100,
      duration: 800,
      easing: "ease-in",
      delay: 100,
    });

    AOS.refresh();
  }, []);

  return (
    <div className="bg-white dark:bg-black dark:text-white text-black overflow-x-hidden">
      <BrowserRouter>
        <Routes>
          {/* Home view */}
          <Route path="/" element={<MainLayout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Register />} />
          <Route path="/verifypassword" element={<VerifyPassword />} />
          <Route path="/password-reset" element={<ResetPassword />} />
          <Route path="/changePassword" element={<ChangePassword />} />
          <Route path="/registration" element={<Client_Register_Page />} />

          {/* End Home view */}

          {/* Admin */}

          <Route path="/admin" element={<Layout />}>
            <Route index element={<AdminHome />} />
            <Route path="/admin/users" element={<Users />} />
            <Route path="/admin/users/edit/:id" element={<EditUsers />} />
            <Route path="/admin/users/create" element={<CreateUser />} />

            <Route path="/admin/devices" element={<Specializations />} />
            <Route path="/admin/hy" element={<Admin_Manage_Relocations />} />
            <Route path="/admin/createRelocation" element={<Admin_Create_Relocation />} />
            <Route path="/admin/claims" element={<ClaimManagement />} />
            <Route path="/admin/cases" element={<Admin_Manage_Cases />} />


            <Route path="/admin/drivers" element={<Admin_Manage_Drivers />} />
            <Route path="/admin/warrants" element={<Admin_Manage_Man_Powers />} />
            <Route path="/admin/feedbacks" element={<Admin_Manage_Feedbacks />} />
            <Route path="/admin/forecasts" element={<Admin_DemandForecast />} />
            <Route path="/admin/profile/:id" element={<AdminProfile />} />

            <Route path="/admin/chat/:chatRoomId" element={<AdminChatPage />} />

          </Route>


          {/* user */}

          <Route path="/customer" element={<Customer_Layout />}>
            <Route index element={<Customer_Access_Lawyers />} />
            <Route path="/customer/cases" element={<My_Claims />} />
            <Route path="/customer/feedbacks" element={<FeedbackManagement />} />

            <Route path="/customer/profile" element={<UserProfile />} />

            <Route path="/customer/relocations" element={<Customer_Manage_Relocations />} />
            <Route path="/customer/chat/:chatRoomId" element={<ClientChatPage />} />
     
          </Route>



          <Route path="/lawyer" element={<Driver_Layout />}>
            <Route index element={<Driver_Home />} />
            <Route path="/lawyer/cases" element={<Driver_VehiclesDisplay />} />
            <Route path="/lawyer/clients" element={<Lawyer_Manage_clients />} />
            <Route path="/lawyer/feedbacks" element={<Driver_Manage_Feedbacks />} />
            <Route path="/lawyer/chat/:chatRoomId" element={<LaywerChatPage />} />

            <Route path="/lawyer/profile" element={<DriverProfile />} />

            {/* <Route path="/driver/relocations" element={<Driver_Manage_Relocations />} /> */}
     
          </Route>




        </Routes>
      </BrowserRouter>
    </div>
  );
};

export default App;
