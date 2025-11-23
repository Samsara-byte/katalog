// src/components/DetailPage/ShortFieldsGrid.jsx
import React from "react";
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  Stack,
  Chip,
} from "@mui/material";

const toArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return String(val)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
};

export default function ShortFieldsGrid({ fields, data }) {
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
        <Typography
          variant="h6"
          sx={{
            color: "#fafafa",
            fontWeight: 600,
            mb: 4,
            fontSize: "1rem",
            letterSpacing: "-0.01em",
          }}
        >
          Detaylar
        </Typography>
        <Grid container spacing={3}>
          {fields.map((field) => {
            const value = data[field.name];
            if (!value) return null;

            const asArray =
              Array.isArray(value)
                ? value
                : typeof value === "string"
                ? toArray(value)
                : null;

            return (
              <Grid item xs={12} sm={6} key={field.name}>
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#71717a",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      fontWeight: 600,
                      display: "block",
                      mb: 1.5,
                      fontSize: "0.7rem",
                    }}
                  >
                    {field.label}
                  </Typography>
                  {asArray ? (
                    <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                      {asArray.map((v, i) => (
                        <Chip
                          key={`${field.name}-${i}`}
                          label={v}
                          size="small"
                          sx={{
                            bgcolor: "#27272a",
                            color: "#d4d4d8",
                            border: "1px solid #3f3f46",
                            fontWeight: 500,
                            fontSize: "0.85rem",
                            height: 28,
                            transition: "all 0.2s ease",
                            "&:hover": {
                              bgcolor: "#3f3f46",
                            },
                          }}
                        />
                      ))}
                    </Stack>
                  ) : (
                    <Typography
                      sx={{
                        color: "#e4e4e7",
                        fontWeight: 500,
                        fontSize: "0.95rem",
                      }}
                    >
                      {String(value)}
                    </Typography>
                  )}
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </CardContent>
    </Card>
  );
}