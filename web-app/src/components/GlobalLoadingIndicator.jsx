import { useSelector } from "react-redux";

const GlobalLoadingIndicator = () => {
  const loading = useSelector((state) => state.loading.loading);

  return (
    <>
      {loading && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-70 flex justify-center items-center z-50">
          <div className="flex items-center justify-center">
            {/* Spinner with animation */}
            <div className="w-16 h-16 border-8 border-t-8 border-b-8 border-l-8 border-solid border-gray-300 border-t-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
            <span className="text-white text-xl ml-4">Loading...</span>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalLoadingIndicator;
