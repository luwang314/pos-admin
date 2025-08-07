import { Link } from "react-router-dom";
import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { Phone, Mail } from "lucide-react";
import logo from "../../../assets/logo.png";

const HomePageFooter = () => {
  return (
    <footer className="bg-[#0E1621] text-white py-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start px-6 md:px-12">
        {/* Left Section - Logo & Social Icons */}
        <div className="flex flex-col items-start space-y-4">
          <Link to="/businessOwner/homePage">
            <img
              src={logo}
              alt="Pocket POS Logo"
              className="h-14 cursor-pointer"
            />
          </Link>
          <div className="flex space-x-6 text-xl text-gray-300">
            <FaFacebook className="hover:text-white cursor-pointer transition-colors" />
            <FaInstagram className="hover:text-white cursor-pointer transition-colors" />
            <FaWhatsapp className="hover:text-white cursor-pointer transition-colors" />
            <FaXTwitter className="hover:text-white cursor-pointer transition-colors" />
          </div>
        </div>

        {/* Middle Section - Contact Info */}
        <div className="flex flex-col items-start space-y-3 text-sm text-gray-300">
          <p className="flex items-center space-x-2">
            <Phone size={16} /> <span>+975 17777778</span>
          </p>
          <p className="flex items-center space-x-2">
            <Mail size={16} /> <span>pocketpos@gmail.com</span>
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Copyright ©2025: PocketPOS
          </p>
        </div>

        {/* Right Section - Navigation Links */}
        <div className="flex flex-col items-start space-y-3 text-sm text-gray-300">
          <Link
            to="/businessOwner/homePage"
            className="hover:text-white underline transition-colors"
          >
            Home
          </Link>
          <Link
            to="/businessOwner/dashboard"
            className="hover:text-white underline transition-colors"
          >
            Dashboard
          </Link>
          <Link
            to="/businessOwner/myBusiness"
            className="hover:text-white underline transition-colors"
          >
            My Stores
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default HomePageFooter;
