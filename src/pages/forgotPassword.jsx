import {
  Alert,
  Box,
  Button,
  Snackbar,
  TextField,
  Typography,
} from "@mui/material";
import signupbackground from "../assets/SignupBakcground.png";
import logo from "../assets/logo.png";
import "../css/signup.css";
import { useState } from "react";
import authService from "../services/authServices";

const ForgotPassword = () => {
  const [formData, setFormData] = useState({ email: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    severity: "success",
    message: "",
  });
  const [coolDown, setCoolDown] = useState(0);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    // Clear errors on change
    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};
    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      if (coolDown > 0) return; // prevent spamming
      setCoolDown(15); // 15 seconds
      const timer = setInterval(() => {
        setCoolDown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      setLoading(true);
      try {
        const res = await authService.forgotPassword({ email: formData.email });

        if (res.status === 200) {
          setSnackbar({
            open: true,
            severity: "success",
            message: res.data.message,
          });
        }
      } catch (err) {
        console.error("Forgot password error:", err);

        if (err.response) {
          let message = "Something went wrong";
          if (err.response.status === 404) message = "Email not found";
          else if (err.response.status === 400) message = "Email is required";
          else if (err.response.data?.message)
            message = err.response.data.message;

          setSnackbar({ open: true, severity: "error", message });
        } else {
          setSnackbar({
            open: true,
            severity: "error",
            message: "Network error. Please try again later.",
          });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Box className="signup-outer-container">
      <Box className="signup-card signup-card-forgot">
        <Box className="signup-form-container signup-form-container-forgot fade-in">
          <Box className="signup-logo-container">
            <img src={logo} alt="Logo" className="signup-logo" />
          </Box>
          <Typography className="signup-heading">
            Enter your registered email to get password reset link.
          </Typography>

          <Box
            className="login-input-wrapper"
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              mt: "56px",
            }}
          >
            <Box className="login-input-fields">
              <TextField
                required
                id="email"
                name="email"
                label="Registered E-mail"
                type="email"
                size="small"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
              />
            </Box>

            <Box className="signup-button-group">
              <Button
                variant="contained"
                className="signup-button"
                onClick={handleSubmit}
                disabled={loading}
                sx={{ mt: "16px" }}
              >
                {loading ? "Sending..." : "Get Link"}
              </Button>
            </Box>
            <Box>
              <Typography
                sx={{
                  letterSpacing: "0.42px",
                  color: "#595959",
                  display: "flex",
                  alignItems: "center",
                  fontSize: "14px",
                }}
              >
                Don’t get the reset link?
                <Button
                  onClick={handleSubmit}
                  disabled={loading || coolDown > 0}
                  sx={{
                    color: "#2563EB",
                    fontSize: "14px",
                    "&:hover": {
                      textDecoration: "underline",
                      background: "transparent",
                    },
                  }}
                >
                  {loading
                    ? "Sending..."
                    : coolDown > 0
                    ? `Resend in ${coolDown}s`
                    : "Resend Link"}
                </Button>
              </Typography>
            </Box>
            {snackbar.open && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  mt: 2,
                }}
              >
                <Alert
                  severity={snackbar.severity}
                  autoHideDuration={2000}
                  onClose={handleCloseSnackbar}
                  sx={{ width: "auto" }}
                >
                  {snackbar.message}
                </Alert>
              </Box>
            )}
          </Box>
        </Box>
        <Box className="signup-image-container slide-in-right  ">
          <img src={signupbackground} alt="side" className="signup-image forgot-image" />
        </Box>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
