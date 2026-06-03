import { useNavigate } from "react-router-dom";
import authService from "../services/authServices";
import { clearAuthToken } from "../services/api";

const useLogout = () => {
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await authService.logout(); // clear refresh cookie on backend
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      clearAuthToken(); // remove access token
      navigate("/"); // redirect
    }
  };

  return logout;
};

export default useLogout;
