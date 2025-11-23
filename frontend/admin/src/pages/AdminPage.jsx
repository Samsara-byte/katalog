import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
} from '@mui/material';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';
import BookIcon from '@mui/icons-material/Book';
import LocalMoviesIcon from '@mui/icons-material/LocalMovies';
import TvIcon from '@mui/icons-material/Tv';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';


const categories = [
  { name: 'Anime', icon: <MovieFilterIcon />, color: '#e94560' },
  { name: 'Manga', icon: <BookIcon />, color: '#533483' },
  { name: 'Film', icon: <LocalMoviesIcon />, color: '#fbbf24' },
  { name: 'Dizi', icon: <TvIcon />, color: '#6ee7b7' },
  { name: 'Kitap', icon: <MenuBookIcon />, color: '#60a5fa' },
  { name: 'Novel', icon: <MenuOpenIcon />, color: '#c084fc' },
];


export default function AdminPage() {
  const navigate = useNavigate();

  
  const handleCategoryClick = (categoryName) => {
    navigate(`/admin/${categoryName}`);
  };

  
  const handleKeyDown = (e, categoryName) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCategoryClick(categoryName);
    }
  };

  
  const renderCategoryCard = ({ name, icon, color }) => (
    <Grid item xs={12} sm={6} md={4} key={name}>
      <Paper
        elevation={0}
        onClick={() => handleCategoryClick(name)}
        onKeyDown={(e) => handleKeyDown(e, name)}
        role="button"
        tabIndex={0}
        aria-label={`${name} kategorisini yönet`}
        sx={{
          position: 'relative',
          p: 4,
          height: 180,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          cursor: 'pointer',
          borderRadius: 3,
          // Glassmorphism efekti
          background: 'linear-gradient(135deg, rgba(30,30,46,0.8), rgba(22,33,62,0.8))',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(233,69,96,0.1)',
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          
          // Hover efektleri
          '&:hover': {
            transform: 'translateY(-8px) scale(1.02)',
            borderColor: color,
            boxShadow: `0 12px 40px ${color}40`,
            
            // İkon animasyonu
            '& .category-icon': {
              transform: 'scale(1.15) rotate(5deg)',
              filter: `drop-shadow(0 0 20px ${color})`,
            },
            
            // Yazı renk değişimi
            '& .category-name': {
              color: color,
            },
          },
          
          // Üst çizgi efekti
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: `linear-gradient(90deg, ${color}, transparent)`,
            opacity: 0,
            transition: 'opacity 0.3s ease',
          },
          
          // Hover'da üst çizgiyi göster
          '&:hover::before': {
            opacity: 1,
          },
        }}
      >
        {/* Kategori İkonu */}
        <Box
          className="category-icon"
          sx={{
            mb: 2,
            color: '#e0e0e0',
            transition: 'all 0.3s ease',
            '& svg': {
              fontSize: 56,
            },
          }}
        >
          {icon}
        </Box>
        
        {/* Kategori Adı */}
        <Typography
          className="category-name"
          variant="h6"
          sx={{
            fontWeight: 700,
            color: '#e0e0e0',
            letterSpacing: 1,
            transition: 'color 0.3s ease',
          }}
        >
          {name}
        </Typography>
      </Paper>
    </Grid>
  );

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        // Gradient arka plan
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f1419 100%)',
        overflow: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        
        // Özel scrollbar tasarımı
        '&::-webkit-scrollbar': {
          width: '10px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(0,0,0,0.3)',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'linear-gradient(180deg, #e94560, #533483)',
          borderRadius: '5px',
          '&:hover': {
            background: 'linear-gradient(180deg, #ff6b81, #6c5ce7)',
          },
        },
      }}
    >
      {/* 
        Animasyonlu Arka Plan Efekti
        İki radial gradient kullanarak dinamik bir arka plan yaratır
      */}
      <Box
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none', // Mouse eventlerini engelleme
          
          // Üst sağ gradient
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-50%',
            right: '-50%',
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle, rgba(233,69,96,0.08) 0%, transparent 70%)',
            animation: 'pulse 15s ease-in-out infinite',
          },
          
          // Alt sol gradient
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: '-50%',
            left: '-50%',
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle, rgba(83,52,131,0.08) 0%, transparent 70%)',
            animation: 'pulse 20s ease-in-out infinite reverse',
          },
          
          // Pulse animasyon tanımı
          '@keyframes pulse': {
            '0%, 100%': { opacity: 0.3, transform: 'scale(1)' },
            '50%': { opacity: 0.5, transform: 'scale(1.1)' },
          },
        }}
      />

      {/* Ana İçerik Container */}
      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, py: 6 }}>
        
        {/* Sayfa Başlığı */}
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              mb: 2,
              // Gradient metin efekti
              background: 'linear-gradient(135deg, #e94560, #533483)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              fontSize: { xs: '2.5rem', md: '3.5rem' },
            }}
          >
            Admin Paneli
          </Typography>
          
          <Typography
            variant="h6"
            sx={{
              color: '#a0a0b0',
              fontWeight: 400,
              fontSize: { xs: '1rem', md: '1.25rem' },
            }}
          >
            Yönetmek istediğiniz kategoriyi seçin
          </Typography>
        </Box>

        {/* Kategori Kartları Grid */}
        <Grid container spacing={3} justifyContent="center">
          {categories.map(renderCategoryCard)}
        </Grid>

        {/* Bilgilendirme Footer */}
        <Box
          sx={{
            mt: 8,
            p: 3,
            textAlign: 'center',
            borderRadius: 3,
            // Glassmorphism efekti
            background: 'linear-gradient(135deg, rgba(30,30,46,0.6), rgba(22,33,62,0.6))',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(233,69,96,0.1)',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: '#a0a0b0',
              fontSize: '0.9rem',
            }}
          >
            💡 İpucu: Her kategoriye tıklayarak içerikleri yönetebilirsiniz
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}