// src/components/DetailPage/GallerySection.jsx
import React from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  ImageList,
  ImageListItem,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Collections, KeyboardArrowRight } from "@mui/icons-material";
import { getImageUrl } from "../../services/api";

export default function GallerySection({ images }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: "#18181b",
        borderRadius: 3,
        border: "1px solid #27272a",
        transition: "all 0.2s ease",
        "&:hover": {
          borderColor: "#3f3f46",
        },
      }}
    >
      <CardContent sx={{ p: { xs: 4, md: 5 } }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 4,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Collections sx={{ color: "#a1a1aa", fontSize: 22 }} />
            <Typography
              variant="h6"
              sx={{
                color: "#fafafa",
                fontWeight: 600,
                fontSize: "1rem",
                letterSpacing: "-0.01em",
              }}
            >
              Galeri
            </Typography>
            <Typography
              sx={{
                color: "#71717a",
                fontSize: "0.9rem",
                fontWeight: 500,
              }}
            >
              ({images.length})
            </Typography>
          </Box>
          <Button
            endIcon={<KeyboardArrowRight />}
            sx={{
              color: "#a1a1aa",
              textTransform: "none",
              fontWeight: 500,
              fontSize: "0.9rem",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: "#27272a",
                color: "#fafafa",
              },
            }}
          >
            Tümünü Gör
          </Button>
        </Box>
        <ImageList
          cols={isMobile ? 2 : 3}
          gap={16}
          sx={{ overflow: "hidden", m: 0 }}
        >
          {images.map((img, index) => {
            const imageUrl = getImageUrl(img);
            console.log(`🖼️ Image ${index}:`, img, "-> URL:", imageUrl);
            return (
              <ImageListItem
                key={index}
                sx={{
                  overflow: "hidden",
                  borderRadius: 2,
                  cursor: "pointer",
                  border: "1px solid #27272a",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor: "#52525b",
                    transform: "translateY(-4px)",
                    "& img": { 
                      transform: "scale(1.05)",
                    },
                  },
                }}
              >
                <Box
                  component="img"
                  src={imageUrl}
                  alt={`Galeri ${index + 1}`}
                  loading="lazy"
                  sx={{
                    width: "100%",
                    height: 200,
                    objectFit: "cover",
                    transition: "transform 0.2s ease",
                  }}
                  onError={(e) => {
                    console.error("❌ Failed to load image:", imageUrl);
                    e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80'%3E%3Crect fill='%2318181b'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%23a1a1aa'%3EResim Yok%3C/text%3E%3C/svg%3E";
                  }}
                  onLoad={() => {
                    console.log("✅ Image loaded successfully:", imageUrl);
                  }}
                />
              </ImageListItem>
            );
          })}
        </ImageList>
      </CardContent>
    </Card>
  );
}