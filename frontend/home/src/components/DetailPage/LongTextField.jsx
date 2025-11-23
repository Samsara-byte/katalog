// src/components/DetailPage/LongTextField.jsx
import React from "react";
import { Card, CardContent, Typography } from "@mui/material";

export default function LongTextField({ label, value }) {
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
            mb: 3,
            fontSize: "1rem",
            letterSpacing: "-0.01em",
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            color: "#a1a1aa",
            lineHeight: 1.8,
            whiteSpace: "pre-wrap",
            fontSize: "0.95rem",
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}