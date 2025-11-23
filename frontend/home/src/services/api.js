// api.js - Centralized API Service
// ========================================

// Base configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";

// Helper function for handling responses
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// Helper function for fetch with credentials
const fetchWithCredentials = (url, options = {}) => {
  return fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
};


export const getAllItems = async () => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items`);
    const data = await handleResponse(response);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error fetching items:", error);
    throw error;
  }
};


export const getItemsByCategory = async (category) => {
  try {
    const items = await getAllItems();
    return items.filter(
      (item) => item.category?.toLowerCase() === category?.toLowerCase()
    );
  } catch (error) {
    console.error(`Error fetching ${category} items:`, error);
    throw error;
  }
};


export const getItemById = async (id) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items/${id}`);
    return await handleResponse(response);
  } catch (error) {
    console.error(`Error fetching item ${id}:`, error);
    throw error;
  }
};


export const createItem = async (itemData) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items`, {
      method: "POST",
      body: JSON.stringify(itemData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error creating item:", error);
    throw error;
  }
};


export const updateItem = async (id, itemData) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items/${id}`, {
      method: "PUT",
      body: JSON.stringify(itemData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error(`Error updating item ${id}:`, error);
    throw error;
  }
};


export const deleteItem = async (id) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items/${id}`, {
      method: "DELETE",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error(`Error deleting item ${id}:`, error);
    throw error;
  }
};


export const uploadImage = async (file) => {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
      credentials: "include",
      // Note: Don't set Content-Type header for FormData
    });

    return await handleResponse(response);
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};


export const deleteImage = async (imagePath) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/delete-image`, {
      method: "POST",
      body: JSON.stringify({ imagePath }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error deleting image:", error);
    throw error;
  }
};


export const getImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (imagePath.startsWith("http")) return imagePath;
  return `${API_BASE_URL}/${imagePath}`;
};


export const transformItemForDisplay = (item) => {
  if (!item) return null;
  return {
    id: item.id,
    category: item.category,
    image: item.image,
    created_at: item.created_at,
    ...item.data,
  };
};

export const transformItemForAPI = (item) => {
  const { id, category, image, created_at, ...dynamicFields } = item;
  return {
    category,
    image,
    data: dynamicFields,
  };
};

// ========================================
// EXPORT BASE URL FOR DIRECT USE
// ========================================
export const API_URL = API_BASE_URL;

// ========================================
// DEFAULT EXPORT
// ========================================
const api = {
  // Items
  getAllItems,
  getItemsByCategory,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  
  // Images
  uploadImage,
  deleteImage,
  getImageUrl,
  
  // Utilities
  transformItemForDisplay,
  transformItemForAPI,
  
  // Base URL
  API_URL,
};

export default api;