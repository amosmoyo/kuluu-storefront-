import { Fragment, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import { forgotPassword } from "../../store/slices/auth-slice";
import { useStore } from "../../context/StoreContext";

const ForgotPassword = () => {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const { slug } = useStore();
  const { loading } = useSelector((s) => s.auth);

  const [email,   setEmail]   = useState("");
  const [success, setSuccess] = useState("");
  const [error,   setError]   = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    const result = await dispatch(forgotPassword({ storeSlug: slug, email }));
    if (forgotPassword.fulfilled.match(result)) {
      setSuccess("If an account exists for that email, a reset link has been sent.");
    } else {
      setError(result.payload || "Something went wrong.");
    }
  };

  return (
    <Fragment>
      <SEO titleTemplate="Forgot Password" description="Reset your password." />
      <LayoutOne headerTop="visible">
        <Breadcrumb
          pages={[
            { label: "Home",            path: process.env.PUBLIC_URL + "/" },
            { label: "Forgot Password", path: process.env.PUBLIC_URL + pathname },
          ]}
        />

        <div className="login-register-area pt-100 pb-100">
          <div className="container">
            <div className="row">
              <div className="col-lg-5 col-md-7 ms-auto me-auto">
                <div className="login-register-wrapper">
                  <div className="login-register-tab-list">
                    <h4>Forgot Password</h4>
                  </div>
                  <p style={{ fontSize: 14, marginBottom: 20, color: "#666" }}>
                    Enter your email address and we'll send you a link to reset your password.
                  </p>
                  <div className="login-form-container">
                    <div className="login-register-form">
                      {success ? (
                        <div>
                          <p style={{ color: "#2ecc71", fontSize: 14, marginBottom: 20 }}>{success}</p>
                          <Link to={process.env.PUBLIC_URL + "/login-register"}>Back to Login</Link>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmit}>
                          <input
                            type="email"
                            placeholder="Email address"
                            value={email}
                            onChange={(e) => { setEmail(e.target.value); setError(""); }}
                            required
                          />
                          {error && <p style={{ color: "#e74c3c", fontSize: 13, margin: "8px 0" }}>{error}</p>}
                          <div className="button-box">
                            <div className="login-toggle-btn">
                              <Link to={process.env.PUBLIC_URL + "/login-register"}>Back to Login</Link>
                            </div>
                            <button type="submit" disabled={loading}>
                              <span>{loading ? "Sending..." : "Send Reset Link"}</span>
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </LayoutOne>
    </Fragment>
  );
};

export default ForgotPassword;
