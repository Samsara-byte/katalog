import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Stack,
  TableSortLabel,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  ImageList,
  ImageListItem,
  Box,
  Typography,
  Badge,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Collections as CollectionsIcon,
  Link as LinkIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import categorySchemas from "../services/categorySchemas";
import { getImageUrl } from "../services/api";

export default function EnhancedTable({
  rows = [],
  onEdit,
  onDelete,
  orderBy,
  orderDir,
  onRequestSort,
  category,
}) {
  const [galleryDialog, setGalleryDialog] = useState({ open: false, images: [] });
  const [relatedDialog, setRelatedDialog] = useState({ open: false, items: [] });

  // ============================================
  // EARLY RETURN - Boş Veri Kontrolü
  // ============================================
  if (!rows || rows.length === 0) {
    return (
      <Paper
        sx={{
          p: 4,
          textAlign: "center",
        }}
      >
        <Typography sx={{ color: "#666" }}>📭 Kayıt bulunamadı.</Typography>
      </Paper>
    );
  }

  // ============================================
  // DYNAMIC COLUMN DETECTION
  // ============================================
  const dynamicKeys = Object.keys(rows[0]).filter(
    (key) =>
      !["id", "category", "created_at", "image", "gallery_images", "related_items"].includes(key)
  );

  // ============================================
  // FIELD LABEL MAPPING
  // ============================================
  const fieldMap = {};
  const fieldsForCategory = categorySchemas[category] || [];
  fieldsForCategory.forEach((field) => {
    fieldMap[field.name] = field.label;
  });

  // ============================================
  // EVENT HANDLERS
  // ============================================
  const handleSort = (field) => {
    if (onRequestSort) {
      onRequestSort(field);
    }
  };

  const openGalleryDialog = (images) => {
    setGalleryDialog({ open: true, images: images || [] });
  };

  const openRelatedDialog = (items) => {
    setRelatedDialog({ open: true, items: items || [] });
  };

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================
  const truncate = (str, n = 25) => {
    if (!str) return "";
    return str.length > n ? str.substring(0, n) + "..." : str;
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <>
      <TableContainer
        component={Paper}
        sx={{
          maxHeight: "70vh",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          borderRadius: 2,
        }}
      >
        <Table stickyHeader>
          {/* ============================================ */}
          {/* TABLE HEADER */}
          {/* ============================================ */}
          <TableHead>
            <TableRow>
              {/* Resim Kolonu */}
              <TableCell
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                Resim
              </TableCell>

              {/* Kategori Kolonu */}
              <TableCell
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                Kategori
              </TableCell>

              {/* Dinamik Kolonlar */}
              {dynamicKeys.map((key) => (
                <TableCell
                  key={key}
                  sortDirection={orderBy === key ? orderDir : false}
                  sx={{
                    fontWeight: 700,
                    bgcolor: "#f5f5f5",
                  }}
                >
                  <TableSortLabel
                    active={orderBy === key}
                    direction={orderBy === key ? orderDir : "asc"}
                    onClick={() => handleSort(key)}
                  >
                    {fieldMap[key] || key}
                  </TableSortLabel>
                </TableCell>
              ))}

              {/* Galeri Kolonu */}
              <TableCell
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                Galeri
              </TableCell>

              {/* İlişkili İçerikler Kolonu */}
              <TableCell
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                🔗 İlişkili
              </TableCell>

              {/* Oluşturulma Tarihi */}
              <TableCell
                sortDirection={orderBy === "created_at" ? orderDir : false}
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                <TableSortLabel
                  active={orderBy === "created_at"}
                  direction={orderBy === "created_at" ? orderDir : "asc"}
                  onClick={() => handleSort("created_at")}
                >
                  Tarih
                </TableSortLabel>
              </TableCell>

              {/* İşlemler */}
              <TableCell
                sx={{
                  fontWeight: 700,
                  bgcolor: "#f5f5f5",
                }}
              >
                ⚙️ İşlemler
              </TableCell>
            </TableRow>
          </TableHead>

          {/* ============================================ */}
          {/* TABLE BODY */}
          {/* ============================================ */}
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                hover
                sx={{
                  "&:hover": {
                    bgcolor: "rgba(0, 0, 0, 0.02)",
                    cursor: "pointer",
                  },
                }}
              >
                {/* RESIM KOLONU */}
                <TableCell>
                  {row.image ? (
                    <img
                      src={getImageUrl(row.image)}
                      alt={row.isim || "İçerik"}
                      style={{
                        maxWidth: 100,
                        maxHeight: 80,
                        borderRadius: 4,
                        objectFit: "cover",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      }}
                      onError={(e) => {
                        e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80'%3E%3Crect fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' fill='%23999'%3EResim Yok%3C/text%3E%3C/svg%3E";
                      }}
                    />
                  ) : (
                    <span style={{ color: "#999" }}>-</span>
                  )}
                </TableCell>

                {/* KATEGORİ KOLONU */}
                <TableCell>
                  <Chip
                    label={row.category}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </TableCell>

                {/* DİNAMİK VERİ KOLONLARI */}
                {dynamicKeys.map((key) => (
                  <TableCell key={key}>
                    {Array.isArray(row[key]) ? (
                      <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 0.5 }}>
                        {row[key].map((val, idx) => (
                          <Chip
                            key={idx}
                            label={val}
                            size="small"
                            color={key === "etiket" ? "primary" : "default"}
                            variant="outlined"
                            sx={{
                              fontSize: "0.75rem",
                              height: "24px",
                            }}
                          />
                        ))}
                      </Stack>
                    ) : (
                      <Tooltip title={row[key] || ""} arrow placement="top">
                        <span style={{ color: "#333" }}>
                          {truncate(String(row[key] || ""))}
                        </span>
                      </Tooltip>
                    )}
                  </TableCell>
                ))}

                {/* GALERİ KOLONU */}
                <TableCell>
                  {row.gallery_images && row.gallery_images.length > 0 ? (
                    <Tooltip title="Galeriyi Görüntüle" arrow>
                      <IconButton
                        size="small"
                        onClick={() => openGalleryDialog(row.gallery_images)}
                        sx={{
                          color: "#1976d2",
                          "&:hover": {
                            bgcolor: "rgba(25, 118, 210, 0.08)",
                          },
                        }}
                      >
                        <Badge badgeContent={row.gallery_images.length} color="primary">
                          <CollectionsIcon fontSize="small" />
                        </Badge>
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <span style={{ color: "#999" }}>-</span>
                  )}
                </TableCell>

                {/* İLİŞKİLİ İÇERİKLER KOLONU */}
                <TableCell>
                  {row.related_items && row.related_items.length > 0 ? (
                    <Tooltip title="İlişkili İçerikleri Görüntüle" arrow>
                      <IconButton
                        size="small"
                        onClick={() => openRelatedDialog(row.related_items)}
                        sx={{
                          color: "#1976d2",
                          "&:hover": {
                            bgcolor: "rgba(25, 118, 210, 0.08)",
                          },
                        }}
                      >
                        <Badge badgeContent={row.related_items.length} color="primary">
                          <LinkIcon fontSize="small" />
                        </Badge>
                      </IconButton>
                    </Tooltip>
                  ) : (
                    <span style={{ color: "#999" }}>-</span>
                  )}
                </TableCell>

                {/* OLUŞTURULMA TARİHİ */}
                <TableCell>
                  <span style={{ color: "#666", fontSize: "0.9rem" }}>
                    {row.created_at
                      ? new Date(row.created_at).toLocaleDateString("tr-TR")
                      : "-"}
                  </span>
                </TableCell>

                {/* İŞLEMLER KOLONU */}
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="Düzenle" arrow>
                      <IconButton
                        onClick={() => onEdit(row)}
                        size="small"
                        sx={{
                          color: "#1976d2",
                          "&:hover": {
                            bgcolor: "rgba(25, 118, 210, 0.08)",
                          },
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Sil" arrow>
                      <IconButton
                        onClick={() => onDelete(row.id)}
                        size="small"
                        sx={{
                          color: "#d32f2f",
                          "&:hover": {
                            bgcolor: "rgba(211, 47, 47, 0.08)",
                          },
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ============================================ */}
      {/* GALLERY DIALOG */}
      {/* ============================================ */}
      <Dialog
        open={galleryDialog.open}
        onClose={() => setGalleryDialog({ open: false, images: [] })}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <CollectionsIcon color="primary" />
            Galeri ({galleryDialog.images.length})
          </Box>
          <IconButton
            onClick={() => setGalleryDialog({ open: false, images: [] })}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <ImageList cols={3} gap={12}>
            {galleryDialog.images.map((img, index) => (
              <ImageListItem
                key={index}
                sx={{
                  borderRadius: 1.5,
                  overflow: "hidden",
                  border: "1px solid #ddd",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: "#1976d2",
                    transform: "scale(1.02)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  },
                }}
              >
                <img
                  src={getImageUrl(img)}
                  alt={`Gallery ${index + 1}`}
                  loading="lazy"
                  style={{ width: "100%", height: 200, objectFit: "cover" }}
                />
              </ImageListItem>
            ))}
          </ImageList>
        </DialogContent>
      </Dialog>

      {/* ============================================ */}
      {/* RELATED ITEMS DIALOG */}
      {/* ============================================ */}
      <Dialog
        open={relatedDialog.open}
        onClose={() => setRelatedDialog({ open: false, items: [] })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LinkIcon color="primary" />
            İlişkili İçerikler ({relatedDialog.items.length})
          </Box>
          <IconButton
            onClick={() => setRelatedDialog({ open: false, items: [] })}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={2}>
            {relatedDialog.items.map((item) => (
              <Box
                key={item.id}
                sx={{
                  display: "flex",
                  gap: 2,
                  p: 2,
                  borderRadius: 1.5,
                  bgcolor: "#f5f5f5",
                  border: "1px solid #e0e0e0",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor: "#1976d2",
                    bgcolor: "#fafafa",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  },
                }}
              >
                <img
                  src={getImageUrl(item.image)}
                  alt={item.title}
                  style={{
                    width: 60,
                    height: 60,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid #ddd",
                  }}
                />
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                    {item.title}
                  </Typography>
                  <Chip
                    label={item.category}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: "0.7rem", mr: 1 }}
                  />
                  {item.rating && (
                    <Chip
                      label={`⭐ ${item.rating}`}
                      size="small"
                      sx={{
                        bgcolor: "rgba(251,191,36,0.15)",
                        color: "#f59e0b",
                        fontSize: "0.7rem",
                        border: "1px solid rgba(251,191,36,0.3)",
                      }}
                    />
                  )}
                </Box>
              </Box>
            ))}
          </Stack>
        </DialogContent>
      </Dialog>
    </>
  );
}