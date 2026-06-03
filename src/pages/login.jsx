import {
  Box,
  Button,
  Divider,
  FormControl,
  FormHelperText,
  IconButton,
  InputAdornment,
  InputLabel,
  Link,
  OutlinedInput,
  TextField,
  Typography,
} from "@mui/material";
import signupbackground from "../assets/SignupBakcground.png";
import logo from "../assets/logo.png";
import "../css/signup.css";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState } from "react";
import { GoogleIcon } from "../assets/icons";
import { useNavigate } from "react-router-dom";
import authService from "../services/authServices";
import { setAuthToken } from "../services/api";

const Login = () => {
  const [formData, setFormData] = useState({
    tenantName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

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

    const onlyAlphabetsRegex = /^[A-Za-z\s]+$/;
    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!formData.tenantName.trim()) {
      newErrors.tenantName = "Tenant Name is required";
    } else if (!onlyAlphabetsRegex.test(formData.tenantName)) {
      newErrors.tenantName = "Tenant Name must contain only letters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Email is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 5) {
      newErrors.password = "Password must be at least 5 characters";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      const { tenantName, email, password } = formData;

      const payload = {
        tenant_name: tenantName,
        email,
        password,
      };

      console.log("Submitting login form:", payload);

      try {
        const res = await authService.login(payload);
        if (res.status === 200) {
          setAuthToken(res.data.accessToken);
          navigate("/dashboard");
        }
      } catch (err) {
        console.log("Login error:", err);
        setErrors({ form: err.response?.data?.message || "Login failed" });
      }
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}auth/google`;
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  return (
    <Box className="signup-outer-container">
      <Box className="signup-card">
        <Box className="signup-form-container fade-in">
          <Box className="signup-logo-container">
            <img src={logo} alt="Logo" className="signup-logo" />
          </Box>
          <Typography className="signup-heading">Welcome Back!</Typography>

          <Box className="login-input-wrapper">
            <Box className="login-input-fields">
              <TextField
                required
                id="tenant-name"
                name="tenantName"
                label="Tenant Name"
                fullWidth
                size="small"
                value={formData.tenantName}
                onChange={handleChange}
                error={!!errors.tenantName}
                helperText={errors.tenantName}
              />
            </Box>
          </Box>

          <Box className="login-input-wrapper">
            <Box className="login-input-fields">
              <TextField
                required
                id="email"
                name="email"
                label="Email"
                type="email"
                size="small"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
              />
            </Box>
          </Box>

          <Box className="login-input-wrapper" sx={{ mb: "0px" }}>
            <Box className="login-input-fields">
              <FormControl size="small" error={!!errors.password}>
                <InputLabel>Password *</InputLabel>
                <OutlinedInput
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton onClick={handleClickShowPassword} edge="end">
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="Password"
                />
                {errors.password && (
                  <FormHelperText>{errors.password}</FormHelperText>
                )}
              </FormControl>
            </Box>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mt: "2px",
              mb: "12px",
              ml: "200px",
            }}
          >
            <Link
              href="/forgot-password"
              underline="hover"
              sx={{ fontSize: "12px", color: "#2563EB", cursor: "pointer" }}
            >
              Forgot password?
            </Link>
          </Box>
          {errors.form && (
            <Typography
              sx={{
                color: "red",
                fontSize: "14px",
                textAlign: "center",
                mb: 1,
              }}
            >
              {errors.form}
            </Typography>
          )}

          {/* Action Buttons */}
          <Box className="signup-button-group">
            <Button
              variant="contained"
              className="signup-button"
              onClick={handleSubmit}
            >
              Login
            </Button>

            <Box className="signup-login-link">
              <Typography
                sx={{ color: "#595959", fontSize: "12px", textAlign: "center" }}
              >
                New User?{" "}
                <Link
                  href="/Signup"
                  underline="hover"
                  sx={{ color: "#2563EB" }}
                >
                  Create an account
                </Link>
              </Typography>
            </Box>

            <Box className="signup-divider-container">
              <Divider sx={{ color: "#6b7280" }} textAlign="center">
                OR
              </Divider>
            </Box>

            <Button
              variant="outlined"
              className="google-button"
              startIcon={<GoogleIcon/>}
              onClick={handleGoogleLogin}
            >
              Login in with Google
            </Button>
          </Box>
        </Box>

        <Box className="signup-image-container slide-in-right">
          <img src={signupbackground} alt="side" className="signup-image" />
        </Box>
      </Box>
    </Box>
  );
};

export default Login;