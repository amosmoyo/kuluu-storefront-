import { useState } from "react";
import { useStore } from "../../../context/StoreContext";

const SubscribeEmail = () => {
  const { slug } = useStore();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null); // null | "sending" | "success" | "error"
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setStatus("sending");
    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_BASE}/public/store/${slug}/subscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );
      const json = await res.json();
      if (json.success) {
        setStatus("success");
        setMessage(json.message || "You're subscribed!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(json.message || "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <div className="subscribe-form">
      <form className="mc-form" onSubmit={submit}>
        <div>
          <input
            className="email"
            type="email"
            placeholder="Enter your email address..."
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div className="clear">
          <button className="button" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "SENDING..." : "SUBSCRIBE"}
          </button>
        </div>
      </form>
      {status === "success" && (
        <div style={{ color: "#2ecc71", fontSize: "12px", marginTop: 6 }}>{message}</div>
      )}
      {status === "error" && (
        <div style={{ color: "#e74c3c", fontSize: "12px", marginTop: 6 }}>{message}</div>
      )}
    </div>
  );
};

export default SubscribeEmail;
