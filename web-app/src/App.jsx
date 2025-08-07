import React from "react";
import { useSelector } from "react-redux";
import AppRoutes from "./routes";
import Colors from "./constants/Colors";
import GlobalLoadingIndicator from "./components/GlobalLoadingIndicator";
import { ToastContainer } from "react-toastify"; // Import ToastContainer and toast
import "react-toastify/dist/ReactToastify.css"; // Import the styles

const App = () => {
  const loading = useSelector((state) => state.loading.loading); // Adjusted to use the correct slice

  return (
    <div style={{ backgroundColor: Colors.primary800 }}>
      {/* Show loading indicator only when loading is true */}
      {loading && <GlobalLoadingIndicator />}
      <AppRoutes />
      {/* Toast container for displaying toasts */}
      <ToastContainer
        position="top-right" // Position of toast
        autoClose={2000} // Duration of toast (5 seconds)
        // hideProgressBar // Hide progress bar
        newestOnTop // Newest toast on top
        closeButton // Show close button
        rtl={false} // Right to left (for some languages)
        pauseOnFocusLoss={false} // Don't pause on focus loss
        draggable // Allow dragging
        pauseOnHover // Pause on hover
      />
    </div>
  );
};

export default App;
