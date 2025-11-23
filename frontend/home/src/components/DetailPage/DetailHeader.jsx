// src/components/DetailPage/DetailHeader.jsx
import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
  Button,
  IconButton,
  Chip,
} from "@mui/material";
import {
  ArrowBack,
  PlayArrow,
  BookmarkBorder,
  Bookmark,
  FavoriteBorder,
  Favorite,
  Share,
  Star,
  CalendarToday,
  Movie,
  CheckCircle,
} from "@mui/icons-material";
import { getImageUrl } from "../../services/api";

export default function DetailHeader({ item, navigate }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const data = item.data || item;
  const imageSrc = getImageUrl(item.image);
  const title = data.isim || data.title || data.ad || "İsimsiz";
  const year = data.yayin_yili || data.yapim_yili || null;
  const status = data.status || data.durum || null;
  const episodes = data.bolum_sayisi || data.sezon_sayisi || data.bolum || null;
  const rating = data.mal_puani || data.imdb_puani || data.puan || null;

  const showWatchButton = ["Anime", "Film", "Dizi"].includes(item.category);

  return (
    <>
      <IconButton
        onClick={() => navigate(-1)}
        sx={{
          mb: 4,
          width: 44,
          height: 44,
          bgcolor: "#18181b",
          color: "#e4e4e7",
          border: "1px solid #27272a",
          transition: "all 0.2s ease",
          "&:hover": {
            bgcolor: "#27272a",
            borderColor: "#3f3f46",
            transform: "translateX(-4px)",
          },
        }}
      >
        <ArrowBack sx={{ fontSize: 20 }} />
      </IconButton>

      <Card
        elevation={0}
        sx={{
          bgcolor: "#18181b",
          borderRadius: 3,
          border: "1px solid #27272a",
          mb: 4,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Grid container>
            <Grid item xs={12} sm={4} md={3}>
              <Box
                sx={{
                  p: { xs: 3, sm: 3 },
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Box
                  component="img"
                  src={imageSrc}
                  alt={title}
                  sx={{
                    width: "100%",
                    maxWidth: 280,
                    minWidth: 150,
                    height: "auto",
                    minHeight: 200,
                    maxHeight: 400,
                    objectFit: "cover",
                    borderRadius: 2,
                    border: "1px solid #27272a",
                  }}
                />
              </Box>
            </Grid>

            <Grid item xs={12} sm={8} md={9}>
              <Box sx={{ p: { xs: 3, md: 4 }, pt: { sm: 4 } }}>
                <Stack spacing={2.5}>
                  <Chip
                    label={item.category}
                    sx={{
                      bgcolor: "#6366f1",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      height: 26,
                      width: "fit-content",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  />

                  <Typography
                    variant="h3"
                    sx={{
                      color: "#fafafa",
                      fontWeight: 800,
                      fontSize: { xs: "1.75rem", sm: "2rem", md: "2.5rem" },
                      lineHeight: 1.2,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {title}
                  </Typography>

                  <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                    {rating && (
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.75,
                          px: 1.5,
                          py: 0.75,
                          borderRadius: 1.5,
                          bgcolor: "#f59e0b",
                          color: "#fff",
                        }}
                      >
                        <Star sx={{ fontSize: 16 }} />
                        <Typography sx={{ fontSize: "0.8rem", fontWeight: 700 }}>
                          {rating}
                        </Typography>
                      </Box>
                    )}
                    {year && (
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.75,
                          px: 1.5,
                          py: 0.75,
                          borderRadius: 1.5,
                          bgcolor: "#8b5cf6",
                          color: "#fff",
                        }}
                      >
                        <CalendarToday sx={{ fontSize: 14 }} />
                        <Typography sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                          {year}
                        </Typography>
                      </Box>
                    )}
                    {episodes && (
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.75,
                          px: 1.5,
                          py: 0.75,
                          borderRadius: 1.5,
                          bgcolor: "#ec4899",
                          color: "#fff",
                        }}
                      >
                        <Movie sx={{ fontSize: 16 }} />
                        <Typography sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                          {episodes} Bölüm
                        </Typography>
                      </Box>
                    )}
                    {status && (
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.75,
                          px: 1.5,
                          py: 0.75,
                          borderRadius: 1.5,
                          bgcolor: "#10b981",
                          color: "#fff",
                        }}
                      >
                        <CheckCircle sx={{ fontSize: 16 }} />
                        <Typography sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                          {status}
                        </Typography>
                      </Box>
                    )}
                  </Stack>

                  <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ pt: 1 }}>
                    {showWatchButton && (
                      <Button
                        variant="contained"
                        startIcon={<PlayArrow />}
                        sx={{
                          bgcolor: "#fafafa",
                          color: "#09090b",
                          fontWeight: 700,
                          px: 3.5,
                          py: 1.2,
                          fontSize: "0.95rem",
                          textTransform: "none",
                          borderRadius: 2,
                          boxShadow: "none",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            bgcolor: "#e4e4e7",
                            boxShadow: "none",
                            transform: "translateY(-2px)",
                          },
                        }}
                      >
                        İzle
                      </Button>
                    )}

                    <Button
                      variant="outlined"
                      startIcon={isBookmarked ? <Bookmark /> : <BookmarkBorder />}
                      onClick={() => setIsBookmarked(!isBookmarked)}
                      sx={{
                        borderColor: "#3f3f46",
                        color: isBookmarked ? "#fafafa" : "#a1a1aa",
                        fontWeight: 600,
                        px: 2.5,
                        py: 1.2,
                        fontSize: "0.95rem",
                        textTransform: "none",
                        borderRadius: 2,
                        bgcolor: isBookmarked ? "#27272a" : "transparent",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          borderColor: "#52525b",
                          bgcolor: "#27272a",
                          color: "#fafafa",
                        },
                      }}
                    >
                      Listem
                    </Button>

                    <IconButton
                      onClick={() => setIsFavorite(!isFavorite)}
                      sx={{
                        bgcolor: isFavorite ? "#27272a" : "transparent",
                        color: isFavorite ? "#ef4444" : "#a1a1aa",
                        border: "1px solid #3f3f46",
                        width: 44,
                        height: 44,
                        transition: "all 0.2s ease",
                        "&:hover": {
                          bgcolor: "#27272a",
                          borderColor: "#52525b",
                        },
                      }}
                    >
                      {isFavorite ? <Favorite /> : <FavoriteBorder />}
                    </IconButton>

                    <IconButton
                      sx={{
                        bgcolor: "transparent",
                        color: "#a1a1aa",
                        border: "1px solid #3f3f46",
                        width: 44,
                        height: 44,
                        transition: "all 0.2s ease",
                        "&:hover": {
                          bgcolor: "#27272a",
                          borderColor: "#52525b",
                          color: "#fafafa",
                        },
                      }}
                    >
                      <Share />
                    </IconButton>
                  </Stack>
                </Stack>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
}