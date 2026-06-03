import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  IconButton,
  useMediaQuery,
} from "@mui/material";
import useLogout from "./logout";
import HomeIcon from "@mui/icons-material/Home";
import HelpIcon from "@mui/icons-material/Help";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import { jwtDecode } from "jwt-decode";
import api from "../services/api";
import ChangePassword from "./changePassword";

import logo from "../assets/logo.png";
import nps_sso1 from "../assets/nps_sso1.png";
import csat_sso from "../assets/csat_sso.png";
import billing_sso from "../assets/billing_sso.png";

import authService from "../services/authServices";

const Sidebar = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width:900px)");

  // ── Auth token ─────────────────────────────────────────────
  // Everyone who logs into the SSO app via Signup is an OWNER.
  // Invited members never log into SSO — they go directly to
  // NPS / CSAT / CES via the email invite → OTP flow.
  // So User Management is always visible here.
  const token = localStorage.getItem("accessToken");

  const [tenantName,   setTenantName]   = useState(null);
  const [appsStatus,   setAppsStatus]   = useState([]);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [openModal,    setOpenModal]    = useState(false);

  const handleLogout = useLogout();

  // Ref to track open NPS tab
  const npsTabRef = useRef(null);

  // ── Listen for logout message from NPS tab ─────────────────
  useEffect(() => {
    const handleMessage = (event) => {
      // In production restrict to your NPS domain:
      // if (event.origin !== "https://your-nps-domain.com") return;
      if (event.data?.action === "nps_logout") {
        npsTabRef.current = null;
        window.focus();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // ── Fetch tenant name ──────────────────────────────────────
  useEffect(() => {
    const fetchTenant = async () => {
      try {
        if (!token) return;
        const { tenant_id } = jwtDecode(token);
        const response = await api.get(`/api/tenantbyid/${tenant_id}`);
        setTenantName(response.data.tenant.tenant_name);
      } catch (error) {
        console.error("Error fetching tenant details:", error);
      }
    };
    fetchTenant();
  }, [token]);

  // ── Fetch app status ───────────────────────────────────────
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await authService.overallStatus();
        setAppsStatus(data);
        setStatusLoaded(true);
      } catch (err) {
        console.error("Sidebar - Error fetching app status:", err);
        setStatusLoaded(true);
      }
    };
    fetchStatus();
  }, []);

  // ── App status helpers ─────────────────────────────────────
  const getAppStatus = (appName) =>
    appsStatus.find((a) => a.app_name === appName) || null;

  // ── Modal helpers ──────────────────────────────────────────
  const handleClose = () => setOpenModal(false);

  const handleChangePassword = () => {
    setOpenModal(true);
    if (onToggleSidebar) onToggleSidebar(false);
  };

  // ── NPS click ──────────────────────────────────────────────
  const handleNpsClick = () => {
    const app = getAppStatus("NPS");

    if (!app) {
      console.log("NPS: No app data found");
      return;
    }

    if (app.status !== "trial_active" && app.status !== "subscribed") {
      console.log("NPS: App not accessible - status:", app.status);
      navigate("/dashboard");
      if (onToggleSidebar) onToggleSidebar(false);
      return;
    }

    if (app.days_left <= 5) {
      console.log("NPS: Near expiry, redirecting to billing");
      navigate(`/billing/${app.app_id}`);
      if (onToggleSidebar) onToggleSidebar(false);
      return;
    }

    // All good — open NPS in new tab
    if (!token) return;
    const npsUrl = "http://localhost/NPS-Deploy_Live1/public/sso/login";
    const redirectUrl =
      `http://localhost:4000/sso/redirect-to-nps` +
      `?login_token=${token}` +
      `&nps_url=${encodeURIComponent(npsUrl)}`;

    const newTab = window.open(redirectUrl, "_blank", "noreferrer");
    npsTabRef.current = newTab;

    if (onToggleSidebar) onToggleSidebar(false);
  };

  // ── CSAT click ─────────────────────────────────────────────
  const handleCsatClick = () => {
    const app = getAppStatus("CSAT");

    if (!app) {
      console.log("CSAT: No app data found");
      return;
    }

    if (app.status !== "trial_active" && app.status !== "subscribed") {
      console.log("CSAT: App not accessible - status:", app.status);
      navigate("/dashboard");
      if (onToggleSidebar) onToggleSidebar(false);
      return;
    }

    if (app.days_left <= 5) {
      console.log("CSAT: Near expiry, redirecting to billing");
      navigate(`/billing/${app.app_id}`);
      if (onToggleSidebar) onToggleSidebar(false);
      return;
    }

    // All good — open CSAT in new tab
    window.open(`http://localhost:3000/?token=${token}`, "_blank", "noopener,noreferrer");
    if (onToggleSidebar) onToggleSidebar(false);
  };

  // ── Menu items ─────────────────────────────────────────────
  // All items visible — every SSO user is an owner
  const menuItems = [
    {
      text: "Home",
      icon: <HomeIcon />,
      path: "/dashboard",
    },
    {
      text: "NPS",
      icon: <img src={nps_sso1} alt="NPS" style={{ width: 24, height: 24 }} />,
      onClick: handleNpsClick,
    },
    {
      text: "CSAT",
      icon: <img src={csat_sso} alt="CSAT" style={{ width: 24, height: 24 }} />,
      onClick: handleCsatClick,
    },
   
    {
      text: "Billing",
      icon: <img src={billing_sso} alt="Bill" style={{ width: 24, height: 24 }} />,
      path: "/billing",
    },
     {
      text: "User Management",
      icon: <PeopleAltIcon />,
      path: "/user-management",
    },
    // {
    //   text: "Help",
    //   icon: <HelpIcon />,
    //   path: "/help",
    // },
  ];

  // ── Active path check ──────────────────────────────────────
  const isActive = (item) =>
    item.path && location.pathname === item.path;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        backgroundColor: "#1E293B",
        color: "#fff",
      }}
    >
      {/* ── HEADER ── */}
      {isMobile ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            p: 2,
            backgroundColor: "#0F172A",
          }}
        >
          <IconButton onClick={onToggleSidebar} sx={{ color: "#fff" }}>
            <CloseIcon />
          </IconButton>
        </Box>
      ) : (
        <Box
          sx={{
            height: "80px",
            backgroundColor: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img src={logo} alt="Logo" style={{ maxHeight: "60px" }} />
        </Box>
      )}

      {/* ── NAVIGATION ── */}
      <Box sx={{ flexGrow: 1 }}>
        <List sx={{ mt: 1 }}>
          <Typography sx={{ ml: 3, mb: 2 }}>NAVIGATION</Typography>

          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton
                onClick={() => {
                  if (item.onClick) {
                    item.onClick();
                  } else if (item.external) {
                    window.open(item.path, "_blank", "noopener,noreferrer");
                  } else {
                    navigate(item.path);
                    if (onToggleSidebar) onToggleSidebar(false);
                  }
                }}
                sx={{
                  backgroundColor: isActive(item)
                    ? "rgba(255,255,255,0.10)"
                    : "transparent",
                  borderLeft: isActive(item)
                    ? "3px solid #2563EB"
                    : "3px solid transparent",
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.08)",
                  },
                  transition: "background-color 0.15s, border-left 0.15s",
                }}
              >
                <ListItemIcon sx={{ color: isActive(item) ? "#2563EB" : "#fff" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: "14px",
                    fontWeight: isActive(item) ? 600 : 400,
                    color: isActive(item) ? "#fff" : "#cbd5e1",
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      {/* ── CHANGE PASSWORD MODAL ── */}
      <ChangePassword open={openModal} onClose={handleClose} />

      {/* ── LOGOUT ── */}
      <Box sx={{ borderTop: "1px solid #505050", mt: "auto" }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout}>
              <ListItemIcon sx={{ color: "#fff" }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
};

export default Sidebar;