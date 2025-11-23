import React, { useEffect, useMemo, useState } from "react";
import { Box, Typography, GlobalStyles, Container, Paper } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Slider from "react-slick";

import { getAllItems } from "../services/api";
import Navbar from "../components/Navbar";
import CardItem from "../components/CardItem";



// ==================== CUSTOM ARROW COMPONENT ====================


const Arrow = ({ direction, onClick }) => {
  // Yöne göre ikon seçimi
  const Icon = direction === "left" ? ChevronLeftIcon : ChevronRightIcon;

  
  const arrowStyles = {
    position: "absolute",
    top: "50%",
    zIndex: 10,
    width: 45,
    height: 45,
    borderRadius: "50%",
    bgcolor: "rgba(255,255,255,0.15)", // Yarı saydam beyaz
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
    transform: "translateY(-50%)", // Dikey ortalama
    transition: "all 0.3s ease",
    
    // Hover efekti: Büyüme ve renk değişimi
    "&:hover": {
      transform: "translateY(-50%) scale(1.1)",
      bgcolor: "rgba(255,111,97,0.9)", // Turuncu/kırmızı ton
    },
    
    // Yöne göre konum (sol veya sağ)
    ...(direction === "left" ? { left: "-15px" } : { right: "-15px" }),
  };

  return (
    <Box onClick={onClick} sx={arrowStyles}>
      <Icon sx={{ fontSize: 26, color: "#fff" }} />
    </Box>
  );
};

// ==================== ROW SLIDER COMPONENT ====================


