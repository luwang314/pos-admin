import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TermsUpload = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [currentTerms, setCurrentTerms] = useState(null);
  const [fileName, setFileName] = useState("");

  // API base URL
  const API_URL = "http://localhost:8082/api/terms";

  // Fetch current terms on component mount
  useEffect(() => {
    const fetchCurrentTerms = async () => {
      try {
        const response = await axios.get(API_URL);
        if (response.data.success) {
          setCurrentTerms(response.data);
        }
      } catch (error) {
        console.error("Error fetching current terms:", error);
        toast.error("Failed to fetch current terms");
      }
    };
    fetchCurrentTerms();
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type === "application/pdf") {
        if (selectedFile.size > 5 * 1024 * 1024) {
          toast.error("File size exceeds 5MB limit");
          return;
        }
        setFile(selectedFile);
        setFileName(selectedFile.name);
      } else {
        toast.error("Please select a PDF file");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a PDF file first");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file); // Changed from "pdf" to "file" to match your multer config

    try {
      const response = await axios.post(API_URL, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success(response.data.message);
      setCurrentTerms(response.data.terms);
      setFile(null);
      setFileName("");
      document.getElementById("file-upload").value = "";
    } catch (error) {
      console.error("Upload error:", error);
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.details ||
        "Failed to upload terms. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsUploading(false);
    }
  };

  const handleViewTerms = () => {
    if (!currentTerms?.pdfUrl) {
      toast.error("No terms document available");
      return;
    }
    window.open(currentTerms.pdfUrl, "_blank");
  };

  const handleDownloadTerms = async () => {
    if (!currentTerms?.pdfUrl) {
      toast.error("No terms document available");
      return;
    }

    try {
      // Trigger download
      window.open(`${API_URL}/download`, "_blank");
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download terms");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Terms and Conditions Management
      </h1>

      {/* Current Terms Section */}
      <div className="mb-8 p-5 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold text-gray-700">
            Current Terms Document
          </h2>
          {currentTerms && (
            <div className="flex gap-2">
              <button
                onClick={handleViewTerms}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                    clipRule="evenodd"
                  />
                </svg>
                View
              </button>
              <button
                onClick={handleDownloadTerms}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
                Download
              </button>
            </div>
          )}
        </div>

        {currentTerms ? (
          <div className="space-y-2">
            <p className="text-gray-600">
              <span className="font-medium">Last Updated:</span>{" "}
              {new Date(currentTerms.updatedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        ) : (
          <p className="text-gray-500 italic">No terms document uploaded yet</p>
        )}
      </div>

      {/* Upload Section */}
      <div className="p-5 bg-gray-50 rounded-lg border border-gray-200">
        <h2 className="text-lg font-semibold mb-4 text-gray-700">
          {currentTerms ? "Update Terms Document" : "Upload New Terms"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PDF File (max 5MB)
            </label>

            <div className="flex items-center gap-4">
              <label
                htmlFor="file-upload"
                className="cursor-pointer bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Choose File
              </label>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="sr-only"
              />

              {fileName ? (
                <p className="text-sm text-gray-600 truncate max-w-xs">
                  {fileName}
                </p>
              ) : (
                <p className="text-sm text-gray-500">No file selected</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isUploading || !file}
            className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
              isUploading
                ? "bg-gray-400 cursor-not-allowed"
                : !file
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            }`}
          >
            {isUploading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Uploading...
              </>
            ) : currentTerms ? (
              "Update Terms"
            ) : (
              "Upload Terms"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TermsUpload;
