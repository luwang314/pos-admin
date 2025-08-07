import { useState, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { setLoading } from "../../../store/loadingSlice";
import { toast } from "react-toastify";
import api from "../../../utils/api";
import {
  FaArrowLeft,
  FaUserAlt,
  FaEnvelope,
  FaPhoneAlt,
  FaLock,
  FaIdCard,
} from "react-icons/fa";
import { IoEyeOutline, IoEyeOffOutline, IoArrowBack } from "react-icons/io5";
import { MdImage } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Registration = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [cidNumber, setCidNumber] = useState("");
  const [cidFront, setCidFront] = useState(null);
  const [cidBack, setCidBack] = useState(null);
  const [cidFrontPreview, setCidFrontPreview] = useState(null);
  const [cidBackPreview, setCidBackPreview] = useState(null);
  const [cidFrontName, setCidFrontName] = useState("Choose File");
  const [cidBackName, setCidBackName] = useState("Choose File");
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    specialChar: false,
  });

  const [showPasswordOverlay, setShowPasswordOverlay] = useState(false);
  const passwordRef = useRef(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [currentTerms, setCurrentTerms] = useState(null);

  const nextStep = () => {
    if (step === 1) {
      if (
        !fullName ||
        !email ||
        !phoneNumber ||
        !password ||
        !confirmPassword
      ) {
        toast.error("Please fill all the fields in step 1");
        return;
      }
      if (password !== confirmPassword) {
        toast.error("Passwords do not match!");
        return;
      }
      if (!Object.values(passwordCriteria).every((criterion) => criterion)) {
        toast.error(
          "Please fulfill all password conditions before proceeding."
        );
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleImageChange = (event, setImage, setPreview, setFileName) => {
    const file = event.target.files[0];
    if (file) {
      setImage(file);
      setFileName(file.name);

      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    const fetchCurrentTerms = async () => {
      try {
        const response = await axios.get(`http://localhost:8082/api/terms/`);
        if (response.data.success) {
          setCurrentTerms(response.data);
        }
      } catch (error) {
        // console.error("Error fetching current terms:", error);
        console.log("Failed to fetch terms and conditions", error);
      }
    };
    fetchCurrentTerms();
  }, []);

  const handleViewTerms = () => {
    if (!currentTerms?.pdfUrl) {
      toast.error("No terms document available");
      return;
    }
    window.open(currentTerms.pdfUrl, "_blank");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Revalidate all fields before submission
    if (
      !fullName ||
      !email ||
      !phoneNumber ||
      !password ||
      !confirmPassword ||
      !cidNumber ||
      !cidFront ||
      !cidBack
    ) {
      toast.error("Please fill all required fields!");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (!Object.values(passwordCriteria).every((criterion) => criterion)) {
      toast.error("Please fulfill all password conditions before proceeding.");
      return;
    }

    if (!acceptTerms) {
      toast.error("You must agree to the Terms and Conditions to register.");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("email", email);
    formData.append("contactNumber", phoneNumber);
    formData.append("password", password);
    formData.append("cidNumber", cidNumber);
    formData.append("cidFront", cidFront);
    formData.append("cidBack", cidBack);

    try {
      dispatch(setLoading(true));
      const response = await api.post(
        "/api/users/businessOwner/register",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      toast.success(response.data.message);
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.error || "An error occurred while registering."
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const validatePassword = (password) => {
    const updatedCriteria = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    setPasswordCriteria(updatedCriteria);
  };

  useEffect(() => {
    if (Object.values(passwordCriteria).every((criterion) => criterion)) {
      setShowPasswordOverlay(false);
    }
  }, [passwordCriteria]);

  const passwordStrengthOverlay = (
    <div className="relative top-2 left-0 w-full bg-black p-4 rounded-md text-white shadow-lg">
      <ul className="space-y-2">
        {[
          { label: "At least 8 characters", key: "length" },
          { label: "At least one uppercase letter", key: "uppercase" },
          { label: "At least one lowercase letter", key: "lowercase" },
          { label: "At least one number", key: "number" },
          { label: "At least one special character", key: "specialChar" },
        ].map(({ label, key }) => (
          <li key={key} className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={passwordCriteria[key]}
              disabled
              className="peer hidden"
            />
            <div className="w-4 h-4 border-2 border-gray-400 rounded-md flex items-center justify-center peer-checked:border-green-500 peer-checked:bg-green-500">
              {passwordCriteria[key] && (
                <svg
                  className="w-3 h-3 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
              )}
            </div>
            <span
              className={`ml-2 ${passwordCriteria[key] ? "text-green-500" : "text-gray-400"
                }`}
            >
              {label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  const handleClickOutside = (e) => {
    if (passwordRef.current && !passwordRef.current.contains(e.target)) {
      setShowPasswordOverlay(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#101A25]">
      <IoArrowBack
        className="absolute top-20 left-20 text-white text-2xl cursor-pointer hover:text-gray-400"
        onClick={() => navigate("/")}
      />
      <div className="w-[400px] p-6 bg-gray-900 rounded-xl shadow-lg text-white relative">
        {step > 1 && (
          <button
            onClick={prevStep}
            className="absolute top-4 left-4 text-gray-400 hover:text-white cursor-pointer"
          >
            <FaArrowLeft size={20} />
          </button>
        )}

        <h2 className="text-2xl font-semibold text-center mb-4">Sign Up</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <>
              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  Full Name
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaUserAlt className="text-gray-400 mr-2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  Email
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaEnvelope className="text-gray-400 mr-2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                  />
                </div>
              </div>
              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  Phone Number
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaPhoneAlt className="text-gray-400 mr-2" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="relative" ref={passwordRef}>
                <label className="block text-sm text-gray-400 mb-1">
                  Password
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaLock className="text-gray-400 mr-2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      validatePassword(e.target.value);
                    }}
                    onFocus={() => setShowPasswordOverlay(true)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 cursor-pointer"
                  >
                    {showPassword ? <IoEyeOutline /> : <IoEyeOffOutline />}
                  </button>
                </div>

                {showPasswordOverlay && passwordStrengthOverlay}
              </div>

              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  Confirm Password
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaLock className="text-gray-400 mr-2" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                    disabled={
                      !Object.values(passwordCriteria).every(
                        (criterion) => criterion
                      )
                    }
                    onFocus={(e) => {
                      if (
                        !Object.values(passwordCriteria).every(
                          (criterion) => criterion
                        )
                      ) {
                        toast.error(
                          "Please fulfill all password conditions before proceeding."
                        );
                        e.target.blur();
                      }
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-gray-400 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <IoEyeOutline />
                    ) : (
                      <IoEyeOffOutline />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold py-2 rounded-md cursor-pointer"
              >
                Next
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  CID Number
                </label>
                <div className="flex items-center bg-gray-800 p-2 rounded-md">
                  <FaIdCard className="text-gray-400 mr-2" />
                  <input
                    type="text"
                    value={cidNumber}
                    onChange={(e) => setCidNumber(e.target.value)}
                    className="w-full bg-transparent text-white focus:ring-2 focus:ring-green-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  CID Front Image
                </label>
                <label className="flex items-center bg-gray-800 p-2 rounded-md cursor-pointer">
                  <MdImage className="text-gray-400 mr-2" />
                  <span className="text-gray-400">{cidFrontName}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleImageChange(
                        e,
                        setCidFront,
                        setCidFrontPreview,
                        setCidFrontName
                      )
                    }
                    className="hidden"
                    name="cidFront"
                  />
                </label>
                {cidFrontPreview && (
                  <img
                    src={cidFrontPreview}
                    alt="CID Front Preview"
                    className="mt-2 w-full h-24 object-cover rounded-md"
                  />
                )}
              </div>

              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">
                  CID Back Image
                </label>
                <label className="flex items-center bg-gray-800 p-2 rounded-md cursor-pointer">
                  <MdImage className="text-gray-400 mr-2" />
                  <span className="text-gray-400">{cidBackName}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleImageChange(
                        e,
                        setCidBack,
                        setCidBackPreview,
                        setCidBackName
                      )
                    }
                    className="hidden"
                    name="cidBack"
                  />
                </label>
                {cidBackPreview && (
                  <img
                    src={cidBackPreview}
                    alt="CID Back Preview"
                    className="mt-2 w-full h-24 object-cover rounded-md"
                  />
                )}
              </div>

              <div className="flex items-center mt-4">
                <input
                  type="checkbox"
                  id="acceptTerms"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mr-2 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="acceptTerms" className="text-gray-400">
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={handleViewTerms}
                    className="text-green-500 hover:underline focus:outline-none"
                  >
                    Terms and Conditions
                  </button>
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold py-2 rounded-md cursor-pointer"
              >
                Submit
              </button>
            </>
          )}
        </form>
        <p className="text-center text-gray-400 mt-4">Step {step}/2</p>
        <p className="text-center text-gray-400 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-green-500 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Registration;
