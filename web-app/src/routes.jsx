// AppRoutes.js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SalesPersonLayout from "./users/SalesPerson/Layout";
import ManageProducts from "./users/SalesPerson/pages/ManageProducts";
import ManageStocks from "./users/SalesPerson/pages/ManageStocks";
import Notify from "./users/SalesPerson/pages/Notify";
import Profile from "./users/SalesPerson/pages/Profile";
import Cart from "./users/SalesPerson/pages/Cart";
import SalesPersonDashboard from "./users/SalesPerson/pages/Dashboard";
import ProductDetails from "./users/SalesPerson/pages/ProductDetails";
import ManualCheckout from "./users/SalesPerson/pages/ManualCheckout";
import Dashboard from "./users/BusinessOwner/pages/Dashboard";
import SuperAdminLayout from "./users/SuperAdmin/Layout";
import DashboardAdmin from "./users/SuperAdmin/pages/Dashboard";
import Notifyadmin from "./users/SuperAdmin/pages/Notify";
import Profiladmin from "./users/SuperAdmin/pages/Profile";
import Subscription from "./users/SuperAdmin/pages/Subscription";
import RegisteredBusiness from "./users/SuperAdmin/pages/RegisteredBusiness";
import BusinessDetails from "./users/SuperAdmin/pages/BusinessDetails";
import SystemPerformance from "./users/SuperAdmin/pages/SystemPerformance";
// import Policies from "./users/SuperAdmin/pages/Policies";
// import FeedBack from "./users/SuperAdmin/pages/FeedBack";
import BusinessOwner from "./users/BusinessOwner/Layout";
import Expenditure from "./users/BusinessOwner/pages/Expenditure";
import ManageBusiness from "./users/BusinessOwner/pages/ManageBusiness";
import Business from "./users/BusinessOwner/pages/Business";
import StoreDetails from "./users/BusinessOwner/components/StoreDetails";
import LandingPage from "./pages/LandingPage";
import HomePage from "./users/BusinessOwner/pages/HomePage";
import Login from "./components/Login";
import Registration from "./users/BusinessOwner/pages/Register";
import ForgetPassword from "./components/ForgetPassword";
import MyBusiness from "./users/BusinessOwner/pages/MyBusiness";
import StoreLayout from "./users/BusinessOwner/components/StoreLayout";
import StoreDashboard from "./users/BusinessOwner/pages/store/StoreDashboard";
import StoreExpenditure from "./users/BusinessOwner/pages/store/StoreExpenditure";
import StoreManageSalesperson from "./users/BusinessOwner/pages/store/StoreManageSalesperson";
import StoreFeedback from "./users/BusinessOwner/pages/store/StoreFeedback";
import StoreAnalytics from "./users/BusinessOwner/pages/store/StoreAnalytics";
import StoreNotifications from "./users/BusinessOwner/pages/store/StoreNotifications";
import SalesPersonDetail from "./users/BusinessOwner/pages/store/SalesPersonDetail";
import CustomerHistory from "./users/SalesPerson/pages/CustomerHistory";

// mock data
import BusinessOwnerDetails from "./users/BusinessOwner/pages/BusinessDetails";
import AddSalesperson from "./users/BusinessOwner/pages/AddSalesperson";
import FeedBack from "./users/SuperAdmin/pages/FeedBackSA";
import PrivacyPolicy from "./users/SuperAdmin/pages/PrivacyPolicy.jsx";
import TermsUpload from "./users/SuperAdmin/pages/TermsUpload.jsx";
// import ParticularExpenditure from "./users/BusinessOwner/pages/ParticularExpenditure";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        <Route path="/salesPerson" element={<SalesPersonLayout />}>
          <Route index element={<SalesPersonDashboard />} />
          <Route path="dashboard" element={<SalesPersonDashboard />} />
          <Route path="manualCheckout" element={<ManualCheckout />} />
          <Route path="manageProducts" element={<ManageProducts />} />
          <Route path="manageStocks" element={<ManageStocks />} />
          <Route path="customerHistory" element={<CustomerHistory />} />
          <Route path="notification" element={<Notify />} />
          <Route path="profile" element={<Profile />} />
          <Route path="cart" element={<Cart />} />
          <Route path="products/:productID" element={<ProductDetails />} />
        </Route>
        <Route path="/superAdmin" element={<SuperAdminLayout />}>
          <Route index element={<DashboardAdmin />} />
          <Route path="dashboard" element={<DashboardAdmin />} />
          <Route path="subscription" element={<Subscription />} />
          <Route path="registeredBusiness" element={<RegisteredBusiness />} />
          <Route path="registeredBusiness/:id" element={<BusinessDetails />} />
          <Route path="systemPerformance" element={<SystemPerformance />} />
          <Route path="policies" element={<PrivacyPolicy />} />
          <Route path="feedback" element={<FeedBack />} />
          <Route path="notification" element={<Notifyadmin />} />
          <Route path="profile" element={<Profiladmin />} />
          <Route path="agreement" element={<TermsUpload />} />
        </Route>
        <Route path="/businessOwner" element={<BusinessOwner />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="homePage" element={<HomePage />} />
          <Route path="business/:storeID" element={<StoreDetails />} />
          <Route path="expenditure" element={<Expenditure />} />
          <Route path="manageBusiness" element={<ManageBusiness />} />
          <Route path="business" element={<Business />} />
          <Route path="myBusiness" element={<MyBusiness />} />
          <Route path="store/:storeId" element={<StoreLayout />}>
            <Route index element={<StoreDashboard />} />
            <Route path="dashboard" element={<StoreDashboard />} />
            <Route path="analytics" element={<StoreAnalytics />} />
            <Route path="expenditure" element={<StoreExpenditure />} />
            <Route
              path="manageSalesperson"
              element={<StoreManageSalesperson />}
            />
            <Route path="feedback" element={<StoreFeedback />} />
            <Route path="notifications" element={<StoreNotifications />} />
            <Route path="salesperson/:id" element={<SalesPersonDetail />} />
          </Route>
          {/* <Route path="particularExpenditure" element={<ParticularExpenditure />} /> */}

          {/* mock datas */}
          <Route path="business/:id" element={<BusinessOwnerDetails />} />
          <Route path="addSalesperson" element={<AddSalesperson />} />
        </Route>

        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/forgotPassword" element={<ForgetPassword />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;
