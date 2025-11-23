package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"

	_ "github.com/go-sql-driver/mysql"
	"github.com/gorilla/mux"
)

var db *sql.DB

type Item struct {
	ID            int64         `json:"id"`
	Category      string        `json:"category"`
	Data          interface{}   `json:"data"`
	ImagePath     string        `json:"image"`
	CreatedAt     string        `json:"created_at"`
	GalleryImages []string      `json:"gallery_images,omitempty"`
	RelatedItems  []RelatedItem `json:"related_items,omitempty"`
}

type RelatedItem struct {
	ID       int64  `json:"id"`
	Title    string `json:"title"`
	Image    string `json:"image"`
	Rating   string `json:"rating"`
	Category string `json:"category"`
}

func main() {
	var err error
	db, err = sql.Open("mysql", "root:@tcp(localhost:3306)/katalog")
	if err != nil {
		log.Fatal("DB connection error: ", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatal("DB ping failed: ", err)
	}
	fmt.Println("✅ Connected to MySQL database 'katalog'")

	router := mux.NewRouter()
	router.Use(corsMiddleware)

	// CRUD endpoints
	router.HandleFunc("/items", getItems).Methods("GET")
	router.HandleFunc("/items", createItem).Methods("POST")
	router.HandleFunc("/items/{id}", getItem).Methods("GET")
	router.HandleFunc("/items/{id}", updateItem).Methods("PUT")
	router.HandleFunc("/items/{id}", deleteItem).Methods("DELETE")

	// Gallery endpoints
	router.HandleFunc("/items/{id}/gallery", getGalleryImages).Methods("GET", "OPTIONS")
	router.HandleFunc("/items/{id}/gallery", addGalleryImage).Methods("POST", "OPTIONS")
	router.HandleFunc("/gallery/{galleryId}", deleteGalleryImage).Methods("DELETE", "OPTIONS")

	// Related items endpoints
	router.HandleFunc("/items/{id}/related", getRelatedItems).Methods("GET", "OPTIONS")
	router.HandleFunc("/items/{id}/related", addRelatedItem).Methods("POST", "OPTIONS")
	router.HandleFunc("/items/{id}/related/{relatedId}", removeRelatedItem).Methods("DELETE", "OPTIONS")

	// Image upload
	router.HandleFunc("/upload", uploadImage).Methods("POST")
	router.HandleFunc("/delete-image", deleteImage).Methods("POST")

	// Serve uploaded images
	router.PathPrefix("/uploads/").Handler(http.StripPrefix("/uploads/", http.FileServer(http.Dir("uploads"))))

	router.PathPrefix("/").HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Credentials", "true")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.WriteHeader(http.StatusOK)
	}).Methods("OPTIONS")

	fmt.Println("✅ Server running at http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", router))
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin == "http://localhost:3000" || origin == "http://localhost:3001" {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
			w.Header().Set("Access-Control-Allow-Credentials", "true")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

// ---------------------- GET /items ----------------------
func getItems(w http.ResponseWriter, r *http.Request) {
	rows, err := db.Query("SELECT id, category, data, image_path, created_at FROM items ORDER BY created_at DESC")
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}
	defer rows.Close()

	var items []Item
	for rows.Next() {
		var it Item
		var rawData []byte
		if err := rows.Scan(&it.ID, &it.Category, &rawData, &it.ImagePath, &it.CreatedAt); err != nil {
			http.Error(w, err.Error(), 500)
			return
		}
		if err := json.Unmarshal(rawData, &it.Data); err != nil {
			it.Data = nil
		}

		galleryRows, err := db.Query("SELECT image_path FROM gallery_images WHERE item_id=? ORDER BY display_order", it.ID)
		if err == nil {
			defer galleryRows.Close()
			for galleryRows.Next() {
				var imgPath string
				if err := galleryRows.Scan(&imgPath); err == nil {
					it.GalleryImages = append(it.GalleryImages, imgPath)
				}
			}
		}

		it.RelatedItems = []RelatedItem{}

		relatedRows, err := db.Query(`
			SELECT i.id, i.data, i.image_path, i.category 
			FROM items i
			INNER JOIN related_items r ON i.id = r.related_item_id
			WHERE r.item_id = ?
			ORDER BY r.id
		`, it.ID)

		if err == nil {
			defer relatedRows.Close()

			for relatedRows.Next() {
				var rel RelatedItem
				var rawRelData []byte

				if err := relatedRows.Scan(&rel.ID, &rawRelData, &rel.Image, &rel.Category); err == nil {
					var relData map[string]interface{}
					if err := json.Unmarshal(rawRelData, &relData); err == nil {
						if title, ok := relData["isim"].(string); ok {
							rel.Title = title
						}
						if rating, ok := relData["mal_puani"].(string); ok {
							rel.Rating = rating
						} else if rating, ok := relData["imdb_puani"].(string); ok {
							rel.Rating = rating
						}
					}
					it.RelatedItems = append(it.RelatedItems, rel)
				}
			}
		}

		items = append(items, it)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(items)
}

// ---------------------- GET /items/{id} ----------------------
func getItem(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var it Item
	var rawData []byte
	err = db.QueryRow("SELECT id, category, data, image_path, created_at FROM items WHERE id=?", id).
		Scan(&it.ID, &it.Category, &rawData, &it.ImagePath, &it.CreatedAt)
	if err != nil {
		http.Error(w, "Item not found", 404)
		return
	}

	if err := json.Unmarshal(rawData, &it.Data); err != nil {
		it.Data = nil
	}

	// Get gallery images
	galleryRows, err := db.Query("SELECT image_path FROM gallery_images WHERE item_id=? ORDER BY display_order", id)
	if err == nil {
		defer galleryRows.Close()
		for galleryRows.Next() {
			var imgPath string
			if err := galleryRows.Scan(&imgPath); err == nil {
				it.GalleryImages = append(it.GalleryImages, imgPath)
			}
		}
	}

	it.RelatedItems = []RelatedItem{}

	relatedRows, err := db.Query(`
		SELECT i.id, i.data, i.image_path, i.category 
		FROM items i
		INNER JOIN related_items r ON i.id = r.related_item_id
		WHERE r.item_id = ?
		ORDER BY r.id
	`, id)

	if err != nil {
		log.Printf("❌ Error fetching related items: %v", err)
	} else {
		defer relatedRows.Close()

		rowCount := 0
		for relatedRows.Next() {
			rowCount++
			var rel RelatedItem
			var rawRelData []byte

			if err := relatedRows.Scan(&rel.ID, &rawRelData, &rel.Image, &rel.Category); err != nil {
				log.Printf("❌ Error scanning related item row %d: %v", rowCount, err)
				continue
			}
			var relData map[string]interface{}
			if err := json.Unmarshal(rawRelData, &relData); err != nil {
				log.Printf("❌ Error unmarshaling related item data: %v", err)
				continue
			}

			if title, ok := relData["isim"].(string); ok {
				rel.Title = title
			}
			if rating, ok := relData["mal_puani"].(string); ok {
				rel.Rating = rating
			} else if rating, ok := relData["imdb_puani"].(string); ok {
				rel.Rating = rating
			}

			it.RelatedItems = append(it.RelatedItems, rel)
		}

		// Check for any errors during iteration
		if err := relatedRows.Err(); err != nil {
			log.Printf("❌ Error iterating related items: %v", err)
		}

	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(it)
}

// ---------------------- POST /items ----------------------
func createItem(w http.ResponseWriter, r *http.Request) {
	var it Item
	if err := json.NewDecoder(r.Body).Decode(&it); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), 400)
		return
	}

	dataBytes, err := json.Marshal(it.Data)
	if err != nil {
		http.Error(w, "Failed to encode data: "+err.Error(), 500)
		return
	}

	res, err := db.Exec(
		"INSERT INTO items (category, data, image_path) VALUES (?, ?, ?)",
		it.Category, dataBytes, it.ImagePath,
	)
	if err != nil {
		http.Error(w, "DB insert failed: "+err.Error(), 500)
		return
	}

	id, _ := res.LastInsertId()
	it.ID = id

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"item":    it,
	})
}

