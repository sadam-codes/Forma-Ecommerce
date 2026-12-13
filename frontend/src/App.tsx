import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Asterisk, LoaderCircle } from "lucide-react";
import { AuthProvider } from "./context/AuthProvider";
import { ToastProvider } from "./context/ToastProvider";
import { useAuth } from "./hooks/useAuth";
import { CartProvider } from "./context/CartProvider";
import { SignOutButton } from './components/SignOutButton';

const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((module) => ({ default: module.AuthPage })),
);
const HomePage = lazy(() =>
  import("./pages/HomePage").then((module) => ({ default: module.HomePage })),
);
const ProductsPage = lazy(() =>
  import("./pages/ProductsPage").then((module) => ({
    default: module.ProductsPage,
  })),
);
const AdminProductsPage = lazy(() =>
  import("./pages/AdminProductsPage").then((module) => ({
    default: module.AdminProductsPage,
  })),
);
const AccountPage = lazy(() =>
  import("./pages/AccountPage").then((module) => ({
    default: module.AccountPage,
  })),
);
const CartPage = lazy(() =>
  import("./pages/CartPage").then((module) => ({ default: module.CartPage })),
);
const CheckoutPage = lazy(() =>
  import("./pages/CheckoutPage").then((module) => ({
    default: module.CheckoutPage,
  })),
);
const OrdersPage = lazy(() =>
  import("./pages/OrdersPage").then((module) => ({
    default: module.OrdersPage,
  })),
);

function LoadingScreen() {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-5 text-[#5b7052] [&>span]:font-[Georgia] [&>span]:text-2xl [&>span]:italic"
      role="status"
    >
      <Asterisk size={40} strokeWidth={1.2} />
      <span>Making you feel at home</span>
      <LoaderCircle
        size={18}
        className="animate-spin motion-reduce:animate-none"
      />
    </div>
  );
}

function AppRoutes() {
  const { loading, error, retry } = useAuth();
  if (loading) return <LoadingScreen />;
  if (error) return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f8f7f2] p-6">
      <section role="alert" className="w-full max-w-md rounded-2xl border border-[#dfe4d5] bg-surface p-8 text-center text-ink shadow-sm">
        <Asterisk className="mx-auto mb-5" size={36} strokeWidth={1.2} />
        <h1 className="font-[Georgia] text-3xl">A little pause.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">{error}</p>
        <button onClick={retry} className="mt-6 w-full rounded-md bg-ink px-5 py-3 text-sm text-white">Try again</button>
        <SignOutButton variant="link" />
      </section>
    </main>
  );

  return (
    <Routes>
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/profile" element={<AccountPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders" element={<OrdersPage key="history" />} />
      <Route path="/orders/:id" element={<OrdersPage key="detail" />} />
      <Route path="/admin/products" element={<AdminProductsPage />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={<LoadingScreen />}>
              <AppRoutes />
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
