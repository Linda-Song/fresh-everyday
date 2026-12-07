import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import FarmPage from "./pages/FarmPage";
import CartPage from "./pages/CartPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/farms/:id" element={<FarmPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/orders" element={<MyOrdersPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
