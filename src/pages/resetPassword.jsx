import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  TextField,
  Typography,
  Snackbar,
  Alert,
} from "@mui/material";
import authService from "../services/authServices";
import logo from "../assets/logo.png";
import signupbackground from "../assets/SignupBakcground.png";

const ResetPassword = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const data = queryParams.get("data"); // encrypted payload

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (!data) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Invalid or missing reset link",
      });
    }
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check password length
    if (password.length < 5) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Password must be at least 5 characters long",
      });
      return;
    }

    // Check confirm password length
    if (confirmPassword.length < 5) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Confirm Password must be at least 5 characters long",
      });
      return;
    }

    // Check match
    if (password !== confirmPassword) {
      setSnackbar({
        open: true,
        severity: "error",
        message: "Passwords do not match",
      });
      return;
    }

    try {
      const res = await authService.resetPassword({
        data,
        newPassword: password,
      });
      console.log("resetpassword data:", res);
      if (res.status === 200) {
        setSnackbar({
          open: true,
          severity: "success",
          message: res.data.message,
        });
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (err) {
      setSnackbar({
        open: true,
        severity: "error",
        message: err.response?.data?.message || "Reset failed",
      });
    }
  };

  return (
    <Box className="signup-outer-container">
      <Box className="signup-card">
        <Box className="signup-form-container fade-in">
          <Box className="signup-logo-container">
            <img src={logo} alt="Logo" className="signup-logo" />
          </Box>
          <Typography className="signup-heading" mb={2}>
            Reset Your Password
          </Typography>
          <Box
            className="login-input-wrapper"
            sx={{
              display: "flex",
              flexDirection: "column",
              // mt: "56px",
            }}
          >
            <TextField
              required
              label="New Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ width: "300px" }}
              size="small"
            />
            <TextField
              required
              label="Confirm Password"
              type="password"
              margin="normal"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              sx={{ width: "300px" }}
              size="small"
            />
            <Button
              type="submit"
              variant="contained"
              sx={{
                mt: 2,
                backgroundColor: "#2563EB",
                width: "300px",
                height: "40px",
              }}
              onClick={handleSubmit}
            >
              Reset Password
            </Button>
            <Button
              variant="outlined"
              sx={{ mt: 2, width: "300px", border: "1px solid" }}
              onClick={() => navigate("/")}
            >
              Back to Login
            </Button>
          </Box>
          {/* Snackbar */}
          <Snackbar
            open={snackbar.open}
            autoHideDuration={4000}
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            anchorOrigin={{ vertical: "top", horizontal: "center" }}
            sx={{ position: "relative", mt: 2 }}
          >
            <Alert
              severity={snackbar.severity}
              onClose={() => setSnackbar({ ...snackbar, open: false })}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        </Box>
        <Box className="signup-image-container slide-in-right">
          <img src={signupbackground} alt="side" className="signup-image" />
        </Box>
      </Box>
    </Box>
  );
};

export default ResetPassword;
