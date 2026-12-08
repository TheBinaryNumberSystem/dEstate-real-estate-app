import axios from "axios";

const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const API = axios.create({
  baseURL: rawApiUrl.replace(/\/+$/, ""), // backend URL
  withCredentials: true, // ✅ only if you're using cookies (e.g., for JWT)
});

export function setAuthToken(token) {
  if (token) API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  else delete API.defaults.headers.common["Authorization"];
}

// optional: global 401 handler
API.interceptors.response.use(
  (res) => res,
  (err) => {
    // if you want to perform global logout on 401 you can do it here
    return Promise.reject(err);
  }
);

export default API;
