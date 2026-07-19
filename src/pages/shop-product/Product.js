import { Fragment, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useLocation } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import { fetchProductById } from "../../store/slices/product-slice";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import RelatedProductSlider from "../../wrappers/product/RelatedProductSlider";
import ProductDescriptionTab from "../../wrappers/product/ProductDescriptionTab";
import ProductImageDescription from "../../wrappers/product/ProductImageDescription";

const Product = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const { id } = useParams();
  const { slug } = useStore();

  const { products, newArrivals, bestSellers, saleItems, selectedProduct, loading } =
    useSelector((state) => state.product);

  // Search every loaded array — homepage tabs + shop page + previously fetched detail
  const allProducts = [...products, ...newArrivals, ...bestSellers, ...saleItems];
  const product =
    allProducts.find((p) => p.id === id) ||
    (selectedProduct?.id === id ? selectedProduct : null);

  // If not in any array, fetch it directly (deep link or page refresh)
  useEffect(() => {
    if (!product && slug && id) {
      dispatch(fetchProductById({ storeSlug: slug, productId: id }));
    }
  }, [product, slug, id, dispatch]);

  if (!product) {
    return (
      <LayoutOne headerTop="visible">
        <div style={{ textAlign: "center", padding: "120px 0" }}>
          {loading ? "Loading product..." : "Product not found."}
        </div>
      </LayoutOne>
    );
  }

  return (
    <Fragment>
      <SEO
        titleTemplate={product.name}
        description={product.description || ""}
      />

      <LayoutOne headerTop="visible">
        <Breadcrumb
          pages={[
            { label: "Home", path: process.env.PUBLIC_URL + "/" },
            { label: "Shop",    path: process.env.PUBLIC_URL + "/shop" },
            { label: product.name, path: process.env.PUBLIC_URL + pathname },
          ]}
        />

        <ProductImageDescription
          spaceTopClass="pt-100"
          spaceBottomClass="pb-100"
          product={product}
        />

        <ProductDescriptionTab
          spaceBottomClass="pb-90"
          productFullDesc={product.description || ""}
        />

        <RelatedProductSlider
          spaceBottomClass="pb-95"
          category={product.category?.[0]}
        />
      </LayoutOne>
    </Fragment>
  );
};

export default Product;
