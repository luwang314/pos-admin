import {
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import { Phone, Mail } from "lucide-react";
import logo from "../../../assets/logo.png";

const LandingPageFooter = () => {
  return (
    <footer className="bg-[#0E1621] text-white py-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-6 md:px-12 items-center">
        {/* Left Section - Logo & Social Icons */}
        <div className="flex flex-col items-center md:items-start space-y-4">
          <img src={logo} alt="Pocket POS Logo" className="h-20" />{" "}
          {/* Increased logo size */}
          <div className="flex space-x-6 text-xl text-gray-300">
            <FaFacebook className="hover:text-white cursor-pointer" />
            <FaInstagram className="hover:text-white cursor-pointer" />
            <FaWhatsapp className="hover:text-white cursor-pointer" />
            <FaXTwitter className="hover:text-white cursor-pointer" />
          </div>
        </div>

        {/* Middle Section - Contact Info (Centered) */}
        <div className="flex flex-col items-center space-y-2 text-sm text-gray-300">
          <p className="flex items-center space-x-2">
            <Phone size={16} /> <span>+975 17777778</span>
          </p>
          <p className="flex items-center space-x-2">
            <Mail size={16} /> <span>pocketpos@gmail.com</span>
          </p>
          <p className="text-xs text-gray-500 mt-4">
            Copyright ©2025: PocketPOS
          </p>
        </div>

        {/* Right Section - Navigation Links (Aligned properly) */}
        <div className="flex flex-col space-y-2 text-sm items-center md:items-end text-gray-300">
          <a href="#" className="underline">
            Home
          </a>
          <a href="#" className="underline">
            Mission and Vision
          </a>
          <a href="#" className="underline">
            Clients
          </a>
          <a href="#" className="underline">
            Subscription Plans
          </a>
        </div>
      </div>
    </footer>
  );
};

export default LandingPageFooter;
