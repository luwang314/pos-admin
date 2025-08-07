import { useState, useEffect } from "react";
import axios from "axios";
import { useSelector } from "react-redux";

const StoreFeedback = () => {
  const [formData, setFormData] = useState({
    name: "",
    business: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [wordCount, setWordCount] = useState(0);

  // Get auth token from Redux store
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    // Calculate word count whenever message changes
    const count = formData.message.trim().split(/\s+/).filter(Boolean).length;
    setWordCount(count);
  }, [formData.message]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSubmitSuccess(false);

    try {
      // Client-side validation
      if (!formData.name || !formData.business || !formData.message) {
        throw new Error("Please fill all fields");
      }

      // Word count validation
      if (wordCount > 60) {
        throw new Error("Message exceeds 60 words limit");
      }

      // Prepare headers with auth token if available
      const headers = {
        "Content-Type": "application/json",
      };

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      // API call to create feedback
      const response = await axios.post(
        "http://localhost:8082/api/feedback",
        formData,
        { headers }
      );

      if (response.data.success) {
        setSubmitSuccess(true);
        setFormData({
          name: "",
          business: "",
          message: "",
        });
      } else {
        throw new Error(response.data.message || "Failed to submit feedback");
      }
    } catch (error) {
      console.error("Error submitting feedback:", error);
      setError(error.response?.data?.message || error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center">
      <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4 text-center">Feedback</h2>

        {submitSuccess && (
          <div className="mb-4 p-2 bg-green-100 text-green-700 rounded-md">
            Feedback submitted successfully!
          </div>
        )}

        {error && (
          <div className="mb-4 p-2 bg-red-100 text-red-700 rounded-md">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="business"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Business
            </label>
            <input
              type="text"
              id="business"
              name="business"
              value={formData.business}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="message"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Message (60 words)
            </label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={4}
              maxLength={300}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p
              className={`text-xs mt-1 ${
                wordCount > 60 ? "text-red-500" : "text-gray-500"
              }`}
            >
              {wordCount}/60 words
            </p>
          </div>

          <div className="border-t border-gray-200 my-4"></div>

          <button
            type="submit"
            disabled={isSubmitting || wordCount > 60}
            className={`block mx-auto bg-green-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition duration-200 ${
              isSubmitting || wordCount > 60
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StoreFeedback;
