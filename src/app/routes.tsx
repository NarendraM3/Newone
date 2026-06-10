import { createBrowserRouter, Navigate } from "react-router";
import { MobileShell } from "./components/MobileShell";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Splash } from "./pages/Splash";
import { Onboarding } from "./pages/Onboarding";
import { Login } from "./pages/Login";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { Cart } from "./pages/Cart";
import { Profile } from "./pages/Profile";
import { ProductDetails } from "./pages/ProductDetails";
import { Checkout } from "./pages/Checkout";
import { OrderSuccess } from "./pages/OrderSuccess";
import { OrderTracking } from "./pages/OrderTracking";
import { Addresses } from "./pages/Addresses";
import { Orders } from "./pages/Orders";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminProducts } from "./pages/AdminProducts";
import { AdminOrders } from "./pages/AdminOrders";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MobileShell />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      { path: "onboarding", element: <Onboarding /> },
      { path: "login", element: <Login /> },
      { path: "home", element: <Home /> },
      { path: "search", element: <Search /> },
      { path: "cart", element: <Cart /> },
      { path: "profile", element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: "product/:id", element: <ProductDetails /> },
      { path: "checkout", element: <Checkout /> },
      { path: "success", element: <OrderSuccess /> },
      { path: "tracking", element: <ProtectedRoute><OrderTracking /></ProtectedRoute> },
      { path: "orders", element: <ProtectedRoute><Orders /></ProtectedRoute> },
      { path: "addresses", element: <ProtectedRoute><Addresses /></ProtectedRoute> },
      { path: "admin", element: <ProtectedRoute><AdminDashboard /></ProtectedRoute> },
      { path: "admin/products", element: <ProtectedRoute><AdminProducts /></ProtectedRoute> },
      { path: "admin/orders", element: <ProtectedRoute><AdminOrders /></ProtectedRoute> },
      { path: "*", element: <Navigate to="/home" replace /> },
    ],
  },
]);
