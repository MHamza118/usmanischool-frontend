// import axios from "axios";

// const api = axios.create({
//   baseURL: "/api", // Proxy all requests to Netlify redirects
//   headers: { "Content-Type": "application/json" },
// });

// api.interceptors.request.use((cfg) => {
//   const token = localStorage.getItem("token");
//   if (token) cfg.headers.Authorization = `Bearer ${token}`;
//   return cfg;
// });

// export default api;




import axios from "axios";

// Use the backend URL from env or fallback to localhost based on common dev ports
// Production: same-origin (served by nginx reverse proxy on the deployed domain,
// e.g. https://test1945.ipauseads.com/api/... -> backend on localhost:4000)
const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:4000'
    : ''); // empty string = same origin in production

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((cfg) => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");
  if (token) {
    if (typeof cfg.headers?.set === "function") {
      cfg.headers.set("Authorization", `Bearer ${token}`);
    } else {
      cfg.headers = cfg.headers || {};
      cfg.headers.Authorization = `Bearer ${token}`;
    }
  }
  return cfg;
});

export default api;