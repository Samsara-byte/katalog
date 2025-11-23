import React from "react";
import { AppBar, Toolbar, Button, Box, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";


export default function Navbar() {
 
  const categories = ["Anime", "Manga", "Film", "Dizi", "Kitap", "Novel"];
  
  
  const ADMIN_PANEL_URL = "http://localhost:3001";
  
  
  const location = useLocation();

  const isActiveCategory = (category) => {
    return location.pathname.includes(category.toLowerCase());
  };

  
  const getCategoryPath = (category) => {
    return `/${category.toLowerCase()}`;
  };

  
  const handleAdminClick = () => {
    window.location.href = ADMIN_PANEL_URL;
  };

  
  const appBarStyles = {
    background: "linear-gradient(135deg, #2b2c31, #3a3b40)",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    backdropFilter: "blur(10px)", // Arkadaki içeriği bulanıklaştırır
  };

  
  const toolbarStyles = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    px: { xs: 2, sm: 4 }, // Padding X: mobil 2, desktop 4
    py: 1.5, // Padding Y: 1.5
  };

  
  const logoStyles = {
    fontFamily: "'Orbitron', sans-serif", // Futuristic font
    fontWeight: 800,
    letterSpacing: 2, // Harfler arası boşluk
    color: "#88c0d0", // Açık mavi ton
    textDecoration: "none", // Link alt çizgisini kaldır
    transition: "color 0.3s ease",
    textShadow: "0 0 6px rgba(136,192,208,0.4)", // Glow efekti
    
    // Hover efekti
    "&:hover": { 
      color: "#c678dd", // Mor tona geçiş
    },
  };

  
  const categoriesContainerStyles = {
    display: "flex",
    gap: { xs: 1, sm: 2 }, // Butonlar arası boşluk: mobil 1, desktop 2
  };

  
  const getCategoryButtonStyles = (isActive) => ({
    color: isActive ? "#88c0d0" : "#aaa",
    fontWeight: 600,
    textTransform: "uppercase",
    fontSize: "0.85rem",
    px: 2,
    py: 0.5,
    borderRadius: "6px",
    
    // Aktif kategori için arka plan
    background: isActive ? "rgba(136,192,208,0.12)" : "transparent",
    
    // Aktif kategori için glow efekti
    boxShadow: isActive
      ? "0 0 10px rgba(136,192,208,0.3)"
      : "none",
    
    transition: "all 0.3s ease",
    
    // Hover efektleri
    "&:hover": {
      background: "rgba(136,192,208,0.15)",
      color: "#88c0d0",
    },
  });

  
  const adminButtonStyles = {
    background: "linear-gradient(135deg, #88c0d0, #c678dd)",
    fontWeight: 700,
    borderRadius: "8px",
    textTransform: "none",
    px: 3,
    py: 1,
    boxShadow: "0 4px 18px rgba(136,192,208,0.35)",
    transition: "all 0.25s ease",
    
    // Hover efekti: gradient ters çevrilir ve büyür
    "&:hover": {
      background: "linear-gradient(135deg, #c678dd, #88c0d0)",
      transform: "scale(1.05)",
      boxShadow: "0 6px 28px rgba(136,192,208,0.5)",
    },
  };

  
  const renderLogo = () => (
    <Typography
      component={Link}
      to="/"
      variant="h5"
      sx={logoStyles}
      aria-label="Ana sayfaya dön"
    >
      KATALOG
    </Typography>
  );

  
  const renderCategoryButton = (category) => {
    const isActive = isActiveCategory(category);
    const path = getCategoryPath(category);

    return (
      <Button
        key={category}
        component={Link}
        to={path}
        sx={getCategoryButtonStyles(isActive)}
        aria-label={`${category} kategorisine git`}
        aria-current={isActive ? "page" : undefined}
      >
        {category}
      </Button>
    );
  };

  
  const renderCategories = () => (
    <Box sx={categoriesContainerStyles} component="nav" aria-label="Kategori navigasyonu">
      {categories.map(renderCategoryButton)}
    </Box>
  );

  
  const renderAdminButton = () => (
    <Button
      variant="contained"
      sx={adminButtonStyles}
      onClick={handleAdminClick}
      aria-label="Admin paneline git"
    >
      Admin
    </Button>
  );

  // ==================== MAIN RENDER ====================

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={appBarStyles}
      component="nav"
      role="navigation"
      aria-label="Ana navigasyon"
    >
      <Toolbar sx={toolbarStyles}>
        {/* Logo - Sol taraf */}
        {renderLogo()}

        {/* Kategori Menüsü - Orta */}
        {renderCategories()}

        {/* Admin Butonu - Sağ taraf */}
        {renderAdminButton()}
      </Toolbar>
    </AppBar>
  );
}