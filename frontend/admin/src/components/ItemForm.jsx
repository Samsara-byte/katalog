import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Box,
  Typography,
  IconButton,
  Grid,
  Card,
  Tabs,
  Tab,
  Chip,
} from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import { Add, Close } from "@mui/icons-material";
import categoryOptions from "../services/categoryOptions";
import { uploadImage, deleteImage, getImageUrl, getAllItems } from "../services/api";
import {
  addGalleryImage,
  deleteGalleryImage,
  addRelatedItem,
  removeRelatedItem,
} from "../services/galleryApi";

export default function ItemForm({
  open,
  onClose,
  onSave,
  initialData,
  categories,
  fields,
}) {
  const [formData, setFormData] = useState({ category: categories[0] });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Gallery state
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [existingGallery, setExistingGallery] = useState([]);
  
  // Related items state
  const [allItems, setAllItems] = useState([]);
  const [selectedRelated, setSelectedRelated] = useState([]);
  const [existingRelated, setExistingRelated] = useState([]);
  
  // Tab state
  const [currentTab, setCurrentTab] = useState(0);

  // Fetch all items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const items = await getAllItems();
        setAllItems(items);
      } catch (err) {
        console.error("Failed to fetch items:", err);
      }
    };
    
    if (open) {
      fetchItems();
    }
  }, [open]);

  // Load initial data
  useEffect(() => {
    if (!open) return;
    
    if (initialData) {
      setFormData(initialData);
      setCurrentTab(0);
      
      if (initialData.image) {
        setPreviewUrl(getImageUrl(initialData.image));
      }
      
      // Load existing gallery images
      if (initialData.gallery_images && initialData.gallery_images.length > 0) {
        setExistingGallery(initialData.gallery_images.map(img => ({ path: img })));
      } else {
        setExistingGallery([]);
      }
      
      // Load existing related items
      if (initialData.related_items && Array.isArray(initialData.related_items) && initialData.related_items.length > 0) {
        
        setExistingRelated(initialData.related_items);
        
        const relatedItemObjects = initialData.related_items.map(rel => {
          
          const fullItem = allItems.find(item => {
            const match = item.id === rel.id;
            if (match) {
              //console.log(`  ✅ Found matching item in allItems:`, item);
            }
            return match;
          });
          
          if (fullItem) {
            return fullItem;
          }
          
          const fallbackItem = {
            id: rel.id,
            category: rel.category,
            image: rel.image,
            data: { isim: rel.title }
          };
          return fallbackItem;
        });
        
        
        setSelectedRelated(relatedItemObjects);
      } else {
        setSelectedRelated([]);
        setExistingRelated([]);
      }
      
    } else {
      setFormData({ category: categories[0] });
      setPreviewUrl(null);
      setImageFile(null);
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setExistingGallery([]);
      setSelectedRelated([]);
      setExistingRelated([]);
      setCurrentTab(0);
    }
  }, [initialData, categories, open, allItems]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleGalleryChange = (e) => {
    const files = Array.from(e.target.files);
    setGalleryFiles(prev => [...prev, ...files]);
    
    const previews = files.map(file => URL.createObjectURL(file));
    setGalleryPreviews(prev => [...prev, ...previews]);
  };

  const removeGalleryPreview = (index) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== index));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingGallery = async (imagePath, galleryId) => {
    if (initialData?.id && galleryId) {
      try {
        await deleteGalleryImage(galleryId);
      } catch (err) {
        console.error("Failed to delete gallery image:", err);
      }
    }
    setExistingGallery(prev => prev.filter(img => img.path !== imagePath));
  };

  const handleGalleryUpload = async (itemId) => {
    const uploadedPaths = [];
    
    for (let i = 0; i < galleryFiles.length; i++) {
      const file = galleryFiles[i];
      
      try {
        const response = await uploadImage(file);
        uploadedPaths.push(response.image);
        
        if (itemId) {
          await addGalleryImage(itemId, response.image);
        }
      } catch (err) {
      }
    }
    
    return uploadedPaths;
  };

  const handleRelatedItemsSave = async (itemId) => {
    if (!itemId) {
      console.log("No item ID provided for related items");
      return;
    }
    
    try {
      for (const related of selectedRelated) {
        if (!existingRelated.find(r => r.id === related.id)) {
          console.log("Adding related item:", related.id);
          try {
            await addRelatedItem(itemId, related.id);
          } catch (err) {
            console.error("Failed to add related item:", related.id, err);
          }
        }
      }
      
      for (const existing of existingRelated) {
        if (!selectedRelated.find(r => r.id === existing.id)) {
          try {
            await removeRelatedItem(itemId, existing.id);
          } catch (err) {
            console.error("Failed to remove related item:", existing.id, err);
          }
        }
      }
      
    } catch (err) {
      console.error("Error in handleRelatedItemsSave:", err);
      throw err;
    }
  };

  const handleSubmit = async () => {
    try {
      
      let uploadedImagePath = formData.image;
      
      if (imageFile) {
        
        if (formData.image) {
          try {
            await deleteImage(formData.image);
          } catch (err) {
            console.error("⚠️ Error deleting old image:", err);
          }
        }
        
        const response = await uploadImage(imageFile);
        uploadedImagePath = response.image;
      }
      
      const finalData = { 
        ...formData, 
        image: uploadedImagePath
      };
      
      
      const result = await onSave(finalData);      
      let itemId;
      if (result && result.item && result.item.id) {
        itemId = result.item.id;
      } else if (result && result.id) {
        itemId = result.id;
      } else if (initialData && initialData.id) {
        itemId = initialData.id;
      }
      
      
      if (!itemId) {
        onClose();
        return;
      }
      
      if (galleryFiles.length > 0) {
        await handleGalleryUpload(itemId);
      } 
      
      if (selectedRelated.length > 0 || existingRelated.length > 0) {
        await handleRelatedItemsSave(itemId);
      } 
      
      
      setGalleryFiles([]);
      setGalleryPreviews([]);
      setImageFile(null);
      
      onClose();
      
    } catch (err) {
      console.error("❌ Form submission error:", err);
      alert("Error submitting form: " + err.message);
    }
  };

  const renderField = ({ name, label, type }) => {
    if (name === "tipi" && (formData.category === "Film" || formData.category === "Kitap")) {
      const options = categoryOptions[formData.category]?.tipi || [];
      
      return (
        <TextField
          key={name}
          select
          label={label}
          value={formData[name] || ""}
          onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
          fullWidth
          margin="normal"
        >
          {options.map((option) => (
            <MenuItem key={option} value={option}>{option}</MenuItem>
          ))}
        </TextField>
      );
    }

    if (name === "tur" || name === "etiket") {
      const normalizeCategory = (cat) =>
        cat ? cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase() : "";

      const currentCategory = normalizeCategory(formData.category || categories[0]);
      const options = categoryOptions[currentCategory]?.[name] || [];

      return (
        <Autocomplete
          key={name}
          multiple
          options={options}
          value={formData[name] || []}
          onChange={(_, value) => setFormData({ ...formData, [name]: value })}
          getOptionLabel={(option) => option}
          renderInput={(params) => (
            <TextField {...params} label={label} margin="normal" fullWidth />
          )}
        />
      );
    }

    return (
      <TextField
        key={name}
        label={label}
        type={type}
        value={formData[name] || ""}
        onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
        fullWidth
        margin="normal"
      />
    );
  };

  const availableItems = allItems.filter(item => item.id !== initialData?.id);

  // Check if we're in edit mode
  const isEditMode = Boolean(initialData && initialData.id);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {initialData ? "Edit Item" : "Add Item"}
      </DialogTitle>
      
      <DialogContent>
        <Tabs 
          value={currentTab} 
          onChange={(_, newValue) => {
            setCurrentTab(newValue);
          }} 
          sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Basic Info" />
          <Tab 
            label="Gallery" 
            disabled={!isEditMode}
          />
          <Tab 
            label="Related Items" 
            disabled={!isEditMode}
          />
        </Tabs>

        {/* Tab 0: Basic Info */}
        {currentTab === 0 && (
          <Box sx={{ pt: 2 }}>
            {categories.length > 1 && (
              <TextField
                select
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                fullWidth
                margin="normal"
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            )}

            {fields.map(renderField)}

            <Box mt={2}>
              <Button component="label" variant="outlined">
                Resim Yükle
                <input type="file" hidden onChange={handleImageChange} accept="image/*" />
              </Button>

              {previewUrl && (
                <Box mt={1}>
                  <Typography variant="body2">Preview:</Typography>
                  <img
                    src={previewUrl}
                    alt="Preview"
                    style={{ maxWidth: "100%", maxHeight: 200, borderRadius: 8 }}
                  />
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* Tab 1: Gallery */}
        {currentTab === 1 && (
          <Box sx={{ pt: 2 }}>
            <Button
              component="label"
              variant="contained"
              startIcon={<Add />}
              sx={{ mb: 2 }}
            >
              Galeri
              <input
                type="file"
                hidden
                multiple
                onChange={handleGalleryChange}
                accept="image/*"
              />
            </Button>

            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Varolan Galeri ({existingGallery.length})
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {existingGallery.map((img, index) => (
                <Grid item xs={6} sm={4} md={3} key={`existing-${index}`}>
                  <Card sx={{ position: "relative" }}>
                    <img
                      src={getImageUrl(img.path)}
                      alt={`Gallery ${index}`}
                      style={{ width: "100%", height: 120, objectFit: "cover" }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        bgcolor: "rgba(0,0,0,0.6)",
                        color: "#fff",
                        "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
                      }}
                      onClick={() => removeExistingGallery(img.path, img.id)}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Yeni Resimler ({galleryPreviews.length})
            </Typography>
            <Grid container spacing={2}>
              {galleryPreviews.map((preview, index) => (
                <Grid item xs={6} sm={4} md={3} key={`preview-${index}`}>
                  <Card sx={{ position: "relative" }}>
                    <img
                      src={preview}
                      alt={`Preview ${index}`}
                      style={{ width: "100%", height: 120, objectFit: "cover" }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        bgcolor: "rgba(0,0,0,0.6)",
                        color: "#fff",
                        "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
                      }}
                      onClick={() => removeGalleryPreview(index)}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Tab 2: Related Items */}
        {currentTab === 2 && (
          <Box sx={{ pt: 2 }}>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>
              Bağlantı Ekle
            </Typography>

            <Autocomplete
              multiple
              options={availableItems}
              value={selectedRelated}
              onChange={(_, value) => {
                console.log("🔄 Related items changed:", value);
                setSelectedRelated(value);
              }}
              getOptionLabel={(option) => {
                const data = option.data || {};
                return data.isim || `Item ${option.id}`;
              }}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search and select related items"
                  placeholder="Start typing..."
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                const data = option.data || {};
                return (
                  <li key={key} {...otherProps}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <img
                        src={getImageUrl(option.image)}
                        alt={data.isim}
                        style={{
                          width: 40,
                          height: 40,
                          objectFit: "cover",
                          borderRadius: 4,
                        }}
                      />
                      <Box>
                        <Typography variant="body2">{data.isim}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.category}
                        </Typography>
                      </Box>
                    </Box>
                  </li>
                );
              }}
            />

            {selectedRelated.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Seçilenler ({selectedRelated.length})
                </Typography>
                <Grid container spacing={2}>
                  {selectedRelated.map((item) => {
                    const data = item.data || {};
                    return (
                      <Grid item xs={12} sm={6} key={item.id}>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 2,
                            p: 2,
                            borderRadius: 1.5,
                            bgcolor: "#f5f5f5",
                            border: "1px solid #e0e0e0",
                            position: "relative",
                          }}
                        >
                          <img
                            src={getImageUrl(item.image)}
                            alt={data.isim}
                            style={{
                              width: 60,
                              height: 60,
                              objectFit: "cover",
                              borderRadius: 8,
                            }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                              {data.isim || `Item ${item.id}`}
                            </Typography>
                            <Chip
                              label={item.category}
                              size="small"
                              color="primary"
                              variant="outlined"
                              sx={{ fontSize: "0.7rem" }}
                            />
                          </Box>
                          <IconButton
                            size="small"
                            onClick={() =>
                              setSelectedRelated((prev) => prev.filter((i) => i.id !== item.id))
                            }
                            sx={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              bgcolor: "rgba(0,0,0,0.05)",
                              "&:hover": { bgcolor: "rgba(0,0,0,0.1)" },
                            }}
                          >
                            <Close fontSize="small" />
                          </IconButton>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>İptal</Button>
        <Button variant="contained" onClick={handleSubmit}>
          Kaydet
        </Button>
      </DialogActions>
    </Dialog>
  );
}