// src/components/DetailPage/DetailContent.jsx
import React from "react";
import { Stack } from "@mui/material";
import CategorySchemas from "../../services/CategorySchemas"; // FIXED: Capital C and S
import LongTextField from "./LongTextField";
import ShortFieldsGrid from "./ShortFieldsGrid";
import GallerySection from "./GallerySection";
import RelatedItems from "./RelatedItems";

export default function DetailContent({ item }) {
  const schema = CategorySchemas[item.category] || []; // Using CategorySchemas
  
  // Filter fields by type
  const longTextFields = schema.filter((f) => f.type === "textarea");
  const shortFields = schema.filter((f) => f.type !== "textarea");
  
  // Get gallery images and related items
  const galleryImages = item.gallery_images || [];
  const relatedItems = item.related_items || [];
  
  // Extract data fields (exclude system fields)
  const { 
    id, 
    category, 
    image, 
    created_at, 
    gallery_images: _gallery, 
    related_items: _related, 
    ...data 
  } = item;
  
  return (
    <Stack spacing={3}>
      {/* Long text fields (textarea) */}
      {longTextFields.map((field) => {
        const val = data[field.name];
        if (!val) return null;
        return <LongTextField key={field.name} label={field.label} value={val} />;
      })}

      {/* Gallery Section */}
      {galleryImages.length > 0 && (
        <GallerySection images={galleryImages} />
      )}

      {/* Short fields grid */}
      {shortFields.length > 0 && (
        <ShortFieldsGrid fields={shortFields} data={data} />
      )}

      {/* Related Items Section */}
      {relatedItems.length > 0 && (
        <RelatedItems items={relatedItems} />
      )}
    </Stack>
  );
}