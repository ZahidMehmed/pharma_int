import axios from "axios";

export const apiError = {
  url: null,
  method: null,
  status: null,
  message: null,
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log("GLOBAL API ERROR:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.message,
    });
    const config = error.config || {};
    const url = config.url || "";
    const status = error.response?.status;

    if (
      url.includes("/users/my-permissions") ||
      config.showGlobalError === false
    ) {
      return Promise.reject(error);
    }

    const errorData = {
      url,
      method: config.method?.toUpperCase(),
      status: status || "Network Error",
      message:
        status === 403
          ? "You don't have permission to perform this action."
          : error.response?.data?.message ||
            error.message ||
            "Something went wrong!",
    };

    Object.assign(apiError, errorData);
    window.dispatchEvent(new CustomEvent("api-error", { detail: errorData }));

    return Promise.reject(error);
  },
);

export default api;
