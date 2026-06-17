import axios from "axios";

// Read environment variable with fallback to local docker host mapping
const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]> | null;
}

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor to format errors uniformly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorData = error.response?.data;
    const message = errorData?.message || "An unexpected error occurred on the client side";
    const errors = errorData?.errors || null;
    
    return Promise.reject({
      message,
      status: error.response?.status || 500,
      errors
    } as ApiError);
  }
);