const RowSlider = ({ title, items }) => {
  
  const sliderSettings = useMemo(
    () => ({
      dots: false, // Alt nokta navigasyonu kapalı
      infinite: false, // Sonsuz döngü kapalı
      speed: 500, // Geçiş animasyon hızı (ms)
      slidesToShow: 6, // Desktop'ta gösterilen kart sayısı
      slidesToScroll: 1, // Bir seferde kaydırılan kart sayısı
      swipeToSlide: true, // Touch/swipe desteği
      nextArrow: <Arrow direction="right" />,
      prevArrow: <Arrow direction="left" />,
      
      // Responsive breakpoint'ler
      responsive: [
        { breakpoint: 1600, settings: { slidesToShow: 5 } },
        { breakpoint: 1280, settings: { slidesToShow: 4 } },
        { breakpoint: 960, settings: { slidesToShow: 3 } },
        { breakpoint: 640, settings: { slidesToShow: 2 } },
      ],
    }),
    [] // Empty dependency - sabit ayarlar
  );

 
  const titleStyles = {
    color: "#fff",
    fontWeight: 800,
    mb: 2,
    letterSpacing: 0.5,
    textShadow: "0 2px 6px rgba(0,0,0,0.6)",
    
    // Gradient text efekti
    background: "linear-gradient(90deg, #ff6b6b, #f7b42c, #6a11cb)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  /**
   * slideItemStyles: Her bir slide item'ı için wrapper stilleri
   */
  const slideItemStyles = {
    px: 1, // Kartlar arası yatay boşluk
    display: "flex",
    justifyContent: "center",
    transition: "transform 0.25s ease",
    
    // Hover'da hafif yukarı kalkma efekti
    "&:hover": {
      transform: "translateY(-5px)",
    },
  };

  return (
    <Box sx={{ position: "relative", mb: 8 }}>
      {/* Kategori Başlığı */}
      {title && (
        <Typography variant="h5" sx={titleStyles}>
          {title}
        </Typography>
      )}

      {/* Carousel Slider */}
      <Slider {...sliderSettings}>
        {items.filter(Boolean).map((item) => (
          <Box key={item.id} sx={slideItemStyles}>
            <CardItem item={item} height={300} />
          </Box>
        ))}
      </Slider>
    </Box>
  );
};

// ==================== MAIN CATALOG COMPONENT ====================

export default function Catalog({ category }) {
 
  const [items, setItems] = useState([]);

  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllItems();
        setItems(data);
      } catch (err) {
        console.error("Katalog verileri yüklenirken hata:", err);
        setItems([]);
      }
    };
    
    fetchData();
  }, []); // Empty dependency - sadece ilk mount'ta çalışır

  
  const grouped = useMemo(() => {
    const map = new Map();
    
    for (const it of items) {
      // Geçersiz item kontrolü
      if (!it) continue;
      
      // Kategori yoksa yeni array oluştur
      if (!map.has(it.category)) {
        map.set(it.category, []);
      }
      
      // Item'ı ilgili kategoriye ekle
      map.get(it.category).push(it);
    }
    
    return map;
  }, [items]);

  
  const isHome = category === "Home";

  
  const backgroundStyles = {
    position: "fixed",
    inset: 0,
    zIndex: -1,
    background: "linear-gradient(135deg, #1f1f22, #2e2f33, #3b3b42, #252629)",
    backgroundSize: "400% 400%",
    animation: "gradientShift 25s ease infinite",
    
    // Gradient animasyon keyframes
    "@keyframes gradientShift": {
      "0%": { backgroundPosition: "0% 50%" },
      "50%": { backgroundPosition: "100% 50%" },
      "100%": { backgroundPosition: "0% 50%" },
    },
  };

  /**
   * containerStyles: Ana container stilleri
   */
  const containerStyles = {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    px: { xs: 2, sm: 4, md: 6 },
    py: { xs: 3, sm: 5, md: 6 },
  };

  /**
   * paperStyles: İçerik container (glassmorphism)
   */
  const paperStyles = {
    width: "100%",
    minHeight: "100vh",
    borderRadius: 6,
    background: "rgba(40,40,45,0.92)", // Yarı saydam dark background
    border: "1px solid rgba(255,255,255,0.05)",
    backdropFilter: "blur(22px) saturate(180%)", // Glassmorphism efekti
    boxShadow: "0 12px 50px rgba(0,0,0,0.5)",
    transition: "all 0.3s ease",
    p: { xs: 3, sm: 5, md: 6 },
  };

  /**
   * emptyStateStyles: Boş durum mesajı stilleri
   */
  const emptyStateStyles = {
    textAlign: "center",
    py: 10,
    color: "#ddd",
    fontSize: "1.3rem",
    background: "rgba(255,255,255,0.05)",
    borderRadius: 3,
    backdropFilter: "blur(10px)",
    
    // Pulse animasyonu
    animation: "pulse 2s infinite",
    "@keyframes pulse": {
      "0%": { opacity: 0.5 },
      "50%": { opacity: 1 },
      "100%": { opacity: 0.5 },
    },
  };

  const renderContent = () => {
    // Boş durum kontrolü
    if (items.length === 0) {
      return (
        <Box sx={emptyStateStyles}>
          🚀 No items found!
        </Box>
      );
    }

    // Home sayfası: Tüm kategoriler
    if (isHome) {
      return Array.from(grouped.entries()).map(([cat, arr]) => (
        <RowSlider key={cat} title={cat} items={arr} />
      ));
    }

    // Kategori sayfası: Tek kategori
    return (
      <RowSlider 
        title={category} 
        items={grouped.get(category) || []} 
      />
    );
  };

  // ==================== MAIN RENDER ====================

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Global Styles - React Slick için */}
      <GlobalStyles
        styles={{
          ".slick-list": { overflow: "hidden" },
          ".slick-slide > div": { margin: "0 6px" }, // Kart spacing
        }}
      />

      {/* Animated Gradient Background */}
      <Box sx={backgroundStyles} />

      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Container */}
      <Container maxWidth="lg" sx={containerStyles}>
        <Paper elevation={0} sx={paperStyles}>
          {renderContent()}
        </Paper>
      </Container>
    </Box>
  );
}