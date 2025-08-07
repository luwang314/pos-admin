import logo from "../../../assets/logo.png";

const LandingPageHeader = () => {
  return (
    <nav className="bg-[#0E1621] py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 md:px-12">
        {/* Logo with proper padding */}
        <img src={logo} alt="Pocket POS Logo" className="h-16" />

        {/* Navigation Links */}
        <div className="flex space-x-6 text-white text-sm">
          <a href="#" className="underline">
            Login
          </a>
          <a href="#" className="underline">
            Signup
          </a>
        </div>
      </div>
    </nav>
  );
};

export default LandingPageHeader;
