import { Height, Padding } from "@mui/icons-material";
import { Box, minor } from "@mui/material";
import { hover } from "framer-motion";

const styles = {
  mainContainer: {
    ml: { xs: 0, md: "240px" },
    flexGrow: 1,
    p: { xs: "16px", md: "32px" },
  },

  heading: {
    fontSize: { xs: "16px", md: "20px" },
    fontWeight: 400,
    letterSpacing: "0.15px",
    color: "#000",
    mb: { xs: "16px", md: "32px" },
  },

  cardsWrapper: {
    display: "flex",
    flexWrap: "wrap",
    gap: "34px",
      "@media (maxWidth: 768px)": {
    flexDirection: "column",
    gap: "12px",
  },
    
  },

  cardsContainer: {
    display: "flex",
    justifyContent: { xs: "center", sm: "flex-start" },
    gap: { xs: "16px", md: "34px"},
    flexWrap: "wrap",
  },

  card: {
    width: { xs: "100%", sm: "300px", md: "314px" },
    backgroundColor: "#FFFFFF",
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.12)",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    p: "24px",
    overflow: "hidden",
    height: "auto",
    justifyContent: "space-between",

    // alignItems: "center",
    transition: "box-shadow 0.3s ease",
    "&:hover": {
      boxShadow: "0px 12px 18px rgba(0, 0, 0, 0.2)",
    },
  },


  cardContent: {
    display: "flex",
    flexDirection: "column",
    padding: "0px",
  },

  cardTitleRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },

  cardTitle: {
    fontSize: "18px",
    fontWeight: 600,
    color: "#1E1E1E",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    justifyContent: "center",
  },

  cardSubtitle: {
    fontSize: "14px",
    fontWeight: 400,
    color: "#6B6B6B",
    mb: "32px",
    letterSpacing: "0.42px",
  },

  premiumContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    mb: "16px",
    justifyContent: "center",
  },

  cardBody: {
    width: "268px",
    height: "auto",
    borderRadius: "6px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px",
    
  },

  premiumIconBox: {
    width: "64px",
    height: "64px",
    borderRadius: "50%",
    backgroundColor: "#E5ECFD",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 600,
    marginBottom: "16px",
  },

    topText: {
    mb: 2,
    fontSize: "22px",
    letterSpacing: "0.72px",
    fontWeight: 400,
  },

  cardButton: {
    height: "40px",
    borderRadius: "6px",
    textTransform: "none",
    fontSize: "14px",
    fontWeight: 500,
    mt: "16px",
    backgroundColor: "#2563EB",
    color: "#FFFFFF",
    border: "none",
  },
};

export default styles;
