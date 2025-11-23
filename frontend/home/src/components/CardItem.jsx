import React from "react";
import { Card, CardMedia, Box, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { getImageUrl } from "../services/api";

export default function CardItem({ item, height = 320 }) {
  // Geçersiz item kontrolü - early return pattern
  if (!item) return null;

  const data = item?.data || {};
  
  const imageUrl = getImageUrl(item?.image);
  
  
  const detailPath = `/${item.category?.toLowerCase()}/${item.id}`;

  
  const getDisplayTitle = () => {
    return data.isim || "—";
  };

  const getMetadataText = () => {
    const parts = [item.category];
    
    // Yayın yılı varsa ekle
    if (data.yayin_yili) {
      parts.push(data.yayin_yili);
    }
    
    // IMDb puanı varsa ekle
    if (data.imdb_puani) {
      parts.push(`IMDb ${data.imdb_puani}`);
    }
    
    // MAL puanı varsa ekle (Anime/Manga için)
    if (data.mal_puani) {
      parts.push(`MAL ${data.mal_puani}`);
    }
    
    // " • " ile birleştir
    return parts.join(" • ");
  };

  
  const getImageAltText = () => {
    return data.isim ? `${data.isim} posteri` : "Poster";
  };

  
  
  const containerStyles = {
    flex: "1 1 260px", // Flexible boyut: grow 1, shrink 1, basis 260px
    mx: 1.5, // Yatay margin (theme spacing * 1.5)
    mb: 3, // Alt margin (theme spacing * 3)
    minWidth: 240, // Minimum genişlik
    maxWidth: 300, // Maximum genişlik
  };

 
  const cardStyles = {
    position: "relative",
    borderRadius: "18px",
    overflow: "hidden",
    
    // Dark gradient arka plan
    background: "linear-gradient(135deg, #2a2c30, #3a3b40)",
    
    // İnce beyaz border (glassmorphism efekti)
    border: "1px solid rgba(255,255,255,0.05)",
    
    // Çoklu shadow: dış shadow + inner glow
    boxShadow:
      "0 8px 22px rgba(0,0,0,0.35), inset 0 0 8px rgba(255,255,255,0.05)",
    
    cursor: "pointer",
    
    // Smooth geçişler için
    transition: "all 0.35s ease",
    
    height, // Prop'tan gelen yükseklik
    
    // Flexbox layout
    display: "flex",
    flexDirection: "column",
    
    // Hover efektleri
    "&:hover": {
      // Yukarı kaldırma ve hafif büyütme efekti
      transform: "translateY(-6px) scale(1.02)",
      
      // Daha güçlü shadow + mavi inner glow
      boxShadow:
        "0 18px 40px rgba(0,0,0,0.5), inset 0 0 12px rgba(136,192,208,0.15)",
    },
  };

  
  const imageStyles = {
    width: "100%",
    height: "100%",
    objectFit: "cover", // Görseli kırpmadan sığdır
    
    // Hafif brightness ve contrast ayarı
    filter: "brightness(0.95) contrast(1.05)",
    
    transition: "all 0.4s ease",
    
    // Hover'da görsel parlaklığı ve zoom
    "&:hover": {
      filter: "brightness(1.05) contrast(1.1)",
      transform: "scale(1.02)",
    },
  };

 
  const overlayStyles = {
    position: "absolute",
    bottom: 0,
    width: "100%",
    p: 2, // Padding (theme spacing * 2)
    
    // Yukarı doğru fade olan gradient
    background:
      "linear-gradient(to top, rgba(30,30,35,0.92) 60%, rgba(30,30,35,0))",
    
    color: "#e0e0e0",
  };

  
  const titleStyles = {
    fontWeight: 700,
    fontFamily: "'Orbitron', sans-serif", // Futuristic font
    color: "#88c0d0", // Açık mavi ton
    fontSize: "1rem",
    mb: 0.3, // Alt margin
    wordBreak: "break-word", // Uzun kelimeleri kır
    lineHeight: 1.2,
  };

  
  const metadataStyles = {
    color: "#aaa", // Gri ton
    fontSize: "0.8rem",
    display: "block",
    whiteSpace: "nowrap", // Tek satırda tut
    overflow: "hidden", // Taşanı gizle
    textOverflow: "ellipsis", // "..." ekle
  };

  // ==================== RENDER ====================

  return (
    <Box sx={containerStyles}>
      <Card
        component={Link}
        to={detailPath}
        sx={cardStyles}
      >
        {/* Görsel Bölümü */}
        <CardMedia
          component="img"
          image={imageUrl}
          alt={getImageAltText()}
          loading="lazy" // Lazy loading ile performans optimizasyonu
          sx={imageStyles}
        />

        {/* Alt Bilgi Overlay */}
        <Box sx={overlayStyles}>
          {/* Başlık */}
          <Typography variant="subtitle1" sx={titleStyles}>
            {getDisplayTitle()}
          </Typography>

          {/* Metadata (Kategori, Yıl, Puanlar) */}
          <Typography variant="caption" sx={metadataStyles}>
            {getMetadataText()}
          </Typography>
        </Box>
      </Card>
    </Box>
  );
}