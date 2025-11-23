import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  CssBaseline,
  CircularProgress,
  Box,
  Paper,
  Fab,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Checkbox,
  ListItemText,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Grid,
  Divider,
  Chip,
  Stack,
  Tooltip,
  Grow,
  Fade,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";

import EnhancedTable from "../components/EnhancedTable";
import ItemForm from "../components/ItemForm";
import categorySchemas from "../services/categorySchemas";

import {
  getItemsByCategory,
  getItemById,
  deleteItem,
  transformItemForDisplay,
} from "../services/api";


export default function CategoryAdminPage() {
  const { category } = useParams();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [search, setSearch] = useState("");
  const [filterField, setFilterField] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [orderBy, setOrderBy] = useState("");
  const [orderDir, setOrderDir] = useState("asc");

  const selectedCategory = category;
  const fieldsForCategory = categorySchemas[selectedCategory] || [];
  const totalCount = items.length;
  const fieldsCount = fieldsForCategory.length;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getItemsByCategory(selectedCategory);
      const transformed = data.map(transformItemForDisplay);
      setItems(transformed);
    } catch (err) {
      console.error("Öğeler yüklenirken hata:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSave = async (item) => {
    try {
      // Liste güncelleniyor
      await fetchItems();
      
      // Form kapatılıyor
      setOpenForm(false);
      setEditingItem(null);
      
    } catch (err) {
      console.error("❌ Kaydetme hatası:", err);
      alert("Öğe kaydedilirken hata oluştu: " + err.message);
    }
  };

  const handleEdit = async (item) => {
    try {
      
      const freshItemData = await getItemById(item.id);
      const transformedItem = transformItemForDisplay(freshItemData);
    
      setEditingItem(transformedItem);
      setOpenForm(true);
      
    } catch (err) {
      console.error("❌ Error fetching item details:", err);
      setEditingItem(item);
      setOpenForm(true);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Bu öğeyi ve bağlı resmini silmek istediğinize emin misiniz?"
    );
    
    if (!confirmed) return;

    try {
      await deleteItem(id);
      setItems((prevItems) => prevItems.filter((i) => i.id !== id));
      alert("Öğe başarıyla silindi.");
    } catch (err) {
      console.error("Silme hatası:", err);
      alert("Öğe silinirken bir hata oluştu: " + err.message);
    }
  };

  const displayedItems = useMemo(() => {
    let data = [...items];

    if (search) {
      data = data.filter((row) =>
        Object.values(row).some((val) =>
          val && val.toString().toLowerCase().includes(search.toLowerCase())
        )
      );
    }

    if (filterField && filterValue && (Array.isArray(filterValue) ? filterValue.length > 0 : true)) {
      data = data.filter((row) => {
        const rowVal = row[filterField];
        
        if (!rowVal) return false;
        
        if (Array.isArray(rowVal)) {
          if (Array.isArray(filterValue)) {
            return filterValue.every(v => rowVal.includes(v));
          }
          return rowVal.includes(filterValue);
        } 
        else {
          if (Array.isArray(filterValue)) {
            return filterValue.includes(rowVal);
          }
          return rowVal === filterValue;
        }
      });
    }

    if (orderBy) {
      data.sort((a, b) => {
        const valA = a[orderBy] || "";
        const valB = b[orderBy] || "";
        
        if (valA < valB) return orderDir === "asc" ? -1 : 1;
        if (valA > valB) return orderDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [items, search, filterField, filterValue, orderBy, orderDir]);

  const handleSortRequest = useCallback((field) => {
    const isAsc = orderBy === field && orderDir === "asc";
    setOrderBy(field);
    setOrderDir(isAsc ? "desc" : "asc");
  }, [orderBy, orderDir]);

  const handleFilterFieldChange = useCallback((newField) => {
    setFilterField(newField);
    
    if (newField) {
      const fieldDef = fieldsForCategory.find(f => f.name === newField);
      setFilterValue(fieldDef?.multiple ? [] : "");
    } else {
      setFilterValue("");
    }
  }, [fieldsForCategory]);

  const getFilterOptions = useCallback(() => {
    if (!filterField) return [];
    
    const options = [...new Set(items.flatMap(i => {
      const val = i[filterField];
      if (!val) return [];
      return Array.isArray(val) ? val : [val];
    }))];
    
    return options;
  }, [items, filterField]);

  const renderFilterValueSelect = () => {
    if (!filterField) return null;

    const fieldDef = fieldsForCategory.find(f => f.name === filterField);
    const options = getFilterOptions();

    return (
      <Grid item xs={12} sm={12} md={5} sx={{ minWidth: 200 }}>
        <FormControl fullWidth size="small">
          <InputLabel>{fieldDef?.label || "Değer"}</InputLabel>
          <Select
            multiple={fieldDef?.multiple || false}
            value={filterValue || (fieldDef?.multiple ? [] : "")}
            onChange={(e) => setFilterValue(e.target.value)}
            renderValue={(selected) => {
              if (!selected || (Array.isArray(selected) && selected.length === 0)) {
                return "(Hepsi)";
              }
              return Array.isArray(selected) ? selected.join(", ") : selected;
            }}
            sx={{ borderRadius: 3 }}
            MenuProps={{
              PaperProps: {
                sx: {
                  minWidth: 240,
                  maxHeight: 320,
                  borderRadius: 2,
                  boxShadow: "0 14px 26px rgba(0,0,0,0.12)",
                },
              },
            }}
          >
            {options.map((val) => (
              <MenuItem key={val} value={val}>
                {fieldDef?.multiple && (
                  <Checkbox checked={(filterValue || []).includes(val)} />
                )}
                <ListItemText primary={val} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    );
  };

  return (
    <>
      <CssBaseline />

      <Box sx={{
        minHeight: "100vh",
        position: "relative",
        background: "linear-gradient(135deg, #eef2f7 0%, #e6ecff 100%)",
      }}>
        
        <Box sx={{
          position: "absolute",
          top: -80,
          right: -80,
          width: 240,
          height: 240,
          borderRadius: "50%",
          filter: "blur(70px)",
          opacity: 0.45,
          background: "radial-gradient(circle at 30% 30%, #7c4dff, transparent 60%)",
          pointerEvents: "none",
        }} />
        
        <Box sx={{
          position: "absolute",
          bottom: -100,
          left: -60,
          width: 280,
          height: 280,
          borderRadius: "50%",
          filter: "blur(80px)",
          opacity: 0.4,
          background: "radial-gradient(circle at 70% 70%, #00bcd4, transparent 60%)",
          pointerEvents: "none",
        }} />

        <AppBar
          position="static"
          sx={{
            background: "linear-gradient(135deg, #6a11cb, #2575fc)",
            boxShadow: "0 10px 30px rgba(37,117,252,0.35)",
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
          }}
        >
          <Toolbar sx={{ justifyContent: "space-between" }}>
            <Button
              color="inherit"
              startIcon={<HomeIcon />}
              onClick={() => navigate("/")}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Kategoriler
            </Button>

            <Typography
              variant="h6"
              sx={{
                flexGrow: 1,
                textAlign: "center",
                textTransform: "capitalize",
                fontWeight: 800,
                letterSpacing: 0.3,
              }}
            >
              {selectedCategory}
            </Typography>

            <Tooltip title="Yönetim Anasayfa" arrow>
              <Button
                variant="contained"
                sx={{
                  background: "linear-gradient(90deg, #ff6b6b, #d32f2f)",
                  fontWeight: 700,
                  borderRadius: "14px",
                  textTransform: "none",
                  px: 3,
                  py: 1,
                  boxShadow: "0 6px 26px rgba(255,0,100,0.45)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    background: "linear-gradient(90deg, #d32f2f, #b71c1c)",
                    transform: "translateY(-1px) scale(1.03)",
                    boxShadow: "0 10px 30px rgba(255,0,100,0.55)",
                  },
                }}
                onClick={() => (window.location.href = "http://localhost:3000")}
              >
                Admin
              </Button>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Container sx={{ mt: 4, pb: 8, position: "relative", zIndex: 1 }}>
          
          <Grow in timeout={450}>
            <Card
              sx={{
                p: 2,
                mb: 3,
                borderRadius: 4,
                background: "linear-gradient(180deg, rgba(255,255,255,0.92), rgba(255,255,255,0.86))",
                backdropFilter: "blur(12px)",
                boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
                border: "1px solid transparent",
                backgroundImage:
                  "linear-gradient(#ffffff,#ffffff) padding-box, linear-gradient(135deg, rgba(106,17,203,0.5), rgba(37,117,252,0.45)) border-box",
              }}
            >
              <CardContent>
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={800} sx={{ letterSpacing: 0.4 }}>
                    🔎 Arama & Filtreleme
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Chip label={`Öğe: ${totalCount}`} size="small" />
                    <Chip label={`Alan: ${fieldsCount}`} size="small" variant="outlined" />
                  </Stack>
                </Stack>
                
                <Divider sx={{ mb: 2 }} />

                <Grid container spacing={2} alignItems="center">
                  
                  <Grid item xs={12} sm={6} md={4} sx={{ minWidth: 180 }}>
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Ara..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchIcon />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: 3,
                          transition: "box-shadow .2s ease, transform .15s ease",
                          "&:hover": { 
                            boxShadow: "0 0 0 4px rgba(37,117,252,0.10)" 
                          },
                          "&.Mui-focused": { 
                            boxShadow: "0 0 0 4px rgba(106,17,203,0.12)", 
                            transform: "translateY(-1px)" 
                          },
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={3} sx={{ minWidth: 180 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Filtre alanı</InputLabel>
                      <Select
                        value={filterField}
                        label="Filtre alanı"
                        onChange={(e) => handleFilterFieldChange(e.target.value)}
                        sx={{ borderRadius: 3 }}
                        MenuProps={{
                          PaperProps: {
                            sx: {
                              minWidth: 220,
                              maxHeight: 320,
                              borderRadius: 2,
                              boxShadow: "0 14px 26px rgba(0,0,0,0.12)",
                            },
                          },
                        }}
                      >
                        <MenuItem value="">(Hepsi)</MenuItem>
                        {fieldsForCategory.map((field) => (
                          <MenuItem key={field.name} value={field.name}>
                            {field.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  {renderFilterValueSelect()}
                </Grid>
              </CardContent>
            </Card>
          </Grow>

          {loading ? (
            <Box textAlign="center" mt={5}>
              <CircularProgress thickness={5} size={56} />
              <Typography variant="body2" color="text.secondary" mt={2}>
                Yükleniyor...
              </Typography>
            </Box>
          ) : (
            <Fade in timeout={400}>
              <Paper
                sx={{
                  p: 3,
                  borderRadius: 4,
                  backgroundColor: "#fff",
                  boxShadow: "0 18px 42px rgba(0,0,0,0.10)",
                  transition: "box-shadow .25s ease, transform .2s ease",
                  "&:hover": { 
                    boxShadow: "0 22px 52px rgba(0,0,0,0.14)", 
                    transform: "translateY(-1px)" 
                  },
                }}
              >
                <EnhancedTable
                  rows={displayedItems}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  category={selectedCategory}
                  orderBy={orderBy}
                  orderDir={orderDir}
                  onRequestSort={handleSortRequest}
                />
              </Paper>
            </Fade>
          )}

          <Tooltip title="Yeni öğe ekle" placement="left" arrow>
            <Fab
              color="secondary"
              aria-label="add"
              sx={{
                position: "fixed",
                bottom: 32,
                right: 32,
                boxShadow: "0 16px 36px rgba(0,0,0,0.25)",
                background: "linear-gradient(135deg, #6a11cb, #2575fc)",
                "&:hover": {
                  background: "linear-gradient(135deg, #5b0db3, #1f63db)",
                },
                transform: "translateZ(0)",
                transition: "transform .15s ease, box-shadow .2s ease",
                "&:active": { transform: "scale(0.98)" },
              }}
              onClick={() => setOpenForm(true)}
            >
              <AddIcon />
            </Fab>
          </Tooltip>

          <ItemForm
            open={openForm}
            onClose={() => { 
              setOpenForm(false); 
              setEditingItem(null); 
            }}
            onSave={handleSave}
            initialData={editingItem}
            categories={[selectedCategory]}
            fields={fieldsForCategory}
          />
        </Container>
      </Box>
    </>
  );
}