// ---------------------- PUT /items/{id} ----------------------
func updateItem(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var it Item
	if err := json.NewDecoder(r.Body).Decode(&it); err != nil {
		http.Error(w, "Invalid JSON: "+err.Error(), 400)
		return
	}

	dataBytes, err := json.Marshal(it.Data)
	if err != nil {
		http.Error(w, "Failed to encode data: "+err.Error(), 500)
		return
	}

	_, err = db.Exec(
		"UPDATE items SET category=?, data=?, image_path=? WHERE id=?",
		it.Category, dataBytes, it.ImagePath, id,
	)
	if err != nil {
		http.Error(w, "DB update failed: "+err.Error(), 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

// ---------------------- DELETE /items/{id} ----------------------
func deleteItem(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var imagePath string
	err = db.QueryRow("SELECT image_path FROM items WHERE id=?", id).Scan(&imagePath)
	if err != nil {
		http.Error(w, "Item not found", 404)
		return
	}

	// Delete gallery images
	galleryRows, _ := db.Query("SELECT image_path FROM gallery_images WHERE item_id=?", id)
	if galleryRows != nil {
		defer galleryRows.Close()
		for galleryRows.Next() {
			var gPath string
			if galleryRows.Scan(&gPath) == nil {
				os.Remove(gPath)
			}
		}
	}

	_, err = db.Exec("DELETE FROM items WHERE id=?", id)
	if err != nil {
		http.Error(w, "DB delete failed: "+err.Error(), 500)
		return
	}

	if imagePath != "" {
		os.Remove(imagePath)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

// ---------------------- GALLERY ENDPOINTS ----------------------
func getGalleryImages(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	rows, err := db.Query("SELECT id, image_path FROM gallery_images WHERE item_id=? ORDER BY display_order", id)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}
	defer rows.Close()

	var images []map[string]interface{}
	for rows.Next() {
		var galleryId int64
		var imgPath string
		if err := rows.Scan(&galleryId, &imgPath); err == nil {
			images = append(images, map[string]interface{}{
				"id":    galleryId,
				"image": imgPath,
			})
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(images)
}

func addGalleryImage(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	itemId, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var data struct {
		ImagePath string `json:"image_path"`
	}
	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		http.Error(w, "Invalid JSON", 400)
		return
	}

	res, err := db.Exec("INSERT INTO gallery_images (item_id, image_path) VALUES (?, ?)", itemId, data.ImagePath)
	if err != nil {
		http.Error(w, "Failed to add gallery image: "+err.Error(), 500)
		return
	}

	id, _ := res.LastInsertId()
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"success": true,
		"id":      id,
	})
}

func deleteGalleryImage(w http.ResponseWriter, r *http.Request) {
	galleryIdStr := mux.Vars(r)["galleryId"]
	galleryId, err := strconv.Atoi(galleryIdStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var imagePath string
	err = db.QueryRow("SELECT image_path FROM gallery_images WHERE id=?", galleryId).Scan(&imagePath)
	if err != nil {
		http.Error(w, "Gallery image not found", 404)
		return
	}

	_, err = db.Exec("DELETE FROM gallery_images WHERE id=?", galleryId)
	if err != nil {
		http.Error(w, "Failed to delete gallery image", 500)
		return
	}

	if imagePath != "" {
		os.Remove(imagePath)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

// ---------------------- RELATED ITEMS ENDPOINTS ----------------------
func getRelatedItems(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	rows, err := db.Query(`
		SELECT i.id, i.data, i.image_path, i.category 
		FROM items i
		INNER JOIN related_items r ON i.id = r.related_item_id
		WHERE r.item_id = ?
	`, id)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}
	defer rows.Close()

	var relatedItems []RelatedItem
	for rows.Next() {
		var rel RelatedItem
		var rawData []byte
		if err := rows.Scan(&rel.ID, &rawData, &rel.Image, &rel.Category); err == nil {
			var data map[string]interface{}
			if err := json.Unmarshal(rawData, &data); err == nil {
				if title, ok := data["isim"].(string); ok {
					rel.Title = title
				}
				if rating, ok := data["mal_puani"].(string); ok {
					rel.Rating = rating
				} else if rating, ok := data["imdb_puani"].(string); ok {
					rel.Rating = rating
				}
			}
			relatedItems = append(relatedItems, rel)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(relatedItems)
}

func addRelatedItem(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	itemId, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	var data struct {
		RelatedItemId int `json:"related_item_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		http.Error(w, "Invalid JSON", 400)
		return
	}

	// Check if relation already exists
	var count int
	err = db.QueryRow("SELECT COUNT(*) FROM related_items WHERE item_id=? AND related_item_id=?", itemId, data.RelatedItemId).Scan(&count)
	if err == nil && count > 0 {
		// Already exists, return success
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{"success": true, "message": "Already exists"})
		return
	}

	_, err = db.Exec("INSERT INTO related_items (item_id, related_item_id) VALUES (?, ?)", itemId, data.RelatedItemId)
	if err != nil {
		http.Error(w, "Failed to add related item: "+err.Error(), 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

func removeRelatedItem(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	relatedIdStr := mux.Vars(r)["relatedId"]

	itemId, err1 := strconv.Atoi(idStr)
	relatedId, err2 := strconv.Atoi(relatedIdStr)

	if err1 != nil || err2 != nil {
		http.Error(w, "Invalid ID", 400)
		return
	}

	_, err := db.Exec("DELETE FROM related_items WHERE item_id=? AND related_item_id=?", itemId, relatedId)
	if err != nil {
		http.Error(w, "Failed to remove related item", 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

// ---------------------- IMAGE UPLOAD ----------------------
func deleteImage(w http.ResponseWriter, r *http.Request) {
	var requestData struct {
		ImagePath string `json:"imagePath"`
	}
	err := json.NewDecoder(r.Body).Decode(&requestData)
	if err != nil {
		http.Error(w, "Invalid JSON", 400)
		return
	}

	err = os.Remove(requestData.ImagePath)
	if err != nil {
		http.Error(w, "Failed to delete image", 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{"success": true})
}

func uploadImage(w http.ResponseWriter, r *http.Request) {
	err := r.ParseMultipartForm(10 << 20)
	if err != nil {
		http.Error(w, "Failed to parse multipart: "+err.Error(), 400)
		return
	}

	file, handler, err := r.FormFile("image")
	if err != nil {
		http.Error(w, "File not found: "+err.Error(), 400)
		return
	}
	defer file.Close()

	os.MkdirAll("uploads", os.ModePerm)

	fileName := handler.Filename
	filePath := filepath.Join("uploads", fileName)

	dst, err := os.Create(filePath)
	if err != nil {
		http.Error(w, "Failed to create file: "+err.Error(), 500)
		return
	}
	defer dst.Close()

	if _, err := io.Copy(dst, file); err != nil {
		http.Error(w, "Failed to save file: "+err.Error(), 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"image": "uploads/" + fileName,
	})
}
