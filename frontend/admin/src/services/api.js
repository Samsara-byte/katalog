

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8080";


const handleResponse = async (response) => {
  // HTTP durum kodu başarısız mı kontrol et (4xx, 5xx)
  if (!response.ok) {
    // Backend'den hata mesajı almaya çalış
    // Eğer JSON parse edilemezse boş obje döndür
    const error = await response.json().catch(() => ({}));
    
    // Detaylı hata mesajı oluştur
    throw new Error(
      error.message || `HTTP hatası! Durum: ${response.status}`
    );
  }
  
  // Başarılı yanıtı JSON olarak döndür
  return response.json();
};


const fetchWithCredentials = (url, options = {}) => {
  return fetch(url, {
    ...options, // Gelen options'ları birleştir
    credentials: "include", // Çerezleri dahil et (session için kritik)
    headers: {
      "Content-Type": "application/json", // JSON formatı
      ...options.headers, // Ek header'ları birleştir
    },
  });
};


export const getAllItems = async () => {
  try {
    // 1. Backend'e GET isteği gönder
    const response = await fetchWithCredentials(`${API_BASE_URL}/items`);
    
    // 2. Yanıtı işle (hata kontrolü + JSON parse)
    const data = await handleResponse(response);
    
    // 3. Array kontrolü (güvenlik için)
    // Backend bazen array yerine obje dönebilir
    return Array.isArray(data) ? data : [];
  } catch (error) {
    // 4. Hatayı logla ve yukarı fırlat
    console.error("❌ İçerikler getirilirken hata:", error);
    throw error; // Component'te yakalanacak
  }
};


export const getItemsByCategory = async (category) => {
  try {
    // 1. Tüm içerikleri al
    const items = await getAllItems();
    
    
    return items.filter(
      (item) => item.category?.toLowerCase() === category?.toLowerCase()
    );
  } catch (error) {
    console.error(`❌ ${category} içerikleri getirilirken hata:`, error);
    throw error;
  }
};


export const getItemById = async (id) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items/${id}`);
    return await handleResponse(response);
  } catch (error) {
    console.error(`❌ İçerik (ID: ${id}) getirilirken hata:`, error);
    throw error;
  }
};


export const createItem = async (itemData) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/items`, {
      method: "POST",
      body: JSON.stringify(itemData), // Objeyi JSON string'e çevir
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("❌ İçerik oluşturulurken hata:", error);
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
    console.error(`❌ İçerik (ID: ${id}) güncellenirken hata:`, error);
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
    console.error(`❌ İçerik (ID: ${id}) silinirken hata:`, error);
    throw error;
  }
};


export const uploadImage = async (file) => {
  try {
    // 1. FormData oluştur (multipart/form-data için)
    const formData = new FormData();
    formData.append("image", file); // "image" key'i backend'le eşleşmeli
    
    // 2. Backend'e POST et
    // NOT: fetchWithCredentials KULLANMIYORUZ çünkü
    // Content-Type header'ı manuel eklemememiz gerekiyor
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
      credentials: "include", // Session için
      // Content-Type: multipart/form-data; boundary=...
      // Browser otomatik ekler, manuel ekleme!
    });

    return await handleResponse(response);
  } catch (error) {
    console.error("❌ Resim yüklenirken hata:", error);
    throw error;
  }
};


export const deleteImage = async (imagePath) => {
  try {
    const response = await fetchWithCredentials(`${API_BASE_URL}/delete-image`, {
      method: "POST",
      body: JSON.stringify({ imagePath }), // { imagePath: imagePath }
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("❌ Resim silinirken hata:", error);
    throw error;
  }
};


export const getImageUrl = (imagePath) => {
  // 1. Boş değer kontrolü
  if (!imagePath) return "";
  
  // 2. Zaten mutlak URL ise olduğu gibi döndür
  if (imagePath.startsWith("http")) return imagePath;
  
  // 3. Göreceli yolu mutlak URL'e çevir
  return `${API_BASE_URL}/${imagePath}`;
};


export const transformItemForDisplay = (item) => {
  // Null kontrolü
  if (!item) return null;
  
  const transformed = {
    // Spread data fields first
    ...(item.data || {}),
    
    // Then add system fields (these override any data fields with same name)
    id: item.id,
    category: item.category,
    image: item.image_path || item.image,
    created_at: item.created_at,
    
    // MOST CRITICAL: Add these LAST so they never get overwritten
    gallery_images: item.gallery_images || [],
    related_items: item.related_items || [],
  };
  
  return transformed;
};

export const transformItemForAPI = (item) => {
  const { 
    id, 
    category, 
    image, 
    created_at, 
    gallery_images,  
    related_items,   
    ...dynamicFields 
  } = item;
  
  const result = {
    category,
    image, 
    data: dynamicFields, 
  };
  
  return result;
};

export const API_URL = API_BASE_URL;


const api = {
  // Items CRUD
  getAllItems,
  getItemsByCategory,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  
  // Image Management
  uploadImage,
  deleteImage,
  getImageUrl,
  
  // Utilities
  transformItemForDisplay,
  transformItemForAPI,
  
  // Configuration
  API_URL,
};

export default api;

