import { FaCheck } from "react-icons/fa";
import heroImage from "../assets/hero.jpg"; // Hero image
import logo1 from "../assets/client.png";
import logo2 from "../assets/client.png";
import logo3 from "../assets/client.png";
import logo4 from "../assets/client.png";
import logo5 from "../assets/client.png";
import HomePageHeader from "../users/BusinessOwner/components/HomePageHeader";
import HomePageFooter from "../users/BusinessOwner/components/HomePageFooter";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const clients = [logo1, logo2, logo3, logo4, logo5];

const subscriptionPlans = [
  {
    title: "Trial",
    price: "Free",
    features: [
      "All the premium features are avaliable for trial period",
      "Validity: 7 days",
    ],
  },
  {
    title: "Basic Plan",
    price: "Nu. 500",
    features: [
      "Maximum limit of salesperson is 1",
      "Toggling features for salesperson are not available",
      "Validity: 30 days",
    ],
  },
  {
    title: "Premium Plan",
    price: "Nu. 1000",
    features: ["All features are available", "Validity: 60 days"],
  },
];

const LandingPage = () => {
  const navigate = useNavigate(); // Initialize navigation

  return (
    <div className="flex flex-col min-h-screen mt-15">
      <HomePageHeader />
      <div className="flex-1 p-6">
        <div className="text-[#0E1621] max-w-6xl mx-auto px-6 md:px-12">
          {/* CSS for hiding scrollbar */}
          <style>
            {`
          .clients-carousel {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none; /* Firefox */
          }
          .clients-carousel::-webkit-scrollbar {
            display: none; /* Chrome, Safari, and Edge */
          }
        `}
          </style>

          {/* Hero Section */}
          <section className="py-16 flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold">SUBSCRIBE TODAY!</h1>
              <p className="text-gray-600 mt-2">
                Streamline Your Sales with Our Smart POS System.
              </p>
              <button
                className="bg-green-500 text-white px-6 py-2 mt-4 rounded-lg cursor-pointer"
                onClick={() => navigate("/register")} // Redirect to signup page
              >
                Register
              </button>
            </div>
            <img
              src={heroImage}
              alt="POS System Dashboard"
              className="h-80 md:h-96 w-auto mt-6 md:mt-0"
            />
          </section>

          {/* Mission & Vision Section */}
          <section className="py-10 grid grid-cols-1 md:grid-cols-2 gap-8 text-center md:text-left">
            <div>
              <h2 className="text-xl font-bold">Mission</h2>
              <p className="text-gray-600 mt-2">
                Our mission is to Lorem ipsum dolor sit amet, consectetur
                adipiscing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua.
              </p>
            </div>
            <div>
              <h2 className="text-xl font-bold">Vision</h2>
              <p className="text-gray-600 mt-2">
                Our vision is to Lorem ipsum dolor sit amet, consectetur
                adipiscing elit, sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua.
              </p>
            </div>
          </section>

          {/* Clients Carousel */}
          <section className="py-10">
            <h2 className="text-2xl font-bold text-center mb-6">
              Meet our Clients
            </h2>
            <div className="overflow-x-auto clients-carousel flex space-x-12 p-6 justify-center">
              {clients.map((client, index) => (
                <div key={index} className="flex-shrink-0">
                  <img
                    src={client}
                    alt={`Client ${index + 1}`}
                    className="h-48 w-48 object-cover mx-auto rounded-lg shadow-lg"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Subscription Plans */}
          <section className="py-10">
            <h2 className="text-xl font-bold text-center mb-6">
              Subscription Plans
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {subscriptionPlans.map((plan, index) => (
                <div
                  key={index}
                  className="border p-6 rounded-lg shadow-md flex flex-col items-center"
                >
                  <h3 className="text-lg font-semibold">{plan.title}</h3>
                  <p className="text-2xl font-bold text-gray-800">
                    {plan.price}
                  </p>
                  <ul className="mt-4 text-sm text-gray-600 space-y-2 self-start">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center space-x-2">
                        <FaCheck
                          size={16}
                          className="text-green-500 flex-shrink-0"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {/* <button className="bg-green-500 text-white px-4 py-2 mt-4 rounded-lg">
                    Get Started
                  </button> */}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
      <HomePageFooter />
    </div>
  );
};

export default LandingPage;
