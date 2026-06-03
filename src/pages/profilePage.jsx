import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Layout from "../components/layout";
import styles from "../css/dashboard.styles";
// import authService from "../services/authServices";
import api from "../services/api";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const ProfilePage = () => {
  const [tenant, setTenant] = useState(null);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    contact_number: "",
  });
  const [errors, setErrors] = useState({});
  const [trialApps, setTrialApps] = useState([]);
  const [subscribedApps, setSubscribedApps] = useState([]);
  // Fetch tenant details
  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const token = localStorage.getItem("accessToken");
        if (!token) {
          console.error("No access token found");
          return;
        }
        const { tenant_id } = jwtDecode(token);
        const response = await api.get(`/api/tenantbyid/${tenant_id}`);
        const tenantData = response.data.tenant;

        setTenant(tenantData);

        // Initialize form state with tenant values
        setForm({
          first_name: tenantData.first_name || "",
          last_name: tenantData.last_name || "",
          contact_number: tenantData.contact_number || "",
        });
      } catch (error) {
        console.error("Error fetching tenant details:", error);
      }
    };
    fetchTenant();
  }, []);

  // Handle input changes with inline validation
  const handleChange = (e) => {
    const onlyAlphabetsRegex = /^[A-Za-z\s]+$/;
    const onlyDigitsRegex = /^\d+$/;
    const { name, value } = e.target;

    let newErrors = { ...errors };

    if (name === "first_name" || name === "last_name") {
      if (value && !onlyAlphabetsRegex.test(value)) {
        newErrors[name] = "Only alphabets are allowed";
      } else {
        delete newErrors[name];
      }
    }

    if (name === "contact_number") {
      if (value && !onlyDigitsRegex.test(value)) {
        newErrors[name] = "Only digits are allowed";
      } else {
        delete newErrors[name];
      }
    }

    setErrors(newErrors);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Update tenant
  const handleUpdate = async () => {
    if (!tenant) return;
    if (Object.keys(errors).length > 0) {
      return;
    }
    try {
      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        contact_number: form.contact_number.trim(),
      };
      const { data } = await api.put(
        `/api/update-tenant/${tenant.tenant_id}`,
        payload
      );
      console.log("Update response:", data);
    } catch (error) {
      console.error("Error updating tenant:", error);
    }
  };

  useEffect(() => {
    const fetchTrialStatus = async () => {
      try {
        const { data } = await api.get("/api/trial-status");
        console.log("Trial status response:", data);
        setTrialApps(data); // save response to state
      } catch (error) {
        console.error("Error fetching trial status:", error);
      }
    };

    fetchTrialStatus();
  }, []);

  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      try {
        const { data } = await api.get("/api/subscription-status");
        console.log("Subscription status response:", data);
        setSubscribedApps(data);
      } catch (error) {
        console.error("Error fetching Subscription status:", error);
      }
    };

    fetchSubscriptionStatus();
  }, []);

  return (
    <>
      <Layout >
      <Box sx={styles.mainContainer}>
        <Box sx={{ display: "flex" }}>
          <Avatar sx={{ width: 24, height: 24 }} />

          <Typography
            sx={{
              marginLeft: "8px",
              fontWeight: 400,
              fontSize: 16,
              letterSpacing: "0.48px",
              color: "text.primary",
            }}
          >
            Profile
          </Typography>
        </Box>
        <Box sx={{ display: "flex" }} p={3}>
          <Grid container spacing={3}>
            {/* left side - Profile details */}
            <Box
              sx={{
                width: "444px",
                height: "265px",
                border: "1px solid #E0E0E0",
                borderRadius: "6px",
                padding: "12px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <Typography sx={{ fontSize: "16px" }}>
                Personal details
              </Typography>
              <TextField
                value={tenant ? tenant.tenant_name : ""}
                size="small"
                sx={{ backgroundColor: "#EEEEEE" }}
                disabled
              />
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <TextField
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                  error={!!errors.first_name}
                  helperText={errors.first_name}
                  size="small"
                  sx={{ width: "214px" }}
                  fullWidth
                />
                <TextField
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  error={!!errors.last_name}
                  helperText={errors.last_name}
                  size="small"
                  sx={{ width: "214px" }}
                  fullWidth
                />
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <TextField
                  name="contact_number"
                  value={form.contact_number}
                  onChange={handleChange}
                  error={!!errors.contact_number}
                  helperText={errors.contact_number}
                  size="small"
                  sx={{ width: "214px" }}
                  fullWidth
                />
                <TextField
                  size="small"
                  sx={{
                    width: "214px",
                    height: "37px",
                    backgroundColor: "#EEEEEE",
                  }}
                  fullWidth
                  disabled
                  defaultValue={tenant ? tenant.email : ""}
                />
              </Box>
              <Divider />
              <Button
                variant="contained"
                onClick={handleUpdate}
                sx={{
                  backgroundColor: "#2563EB",
                  width: "214px",
                  height: "40px",
                  marginLeft: "230px",
                  marginBottom: "6px",
                }}
                fullWidth
              >
                Update
              </Button>
            </Box>
            {/* Right Side - Subscriptions & Trial Tools */}
            <Box
              sx={{
                width: "270px",
                height: "189px",
                border: "1px solid #E0E0E0",
                borderRadius: "6px",
                padding: "12px",
                paddingBottom: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-around",
                gap: "8px",
              }}
            >
              <Typography sx={{ fontSize: "16px", marginBottom: "16px" }}>
                My Subscriptions
              </Typography>
              {subscribedApps.length > 0 ? (
                subscribedApps.map((app) => (
                  <Box
                    key={app.app_id}
                    sx={{
                      height: "40px",
                      border: "1px solid #E0E0E0",
                      borderRadius: "6px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingLeft: "15px",
                      paddingRight: "15px",
                    }}
                  >
                    <Typography>{app.app_name}</Typography>
                    <Box
                      sx={{
                        borderRadius: "4px",
                        width: "84px",
                        height: "24px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor:
                          app.days_left > 5 ? "#F5F5F5" : "#FF0000",
                        color: app.days_left > 5 ? "#000000" : "#FFFFFF",
                      }}
                    >
                      <Typography sx={{ fontSize: "12px" }}>
                        {app.days_left} days left
                      </Typography>
                    </Box>
                  </Box>
                ))
              ) : (
                <Typography sx={{ fontSize: "14px", color: "text.secondary" }}>
                  Currently you don’t have any subscription
                </Typography>
              )}
            </Box>

            {trialApps.length > 0 && (
            <Box
              sx={{
                width: "270px",
                height: "189px",
                border: "1px solid #E0E0E0",
                borderRadius: "6px",
                padding: "12px",
                paddingBottom: "20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-around",
                gap: "8px",
              }}
            >
              <Typography sx={{ fontSize: "16px", marginBottom: "16px" }}>
                Tools in trial
              </Typography>
              {
                trialApps.map((app) => (
                  <Box
                    key={app.app_id}
                    sx={{
                      height: "40px",
                      border: "1px solid #E0E0E0",
                      borderRadius: "6px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingLeft: "15px",
                      paddingRight: "15px",
                    }}
                  >
                    <Typography>{app.app_name}</Typography>
                    <Box
                      sx={{
                        borderRadius: "4px",
                        width: "84px",
                        height: "24px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        backgroundColor:
                          app.days_left > 5 ? "#F5F5F5" : "#FF0000",
                        color: app.days_left > 5 ? "#000000" : "#FFFFFF",
                      }}
                    >
                      <Typography sx={{ fontSize: "12px" }}>
                        {app.days_left} days left  
                      </Typography>
                    </Box>
                  </Box>
                ))
              }
            </Box>
              )}
          </Grid>
        </Box>
      </Box>
    </Layout>
    </>
  );
};

export default ProfilePage;

// zero apps status(later use)

// <>
// <Divider/>
// <Box sx={{ display: "flex", gap: "5px", alignItems: "center" }}>
//   <InfoIcon fontSize="small" />
//   <Typography
//     sx={{ fontSize: "13px", color: "text.secondary" }}
//   >
//     Currently you don’t have any tools in trial
//   </Typography>
// </Box>
// </>
