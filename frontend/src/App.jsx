import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CacheProvider } from "@emotion/react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { SnackbarProvider } from "notistack";
import theme from "./theme/theme";
import rtlCache from "./theme/rtlCache";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ErrorBoundary from "./components/common/ErrorBoundary";

import StorefrontLayout from "./layouts/StorefrontLayout";
import AdminLayout from "./layouts/AdminLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

import Home from "./pages/Home";
import ProductList from "./pages/ProductList";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Addresses from "./pages/Addresses";
import Favorites from "./pages/Favorites";
import OrdersList from "./pages/OrdersList";
import OrderDetail from "./pages/OrderDetail";
import SearchResults from "./pages/SearchResults";
import PaymentResult from "./pages/PaymentResult";
import NotFound from "./pages/NotFound";

import Dashboard from "./pages/admin/Dashboard";
import ProductsAdmin from "./pages/admin/ProductsAdmin";
import ProductVariantsAdmin from "./pages/admin/ProductVariantsAdmin";
import CategoriesAdmin from "./pages/admin/CategoriesAdmin";
import BrandsAdmin from "./pages/admin/BrandsAdmin";
import VariantsAdmin from "./pages/admin/VariantsAdmin";
import SlidersAdmin from "./pages/admin/SlidersAdmin";
import DiscountCodesAdmin from "./pages/admin/DiscountCodesAdmin";
import CommentsAdmin from "./pages/admin/CommentsAdmin";
import UsersAdmin from "./pages/admin/UsersAdmin";
import OrdersAdmin from "./pages/admin/OrdersAdmin";
import OrderDetailAdmin from "./pages/admin/OrderDetailAdmin";

function App() {
  return (
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider
          maxSnack={3}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
          autoHideDuration={3500}
        >
          <ErrorBoundary>
          <BrowserRouter>
            <AuthProvider>
              <CartProvider>
                <Routes>
                  <Route element={<StorefrontLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<ProductList />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/search" element={<SearchResults />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/success-payment" element={<PaymentResult success />} />
                    <Route path="/failed-payment" element={<PaymentResult success={false} />} />

                    <Route element={<ProtectedRoute />}>
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/profile" element={<Profile />} />
                      <Route path="/addresses" element={<Addresses />} />
                      <Route path="/favorites" element={<Favorites />} />
                      <Route path="/orders" element={<OrdersList />} />
                      <Route path="/orders/:id" element={<OrderDetail />} />
                    </Route>

                    <Route path="*" element={<NotFound />} />
                  </Route>

                  <Route element={<AdminRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<Dashboard />} />
                      <Route path="products" element={<ProductsAdmin />} />
                      <Route path="product-variants" element={<ProductVariantsAdmin />} />
                      <Route path="categories" element={<CategoriesAdmin />} />
                      <Route path="brands" element={<BrandsAdmin />} />
                      <Route path="variants" element={<VariantsAdmin />} />
                      <Route path="sliders" element={<SlidersAdmin />} />
                      <Route path="discount-codes" element={<DiscountCodesAdmin />} />
                      <Route path="comments" element={<CommentsAdmin />} />
                      <Route path="orders" element={<OrdersAdmin />} />
                      <Route path="orders/:id" element={<OrderDetailAdmin />} />
                      <Route path="users" element={<UsersAdmin />} />
                    </Route>
                  </Route>
                </Routes>
              </CartProvider>
            </AuthProvider>
          </BrowserRouter>
          </ErrorBoundary>
        </SnackbarProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

export default App;
