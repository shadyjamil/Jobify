import axios from "axios";

// const BASE_URL = "https://localhost:7000/api"; // غير الـ port لو مختلف
// const BASE_URL = "https://localhost:7226/api";
const BASE_URL = "/api";
const api = axios.create({ baseURL: BASE_URL });

// بعت الـ token مع كل request تلقائياً
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ===== AUTH =====
export const login = (email: string, password: string) =>
  api.post("/Auth/login", { email, password });

export const register = (data: {
  fullName: string;
  email: string;
  password: string;
  userType: string;
}) => api.post("/Auth/register", data);

// ===== CV ANALYZER =====
export const analyzeCV = (cvText: string) =>
  api.post("/Analyzer/analyze-cv", { cvText });

// ===== CV ANALYZER (Python AI) =====
export const analyzeCVFile = (file: File) => {
  const formData = new FormData();
  formData.append("cv_file", file);
  return axios.post("/ai/analyzer/analyze-user", formData);
};

// ===== CV GENERATOR (Python AI) =====
export const generateCV = (data: {
  name: string;
  email: string;
  phone: string;
  skills: string;
  experience: string;
  education: string;
  projects: string;
  job_title: string;
}) => axios.post("/ai/generator/generate-cv", data);

export const generateCoverLetter = (data: {
  name: string;
  job_title: string;
  skills: string;
}) => axios.post("/ai/generator/generate-cover-letter", data);

export default api;
