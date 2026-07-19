import { Fragment, useState, useEffect } from 'react';
import Paginator from 'react-hooks-paginator';
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "react-router-dom"
import { getSortedProducts } from '../../helpers/product';
import SEO from "../../components/seo";
import LayoutOne from '../../layouts/LayoutOne';
import Breadcrumb from '../../wrappers/breadcrumb/Breadcrumb';
import ShopSidebar from '../../wrappers/product/ShopSidebar';
import ShopTopbar from '../../wrappers/product/ShopTopbar';
import ShopProducts from '../../wrappers/product/ShopProducts';
import { useStore } from "../../context/StoreContext";
import { fetchProducts, fetchStoreFilters } from "../../store/slices/product-slice";

const ShopGridStandard = () => {
    const dispatch = useDispatch();
    const { storeConfig, slug } = useStore();

    const [layout, setLayout] = useState('grid three-column');
    const [sortType, setSortType] = useState('');
    const [sortValue, setSortValue] = useState('');
    const [filterSortType, setFilterSortType] = useState('');
    const [filterSortValue, setFilterSortValue] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [offset, setOffset] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentData, setCurrentData] = useState([]);
    const [sortedProducts, setSortedProducts] = useState([]);

    const { products, loading, storeFilters } = useSelector((state) => state.product);

    const pageLimit = 15;
    let { pathname } = useLocation();

    // Fetch all products for this store on mount
    useEffect(() => {
        if (slug) {
            dispatch(fetchProducts({ storeSlug: slug, pageSize: 100 }));
            dispatch(fetchStoreFilters(slug));
        }
    }, [slug, dispatch]);

    const getLayout = (layout) => {
        setLayout(layout)
    }

    const getSortParams = (sortType, sortValue) => {
        setSortType(sortType);
        setSortValue(sortValue);
    }

    const getFilterSortParams = (sortType, sortValue) => {
        setFilterSortType(sortType);
        setFilterSortValue(sortValue);
    }

    useEffect(() => {
        let result = getSortedProducts(products, sortType, sortValue);
        result = getSortedProducts(result, filterSortType, filterSortValue);
        if (searchQuery) {
            result = getSortedProducts(result, 'search', searchQuery);
        }
        setSortedProducts(result);
        setCurrentData(result.slice(offset, offset + pageLimit));
    }, [offset, products, sortType, sortValue, filterSortType, filterSortValue, searchQuery]);

    return (
        <Fragment>
            <SEO
                titleTemplate={storeConfig?.storeName ? `Shop — ${storeConfig.storeName}` : "Shop"}
                description={storeConfig?.about || "Browse our full collection."}
            />

            <LayoutOne headerTop="visible">
                <Breadcrumb
                    pages={[
                        {label: "Home", path: process.env.PUBLIC_URL + "/" },
                        {label: "Shop", path: process.env.PUBLIC_URL + pathname }
                    ]}
                />

                <div className="shop-area pt-95 pb-100">
                    <div className="container">
                        <div className="row">
                            <div className="col-lg-3 order-2 order-lg-1">
                                <ShopSidebar
                                    storeFilters={storeFilters}
                                    getSortParams={getSortParams}
                                    onSearch={setSearchQuery}
                                    sideSpaceClass="mr-30"
                                />
                            </div>
                            <div className="col-lg-9 order-1 order-lg-2">
                                <ShopTopbar
                                    getLayout={getLayout}
                                    getFilterSortParams={getFilterSortParams}
                                    productCount={products.length}
                                    sortedProductCount={currentData.length}
                                />

                                {loading ? (
                                    <div className="row">
                                        {[...Array(6)].map((_, i) => (
                                            <div className="col-xl-4 col-sm-6" key={i}>
                                                <div className="product-wrap mb-25">
                                                    <div style={{ background: "#f5f5f5", height: 300, borderRadius: 4 }} />
                                                    <div style={{ background: "#f5f5f5", height: 14, borderRadius: 4, margin: "12px auto 6px", width: "70%" }} />
                                                    <div style={{ background: "#f5f5f5", height: 14, borderRadius: 4, margin: "0 auto", width: "40%" }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <ShopProducts layout={layout} products={currentData} />
                                )}

                                <div className="pro-pagination-style text-center mt-30">
                                    <Paginator
                                        totalRecords={sortedProducts.length}
                                        pageLimit={pageLimit}
                                        pageNeighbours={2}
                                        setOffset={setOffset}
                                        currentPage={currentPage}
                                        setCurrentPage={setCurrentPage}
                                        pageContainerClass="mb-0 mt-0"
                                        pagePrevText="«"
                                        pageNextText="»"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </LayoutOne>
        </Fragment>
    );
}

export default ShopGridStandard;
