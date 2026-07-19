import { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, useSearchParams } from "react-router-dom";
import ScrollToTop from "./helpers/scroll-top";
import themes, { DEFAULT_THEME } from "./themes";
import { useStore } from "./context/StoreContext";

// shared pages
const ShopGridStandard  = lazy(() => import("./pages/shop/ShopGridStandard"));
const Product           = lazy(() => import("./pages/shop-product/Product"));
const BlogDetailsStandard = lazy(() => import("./pages/blog/BlogDetailsStandard"));
const About             = lazy(() => import("./pages/other/About"));
const Contact           = lazy(() => import("./pages/other/Contact"));
const MyAccount         = lazy(() => import("./pages/other/MyAccount"));
const LoginRegister     = lazy(() => import("./pages/other/LoginRegister"));
const ForgotPassword    = lazy(() => import("./pages/other/ForgotPassword"));
const Cart              = lazy(() => import("./pages/other/Cart"));
const Wishlist          = lazy(() => import("./pages/other/Wishlist"));
const Compare           = lazy(() => import("./pages/other/Compare"));
const Checkout          = lazy(() => import("./pages/other/Checkout"));
const NotFound          = lazy(() => import("./pages/other/NotFound"));

const Preloader = () => (
  <div className="flone-preloader-wrapper">
    <div className="flone-preloader">
      <span></span>
      <span></span>
    </div>
  </div>
);

const ThemedHome = () => {
  const [searchParams] = useSearchParams();
  const { storeConfig, loading } = useStore();

  if (loading) return <Preloader />;

  // API resolved a store — use its theme
  // Fall back to ?theme= query param for local dev without a subdomain
  const themeId = storeConfig?.themeSlug
    || searchParams.get("theme")
    || DEFAULT_THEME;

  const theme = themes[themeId] || themes[DEFAULT_THEME];
  const { Home } = theme;
  return <Home />;
};

const App = () => {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop>
        <Suspense fallback={<Preloader />}>
          <Routes>
            {/* Home — theme selected via ?theme=elegant-fashion|elegant-electronics|elegant-furniture */}
            <Route path={process.env.PUBLIC_URL + "/"} element={<ThemedHome />} />

            {/* Shop */}
            <Route path={process.env.PUBLIC_URL + "/shop"} element={<ShopGridStandard />} />

            {/* Product */}
            <Route path={process.env.PUBLIC_URL + "/product/:id"} element={<Product />} />

            {/* Blog */}
            <Route path={process.env.PUBLIC_URL + "/blog"} element={<BlogDetailsStandard />} />

            {/* Other */}
            <Route path={process.env.PUBLIC_URL + "/about"}          element={<About />} />
            <Route path={process.env.PUBLIC_URL + "/contact"}        element={<Contact />} />
            <Route path={process.env.PUBLIC_URL + "/my-account"}     element={<MyAccount />} />
            <Route path={process.env.PUBLIC_URL + "/login-register"} element={<LoginRegister />} />
            <Route path={process.env.PUBLIC_URL + "/forgot-password"} element={<ForgotPassword />} />
            <Route path={process.env.PUBLIC_URL + "/cart"}           element={<Cart />} />
            <Route path={process.env.PUBLIC_URL + "/wishlist"}       element={<Wishlist />} />
            <Route path={process.env.PUBLIC_URL + "/compare"}        element={<Compare />} />
            <Route path={process.env.PUBLIC_URL + "/checkout"}       element={<Checkout />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ScrollToTop>
    </Router>
  );
};

export default App;
