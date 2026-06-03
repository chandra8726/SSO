import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import authService from "../services/authServices";
import "../css/activate.css";
import { Eclipse, Warning } from "../assets/icons";
import SuccessCheck from "../components/successCheck";
export default function Activate() {
  const [status, setStatus] = useState("loading"); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing activation token.");
      return;
    }

    authService
      .activateAccount(token)
      .then((res) => {
        const msg = res.data?.message || "";
        setMessage(msg);
        // success path text from your backend: 'Account successfully activated...'
        if (/successfully/i.test(msg)) setStatus("success");
        else setStatus("error"); // includes 'already activated' etc.
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.response?.data?.message || "Activation failed.");
      });
  }, [token]);

  const goLogin = () => navigate("/");

  return (
    <div className="activation-page">
      {/* blurred auth background + dark scrim */}
      <div className="background-blur" />
      <div className="scrim" />

      {/* modal */}
      <div className={`modal ${status === "success" ? "modal--success" : ""}`}>
        <button className="modal-close" aria-label="Close" onClick={goLogin}>
          ×
        </button>

        {status === "loading" && (
          <div className="loading">
            <div className="spinner" />
            <p className="loading-text">Activating your account...</p>
          </div>
        )}

        {status === "success" && (
          <>
            <div>
              <SuccessCheck size={70} />
            </div>
            <h2 className="modal-title">Success!</h2>
            <p className="modal-message">{message}</p>
            <button className="button-A" onClick={goLogin}>
              Go to Login
            </button>
          </>
        )}

        {status === "error" && (
          <>
            <div className="icon-A warning">
              <div className="eclipse">
                <Eclipse fill="#FEF9C3" size={80} />
              </div>
              <div className="warning-icon">
                <Warning />
              </div>
            </div>
            <h2 className="modal-title">Activation Failed!</h2>
            <p className="modal-message">{message}</p>
            <button className="button-A" onClick={goLogin}>
              Go to Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
