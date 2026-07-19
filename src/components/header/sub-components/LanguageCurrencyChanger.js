import PropTypes from "prop-types";
import { useStore } from "../../../context/StoreContext";

const LanguageCurrencyChanger = ({ currency }) => {
  const { storeConfig } = useStore();
  const phone = storeConfig?.contactPhone;

  return (
    <div className="language-currency-wrap">
      <div className="same-language-currency use-style">
        <span>{currency.currencyName}</span>
      </div>
      {phone && (
        <div className="same-language-currency">
          <p>Call Us: {phone}</p>
        </div>
      )}
    </div>
  );
};

LanguageCurrencyChanger.propTypes = {
  currency: PropTypes.shape({}),
};

export default LanguageCurrencyChanger;
