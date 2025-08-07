import axios from "axios";

const baseURL = "http://localhost:8082";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

// List of routes that don't need authentication
const noAuthRoutes = [
  "/api/users/businessOwner/register",
  "/api/users/auth/login",
];

api.interceptors.request.use(
  (config) => {
    const requiresAuth = !noAuthRoutes.some((route) =>
      config.url?.startsWith(route)
    );

    if (requiresAuth) {
      const token = localStorage.getItem("authToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Salesperson API functions
export const salesPersonApi = {
  registerSalesPerson: async (formData) => {
    try {
      // Create a new FormData instance
      const data = new FormData();

      // Append all fields
      for (const [key, value] of formData.entries()) {
        data.append(key, value);
      }

      const response = await api.post("/api/users/salesPerson/register", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getSalesPersonsByStore: async (
    storeID,
    page = 1,
    limit = 10,
    search = ""
  ) => {
    try {
      const response = await api.get(
        `/api/users/salesPerson/store/${storeID}`,
        {
          params: { page, limit, search },
        }
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  getSalesPersonById: async (id) => {
    try {
      const response = await api.get(`/api/users/salesPerson/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateProfile: async (formData) => {
    try {
      // Create a new FormData instance
      const data = new FormData();

      // Append all fields from the incoming FormData
      for (const [key, value] of formData.entries()) {
        data.append(key, value);
      }

      const response = await api.patch("/api/users/salesPerson/profile", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      console.error("Update profile error:", error);
      throw error;
    }
  },

  updatePassword: async (passwordData) => {
    try {
      const response = await api.patch(
        "/api/users/salesPerson/password",
        passwordData
      );
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  updateSalesPersonDetails: async (id, data) => {
    try {
      const response = await api.patch(`/api/users/salesPerson/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default api;
