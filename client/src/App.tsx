import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import FarmPage from "./pages/FarmPage";
import CartPage from "./pages/CartPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/farms/:id" element={<FarmPage />} />
      <Route path="/cart" element={<CartPage />} />
    </Routes>
  );
}
