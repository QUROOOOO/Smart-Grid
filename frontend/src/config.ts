export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Set VITE_USE_MOCK_DATA=true to force mock mode, or leave false to auto-fallback if backend is unreachable
export const USE_MOCK_DATA =
  import.meta.env.VITE_USE_MOCK_DATA === "true";
