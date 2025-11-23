import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Select,
  FormControl,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SortIcon from "@mui/icons-material/Sort";
import Navbar from "../components/Navbar";
import { getAllItems, getImageUrl } from "../services/api";


const SORT_OPTIONS = [
  { value: "name-asc", label: "A → Z" },
  { value: "name-desc", label: "Z → A" },
  { value: "year-desc", label: "Newest" },
  { value: "year-asc", label: "Oldest" },
  { value: "rating-desc", label: "Rating High → Low" },
  { value: "rating-asc", label: "Rating Low → High" },
];


const DEFAULT_SORT = "name-asc";

export default function CategoryPage() {
  
  const { category } = useParams();

 
  const [items, setItems] = useState([]);
  
 
  const [search, setSearch] = useState("");
  
  
  const [sort, setSort] = useState(DEFAULT_SORT);
  
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getAllItems();
        setItems(data);
      } catch (err) {
        console.error("Kategori verileri yüklenirken hata:", err);
        setItems([]);
      }
    };
    
    fetchData();
  }, []); // Empty dependency - sadece ilk mount'ta

  
  const sortItems = useCallback((arr, sortType) => {
    const sorted = [...arr]; // Orijinal array'i mutate etme
    
    switch (sortType) {
      case "name-asc":
        // A'dan Z'ye alfabetik sıralama
        sorted.sort((a, b) =>
          (a.data?.isim || "").localeCompare(b.data?.isim || "")
        );
        break;
        
      case "name-desc":
        // Z'den A'ya alfabetik sıralama
        sorted.sort((a, b) =>
          (b.data?.isim || "").localeCompare(a.data?.isim || "")
        );
        break;
        
      case "year-desc":
        // En yeni → En eski
        sorted.sort(
          (a, b) => (b.data?.yayin_yili || 0) - (a.data?.yayin_yili || 0)
        );
        break;
        
      case "year-asc":
        // En eski → En yeni
        sorted.sort(
          (a, b) => (a.data?.yayin_yili || 0) - (b.data?.yayin_yili || 0)
        );
        break;
        
      case "rating-desc":
        // En yüksek puan → En düşük puan
        // IMDb veya MAL puanını kullan
        sorted.sort(
          (a, b) =>
            (b.data?.imdb_puani || b.data?.mal_puani || 0) -
            (a.data?.imdb_puani || a.data?.mal_puani || 0)
        );
        break;
        
      case "rating-asc":
        // En düşük puan → En yüksek puan
        sorted.sort(
          (a, b) =>
            (a.data?.imdb_puani || a.data?.mal_puani || 0) -
            (b.data?.imdb_puani || b.data?.mal_puani || 0)
        );
        break;
        
      default:
        // Varsayılan: Sıralama yapma
        break;
    }
    
    return sorted;
  }, []);

  const getItemImageUrl = useCallback((item) => {
    // getImageUrl API fonksiyonunu kullan
    return getImageUrl(item?.image);
  }, []);

  
  const getItemMetadata = useCallback((data) => {
    const parts = [];
    
    if (data.yayin_yili) {
      parts.push(data.yayin_yili);
    }
    
    if (data.imdb_puani) {
      parts.push(`IMDb ${data.imdb_puani}`);
    }
    
    if (data.mal_puani) {
      parts.push(`MAL ${data.mal_puani}`);
    }
    
    return parts.join(" • ");
  }, []);

 
  const filtered = useMemo(() => {
    // 1. Kategori filtresi
    let arr = items.filter(
      (it) => it.category?.toLowerCase() === category?.toLowerCase()
    );

    // 2. Arama filtresi (case-insensitive)
    if (search.trim()) {
      const searchLower = search.trim().toLowerCase();
      arr = arr.filter((it) =>
        (it.data?.isim || "").toLowerCase().includes(searchLower)
      );
    }

    // 3. Sıralama
    arr = sortItems(arr, sort);

    return arr;
  }, [items, category, search, sort, sortItems]);

 
  const hasResults = filtered.length > 0;

 
  const handleSearchChange = useCallback((e) => {
    setSearch(e.target.value);
  }, []);


  const handleSortChange = useCallback((e) => {
    setSort(e.target.value);
  }, []);


  const pageContainerStyles = {
    position: "absolute",
    top: 0,
    left: 0,
    minHeight: "100vh",
    width: "100%",
    color: "#fff",
    background: "linear-gradient(135deg, #0d0d0d, #1a1a2e, #3a1a3b)",
    overflowX: "hidden",
    overflowY: "auto",
  };

  
  const neonBackgroundStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 0,
    pointerEvents: "none",
    
    // Pseudo-elements ile iki adet blur blob
    "&::before, &::after": {
      content: '""',
      position: "absolute",
      width: 500,
      height: 500,
      borderRadius: "50%",
      filter: "blur(200px)",
      opacity: 0.4,
    },
    
    // Sol üst - Pembe blob
    "&::before": {
      top: "-15%",
      left: "-15%",
      background: "radial-gradient(circle, #ff4d8d, transparent 70%)",
    },
    
    // Sağ alt - Mavi blob
    "&::after": {
      bottom: "-15%",
      right: "-15%",
      background: "radial-gradient(circle, #3ec9ff, transparent 70%)",
    },
  };

  
  const searchSortContainerStyles = {
    position: "relative",
    zIndex: 2,
    maxWidth: 1000,
    mx: "auto",
    mt: 6,
    mb: 8,
    px: 4,
    py: 3,
    borderRadius: 4,
    background: "rgba(255,255,255,0.07)",
    backdropFilter: "blur(20px) saturate(180%)",
    display: "flex",
    flexDirection: { xs: "column", sm: "row" },
    alignItems: "center",
    gap: 3,
    boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
  };

  /**
   * searchBoxStyles: Arama kutusu stilleri
   */
  const searchBoxStyles = {
    flex: 1,
    display: "flex",
    alignItems: "center",
    px: 2,
    py: 1.4,
    borderRadius: 3,
    background: "rgba(255,255,255,0.1)",
    transition: "background 0.3s ease",
    
    "&:hover": {
      background: "rgba(255,255,255,0.15)",
    },
  };

  /**
   * sortBoxStyles: Sıralama kutusu stilleri
   */
  const sortBoxStyles = {
    display: "flex",
    alignItems: "center",
    px: 2,
    py: 1.4,
    borderRadius: 3,
    background: "rgba(255,255,255,0.1)",
    transition: "background 0.3s ease",
    
    "&:hover": {
      background: "rgba(255,255,255,0.15)",
    },
  };

  /**
   * gridContainerStyles: Kart grid container stilleri
   */
  const gridContainerStyles = {
    position: "relative",
    zIndex: 2,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 4,
    px: { xs: 3, sm: 6, md: 10, lg: 14 },
    pb: 12,
    maxWidth: "1600px",
    mx: "auto",
  };

  /**
   * getCardStyles: Tek bir kart için stil objesi döndürür
   * 
   * @returns {object} MUI sx prop objesi
   */
  const getCardStyles = () => ({
    position: "relative",
    borderRadius: 4,
    overflow: "hidden",
    textDecoration: "none",
    color: "inherit",
    boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
    transition: "transform 0.4s ease, box-shadow 0.4s ease",
    
    // Hover efekti: Yukarı kalkma ve glow
    "&:hover": {
      transform: "translateY(-10px) scale(1.04)",
      boxShadow: "0 20px 60px rgba(255,77,141,0.5)",
    },
  });

  /**
   * cardImageStyles: Kart görseli stilleri
   */
  const cardImageStyles = {
    width: "100%",
    height: 400,
    objectFit: "cover",
    display: "block",
  };

  /**
   * cardOverlayStyles: Kart overlay (bilgi bölümü) stilleri
   */
  const cardOverlayStyles = {
    position: "absolute",
    bottom: 0,
    width: "100%",
    p: 2.2,
    background: "rgba(0,0,0,0.55)",
    backdropFilter: "blur(8px) saturate(200%)",
    borderTop: "1px solid rgba(255,255,255,0.15)",
  };

  /**
   * emptyStateStyles: Boş durum container stilleri
   */
  const emptyStateStyles = {
    gridColumn: "1 / -1",
    textAlign: "center",
    py: 15,
    color: "#eee",
  };

  
  const renderSearchBox = () => (
    <Box sx={searchBoxStyles}>
      <SearchIcon sx={{ color: "#eee", mr: 1 }} />
      <TextField
        placeholder="Search..."
        variant="standard"
        value={search}
        onChange={handleSearchChange}
        InputProps={{ 
          disableUnderline: true,
          startAdornment: null, // Icon zaten dışarıda
        }}
        sx={{ 
          input: { 
            color: "#fff", 
            fontSize: "1rem",
            "&::placeholder": {
              color: "rgba(255,255,255,0.5)",
            },
          }, 
          flex: 1 
        }}
        aria-label="Ara"
      />
    </Box>
  );

  
  const renderSortBox = () => (
    <Box sx={sortBoxStyles}>
      <SortIcon sx={{ color: "#eee", mr: 1 }} />
      <FormControl variant="standard" sx={{ minWidth: 150 }}>
        <Select
          value={sort}
          onChange={handleSortChange}
          disableUnderline
          sx={{
            color: "#fff",
            fontSize: "0.9rem",
            ".MuiSvgIcon-root": { color: "#fff" },
          }}
          aria-label="Sırala"
        >
          {SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );

 
  const renderCard = (item) => {
    const data = item.data || {};
    const imageUrl = getItemImageUrl(item);
    const metadata = getItemMetadata(data);
    const detailPath = `/${item.category.toLowerCase()}/${item.id}`;

    return (
      <Box
        key={item.id}
        component={Link}
        to={detailPath}
        sx={getCardStyles()}
      >
        {/* Poster Görseli */}
        <Box
          component="img"
          src={imageUrl}
          alt={`${data.isim || "Item"} poster`}
          sx={cardImageStyles}
          loading="lazy" // Lazy loading
        />

        {/* Bilgi Overlay */}
        <Box sx={cardOverlayStyles}>
          {/* Başlık */}
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.2rem",
              lineHeight: 1.3,
              mb: 0.3,
              color: "#fff",
              textShadow: "0 0 12px rgba(0,0,0,0.9)",
            }}
          >
            {data.isim || "—"}
          </Typography>
          
          {/* Metadata (Yıl, Puan) */}
          <Typography
            sx={{
              fontSize: "0.9rem",
              color: "#ddd",
              textShadow: "0 0 6px rgba(0,0,0,0.8)",
            }}
          >
            {metadata}
          </Typography>
        </Box>
      </Box>
    );
  };


  const renderEmptyState = () => (
    <Box sx={emptyStateStyles}>
      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,
          mb: 1,
          background: "linear-gradient(90deg,#ff4d8d,#3ec9ff)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        🔍 No results found
      </Typography>
      <Typography variant="body1" sx={{ color: "#bbb" }}>
        Try adjusting your search or filters.
      </Typography>
    </Box>
  );

 
  const renderContent = () => (
    <Box sx={gridContainerStyles}>
      {hasResults ? (
        filtered.map(renderCard)
      ) : (
        renderEmptyState()
      )}
    </Box>
  );
  if (!category) {
    return null;
  }

  // ==================== MAIN RENDER ====================

  return (
    <Box sx={pageContainerStyles}>
      {/* Neon Floating Background */}
      <Box sx={neonBackgroundStyles} />

      {/* Navigation Bar */}
      <Navbar />

      {/* Search & Sort Controls */}
      <Box sx={searchSortContainerStyles}>
        {renderSearchBox()}
        {renderSortBox()}
      </Box>

      {/* Cards Grid Content */}
      {renderContent()}
    </Box>
  );
}