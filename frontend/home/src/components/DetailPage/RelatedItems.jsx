// src/components/DetailPage/RelatedItems.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Button,
  Grid,
} from "@mui/material";
import { KeyboardArrowRight, Star } from "@mui/icons-material";
import { getImageUrl } from "../../services/api";

export default function RelatedItems({ items }) {
  const navigate = useNavigate();

 
  if (!items || items.length === 0) {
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
          <Box>
            <Typography
              variant="h6"
              sx={{
                color: "#fafafa",
                fontWeight: 600,
                fontSize: "1rem",
                letterSpacing: "-0.01em",
              }}
            >
              Benzer İçerikler
            </Typography>
            <Typography
              sx={{
                color: "#71717a",
                fontSize: "0.85rem",
                mt: 0.5,
              }}
            >
              {items.length} içerik bulundu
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
        <Grid container spacing={3}>
          {items.map((relatedItem) => {
            const imageUrl = getImageUrl(relatedItem.image);
            return (
              <Grid item xs={6} sm={4} md={3} key={relatedItem.id}>
                <Card
                  elevation={0}
                  sx={{
                    bgcolor: "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      "& .related-img": { 
                        borderColor: "#52525b",
                      },
                      "& .related-img img": { 
                        transform: "scale(1.05)",
                      },
                    },
                  }}
                  onClick={() => {
                    navigate(`/detail/${relatedItem.id}`);
                  }}
                >
                  <Box
                    className="related-img"
                    sx={{
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "1px solid #27272a",
                      transition: "all 0.2s ease",
                      mb: 2,
                    }}
                  >
                    <Box
                      component="img"
                      src={imageUrl}
                      alt={relatedItem.title}
                      sx={{
                        width: "100%",
                        height: 220,
                        objectFit: "cover",
                        transition: "transform 0.2s ease",
                      }}
                      onError={(e) => {
                        console.error("❌ Failed to load related item image:", imageUrl);
                        e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80'%3E%3Crect fill='%2318181b'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%23a1a1aa'%3EResim Yok%3C/text%3E%3C/svg%3E";
                      }}
                      onLoad={() => {
                      }}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#fafafa",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      mb: 0.5,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {relatedItem.title}
                  </Typography>
                  {relatedItem.rating && (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Star sx={{ fontSize: 16, color: "#fbbf24" }} />
                      <Typography
                        variant="caption"
                        sx={{ 
                          color: "#a1a1aa", 
                          fontWeight: 500,
                          fontSize: "0.85rem",
                        }}
                      >
                        {relatedItem.rating}
                      </Typography>
                    </Box>
                  )}
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </CardContent>
    </Card>
  );
}