// src/services/galleryApi.js
const API_BASE = "http://localhost:8080";

// ============ GALLERY IMAGES ============

export const getGalleryImages = async (itemId) => {
  const res = await fetch(`${API_BASE}/items/${itemId}/gallery`);
  if (!res.ok) throw new Error("Failed to fetch gallery images");
  return res.json();
};

export const addGalleryImage = async (itemId, imagePath) => {
  const res = await fetch(`${API_BASE}/items/${itemId}/gallery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image_path: imagePath }),
  });
  if (!res.ok) throw new Error("Failed to add gallery image");
  return res.json();
};

export const deleteGalleryImage = async (galleryId) => {
  const res = await fetch(`${API_BASE}/gallery/${galleryId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete gallery image");
  return res.json();
};

// ============ RELATED ITEMS ============

export const getRelatedItems = async (itemId) => {
  const res = await fetch(`${API_BASE}/items/${itemId}/related`);
  if (!res.ok) throw new Error("Failed to fetch related items");
  return res.json();
};

export const addRelatedItem = async (itemId, relatedItemId) => {
  const res = await fetch(`${API_BASE}/items/${itemId}/related`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ related_item_id: relatedItemId }),
  });
  if (!res.ok) throw new Error("Failed to add related item");
  return res.json();
};

export const removeRelatedItem = async (itemId, relatedItemId) => {
  const res = await fetch(`${API_BASE}/items/${itemId}/related/${relatedItemId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to remove related item");
  return res.json();
};