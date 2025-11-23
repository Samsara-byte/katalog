import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Catalog from "./pages/Catalog";
import CategoryPage from "./pages/CategoryPage";
import DetailPage from "./pages/DetailPage";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Home catalog */}
        <Route path="/" element={<Catalog category="Home" />} />

        {/* Category pages - dynamic */}
        <Route path="/:category" element={<CategoryPage />} />

        {/* Detail page - dynamic */}
        <Route path="/:category/:id" element={<DetailPage />} />
      </Routes>
    </Router>
  );
}
