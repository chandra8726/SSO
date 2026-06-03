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
import authService from "../services/authServices";
import signupbackground from "../assets/SignupBakcground.png";
import logo from "../assets/logo.png";
import "../css/signup.css";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState, useRef } from "react";
import { GoogleIcon } from "../assets/icons";
import CaptchaForm from "../components/ReCaptcha";
import { useNavigate } from "react-router-dom";
import { setAuthToken } from "../services/api";

const Signup = () => {
  const [formData, setFormData] = useState({
    tenantName: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phoneNumber: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null);

  const captchaRef = useRef();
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
    const onlyDigitsRegex = /^\d+$/;
    const emailRegex = /^\S+@\S+\.\S+$/;

    if (!formData.tenantName.trim()) {
      newErrors.tenantName = "Tenant Name is required";
    } else if (!onlyAlphabetsRegex.test(formData.tenantName)) {
      newErrors.tenantName = "Tenant Name must contain only letters";
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First Name is required";
    } else if (!onlyAlphabetsRegex.test(formData.firstName)) {
      newErrors.firstName = "First Name must contain only letters";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last Name is required";
    } else if (!onlyAlphabetsRegex.test(formData.lastName)) {
      newErrors.lastName = "Last Name must contain only letters";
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

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.password = "passwords do not match";
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (formData.phoneNumber && !onlyDigitsRegex.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Phone Number must contain only digits";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      if (captchaRef.current) captchaRef.current.reset();
      setCaptchaValue("");
      return;
    }

    if (!captchaValue) {
      setErrors((prev) => ({ ...prev, captcha: "Please verify reCAPTCHA" }));
      return;
    }

    if (Object.keys(validationErrors).length === 0) {
      const { tenantName, firstName, lastName, email, password, phoneNumber } =
        formData;

      const payload = {
        tenant_name: tenantName,
        first_name: firstName,
        last_name: lastName,
        email,
        password,
        contact_number: phoneNumber || null,
        recaptchaToken: captchaValue,
      };

      console.log("Submitting signup form:", payload);

      try {
        const response = await authService.signup(payload);
        if (response.status === 201) {
          // Signup success but account not active yet
          setErrors((prev) => ({
            ...prev,
            form: "Signup successful, Please check your Mail",
            formColor: "green", // custom flag for styling
          }));
          if (captchaRef.current) captchaRef.current.reset();
          setCaptchaValue("");
        }
        setTimeout(() => {
          navigate("/");
        }, 2000);
        console.log("signed up", response.data);
      } catch (error) {
        console.log("Signup error:", error.response?.data || error.message);
        setErrors({
          formData:
            error.response?.data?.message || "Signup failed. Please try again",
        });
        setErrors((prev) => ({ ...prev, form: error.response?.data?.message }));
        if (captchaRef.current) captchaRef.current.reset();
        setCaptchaValue("");
      }
    }
  };

  const handleSignupwithGoogle = () => {
    window.location.href = `${import.meta.env.VITE_API_BASE_URL}auth/google`;
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleClickShowConfirmPassword = () =>
    setShowConfirmPassword((show) => !show);

  return (
    <Box className="signup-outer-container">
      <Box className="signup-card signupCardflex">
        <Box className="signup-form-container fade-in">
          <Box className="signup-logo-container">
            <img src={logo} alt="Logo" className="signup-logo" />
          </Box>
          <Typography className="signup-heading">Let's get started!</Typography>

          {/* Tenant, First, Last Name */}
          <Box className="signup-input-wrapper">
            <Box className="signup-input-fields">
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
              <TextField
                required
                id="first-name"
                name="firstName"
                label="First Name"
                fullWidth
                size="small"
                value={formData.firstName}
                onChange={handleChange}
                error={!!errors.firstName}
                helperText={errors.firstName}
              />
              <TextField
                required
                id="last-name"
                name="lastName"
                label="Last Name"
                fullWidth
                size="small"
                value={formData.lastName}
                onChange={handleChange}
                error={!!errors.lastName}
                helperText={errors.lastName}
              />
            </Box>
          </Box>

          {/* Email and Password */}
          <Box className="signup-input-wrapper">
            <Box className="signup-input-fields">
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
                sx={{ width: "308px" }}
              />
              <FormControl
                sx={{ width: "308px" }}
                size="small"
                error={!!errors.password}
              >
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

          {/* Phone and Confirm Password */}
          <Box className="signup-input-wrapper">
            <Box className="signup-input-fields">
              <TextField
                id="phone-number"
                name="phoneNumber"
                label="Phone Number (Optional)"
                type="tel"
                size="small"
                sx={{ width: "308px" }}
                value={formData.phoneNumber}
                onChange={handleChange}
                error={!!errors.phoneNumber}
                helperText={errors.phoneNumber}
              />
              <FormControl
                sx={{ width: "308px" }}
                size="small"
                error={!!errors.confirmPassword}
              >
                <InputLabel>Confirm Password *</InputLabel>
                <OutlinedInput
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleClickShowConfirmPassword}
                        edge="end"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  }
                  label="Confirm Password"
                />
                {errors.confirmPassword && (
                  <FormHelperText>{errors.confirmPassword}</FormHelperText>
                )}
              </FormControl>
            </Box>
          </Box>
<Box className="captcha-wrapper">
          <CaptchaForm
            onCaptchaChange={setCaptchaValue}
            onRefReady={(ref) => (captchaRef.current = ref.current)}
          />
          </Box>
          {errors.captcha && <p style={{ color: "red" }}>{errors.captcha}</p>}
          {errors.form && (
            <Typography
              sx={{
                color: errors.formColor || "red",
                fontSize: "14px",
                marginBottom: "8px",
                textAlign: "center",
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
              Signup
            </Button>

            <Box className="signup-login-link">
              <Typography
                sx={{ color: "#595959", fontSize: "12px", textAlign: "center" }}
              >
                Already have an account?{" "}
                <Link href="/" underline="hover" sx={{ color: "#2563EB" }}>
                  Login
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
              startIcon={<GoogleIcon />}
              onClick={() => {
                handleSignupwithGoogle();
              }}
            >
              Sign up with Google
            </Button>
          </Box>
        </Box>

        <Box className="signup-image-container slide-in-right">
          <img src={signupbackground} alt="side" className="signup-image remove-signup-image" />
        </Box>
      </Box>
    </Box>
  );
};

export default Signup;
