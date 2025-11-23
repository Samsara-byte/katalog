// src/pages/DetailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Container, CircularProgress, Typography, Fade } from "@mui/material";
import Navbar from "../components/Navbar";
import { getItemById } from "../services/api";
import DetailHeader from "../components/DetailPage/DetailHeader";
import DetailContent from "../components/DetailPage/DetailContent";

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        
        const rawData = await getItemById(id);
       const transformedItem = {
          ...(rawData.data || {}),
          id: rawData.id,
          category: rawData.category,
          image: rawData.image_path || rawData.image,
          created_at: rawData.created_at,
          gallery_images: rawData.gallery_images || [],
          related_items: rawData.related_items || [],
        };

     
        setItem(transformedItem);
      } catch (err) {
        console.error("❌ Error fetching item:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#09090b",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress 
            sx={{ 
              color: "#71717a",
              mb: 2,
            }} 
            size={50} 
            thickness={4}
          />
          <Typography sx={{ color: "#a1a1aa", fontWeight: 500 }}>
            Yükleniyor...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (!item) {
    return (
      <Box sx={{ 
        position: "fixed", 
        inset: 0, 
        bgcolor: "#09090b"
      }}>
        <Navbar />
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "calc(100vh - 64px)",
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <Typography variant="h5" sx={{ 
              color: "#fafafa", 
              fontWeight: 700,
              mb: 1,
            }}>
              İçerik bulunamadı
            </Typography>
            <Typography sx={{ color: "#71717a" }}>
              Aradığınız içerik mevcut değil veya kaldırılmış olabilir.
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        bgcolor: "#09090b",
        overflow: "auto",
        "&::-webkit-scrollbar": { width: "8px" },
        "&::-webkit-scrollbar-track": { 
          bgcolor: "#18181b",
        },
        "&::-webkit-scrollbar-thumb": {
          bgcolor: "#27272a",
          borderRadius: "4px",
          "&:hover": { 
            bgcolor: "#3f3f46",
          },
        },
      }}
    >
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 5, position: "relative" }}>
        <Fade in timeout={400}>
          <Box>
            <DetailHeader item={item} navigate={navigate} />
            <DetailContent item={item} />
          </Box>
        </Fade>
      </Container>
    </Box>
  );
}