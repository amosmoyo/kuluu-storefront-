import PropTypes from "prop-types";
import clsx from "clsx";
import Tab from "react-bootstrap/Tab";
import Nav from "react-bootstrap/Nav";
import { useSelector } from "react-redux";
import SectionTitle from "../../components/section-title/SectionTitle";
import ProductGrid from "./ProductGrid";

const TabProduct = ({ spaceTopClass, spaceBottomClass, bgColorClass }) => {
  const { newArrivals, bestSellers, saleItems, tabLoading } = useSelector(
    (state) => state.product
  );

  return (
    <div className={clsx("product-area", spaceTopClass, spaceBottomClass, bgColorClass)}>
      <div className="container">
        <SectionTitle titleText="OUR COLLECTION" positionClass="text-center" />
        <Tab.Container defaultActiveKey="bestSeller">
          <Nav variant="pills" className="product-tab-list pt-30 pb-55 text-center">
            <Nav.Item>
              <Nav.Link eventKey="newArrival"><h4>New Arrivals</h4></Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="bestSeller"><h4>Best Sellers</h4></Nav.Link>
            </Nav.Item>
            <Nav.Item>
              <Nav.Link eventKey="saleItems"><h4>On Sale</h4></Nav.Link>
            </Nav.Item>
          </Nav>
          <Tab.Content>
            <Tab.Pane eventKey="newArrival">
              <div className="row">
                <ProductGrid
                  productList={newArrivals}
                  loading={tabLoading}
                  spaceBottomClass="mb-25"
                />
              </div>
            </Tab.Pane>
            <Tab.Pane eventKey="bestSeller">
              <div className="row">
                <ProductGrid
                  productList={bestSellers}
                  loading={tabLoading}
                  spaceBottomClass="mb-25"
                />
              </div>
            </Tab.Pane>
            <Tab.Pane eventKey="saleItems">
              <div className="row">
                <ProductGrid
                  productList={saleItems}
                  loading={tabLoading}
                  spaceBottomClass="mb-25"
                />
              </div>
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
      </div>
    </div>
  );
};

TabProduct.propTypes = {
  bgColorClass: PropTypes.string,
  spaceBottomClass: PropTypes.string,
  spaceTopClass: PropTypes.string,
};

export default TabProduct;
