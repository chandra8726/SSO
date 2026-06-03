// import { useEffect, useState } from "react";
// import {
//   Box,
//   Typography,
//   Card,
//   CardContent,
//   Button,
//   Modal,
//   Link,
//   Grid,
// } from "@mui/material";
// import Layout from "../components/layout";
// import { Eclipse, LockIcon, UnlockIcon, Warning } from "../assets/icons";
// import styles from "../css/dashboard.styles";
// import { motion, AnimatePresence } from "framer-motion";
// import { useLocation, useNavigate } from "react-router-dom";
// import withLoader from "../components/withLoader";
// import authService from "../services/authServices";
// import api, { setAuthToken } from "../services/api";
// import SuccessCheck from "../components/successCheck";

// const containerVariants = {
//   hidden: { opacity: 0 },
//   show: { opacity: 1, transition: { staggerChildren: 0.2 } },
// };

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [apps, setApps] = useState([]);
//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const [selectedApp, setSelectedApp] = useState(null);
//   const [successModalOpen, setsuccessModalOpen] = useState(false);

//   useEffect(() => {
//     const params = new URLSearchParams(location.search);
//     const accessToken = params.get("accessToken");

//     if (accessToken) {
//       localStorage.setItem("accessToken", accessToken);
//       setAuthToken(accessToken);

//       // remove query params from URL
//       navigate("/dashboard", { replace: true });
//     }
//   }, [location, navigate]);

//   useEffect(() => {
//     const fetchStatus = async () => {
//       try {
//         const { data } = await authService.overallStatus();
//         setApps(data);
//         console.log("Fetched app status:", data);
//       } catch (err) {
//         console.error("Error fetching app status:", err);
//       }
//     };
//     fetchStatus();
//   }, []);

//   const activateTrial = async (app_id) => {
//     try {
//       const { data } = await api.post("/api/start-trial", { app_id });
//       console.log("Trial started:", data);

//       // Refresh status after trial activation
//       const { data: refreshed } = await authService.overallStatus();
//       setApps(refreshed);
//       console.log("Refreshed app status:", refreshed);
//     } catch (err) {
//       if (err.response) {
//         console.error("Error starting trial:", err.response.data.message);
//       } else {
//         console.error("Error starting trial:", err.message);
//       }
//     }
//   };

//   const subscribe = (app_id) => {
//     navigate(`/billing/${app_id}`);
//   };

//   // App meta
//   const cardMeta = {
//     NPS: {
//       app_id: 1,
//       title: "Net Promoter Score (NPS)",
//       subtitle: "Measure Customer Loyalty and Satisfaction",
//     },
//     CSAT: {
//       app_id: 2,
//       title: "Customer Satisfaction (CSAT)",
//       subtitle: "Measure Customer Loyalty and Satisfaction",
//     },
//     CES: {
//       app_id: 3,
//       title: "Customer Effort Score (CES)",
//       subtitle: "Measure Customer Loyalty and Satisfaction",
//     },
//   };

//   const renderCardContent = (app) => {
//     const { status, days_left } = app;
//     let topText = "";
//     let infoText = "";
//     let buttonText = "";
//     let buttonColor = "#2563EB";
//     let extraLink = null;
//     let centreicon = null;
//     let cardVariant = "default";
//     let buttonlink = null;

//     switch (status) {
//       case "new_user":
//         cardVariant = "Borderless";
//         infoText = "Premium";
//         buttonText = "Activate Free Trial";
//         centreicon = <LockIcon size={32} />;
//         buttonlink = () => {
//           setSelectedApp(app.app_id);
//           setConfirmOpen(true);
//         };
//         break;

//       case "trial_active":
//         cardVariant = "Bordered";
//         topText = "You are on Free Trial!";
//         infoText = "Days Left";
//         buttonText = `Click to open ${app.app_name}`;
//         centreicon = (
//           <Typography sx={{ fontSize: "24px", fontWeight: 600 }}>
//             {days_left}
//           </Typography>
//         );

//           // ⭐ ADDED FOR CSAT SSO
//         if (app.app_name === "CSAT") {
//           buttonlink = () => {
//             const token = localStorage.getItem("accessToken");
//            // window.location.href = `http://localhost:3000/?token=${token}`;
//              window.open(
//       `http://localhost:3000/?token=${token}`,
//       "_blank",
//       "noopener,noreferrer"
//     ); // ✅ Opens in NEW TAB
//           };
//         }
//         if (days_left <= 5) {
//           extraLink = (
//             <Link
//               component="button"
//               onClick={() => subscribe(app.app_id)}
//               sx={{
//                 mt: 1,
//                 fontSize: "15px",
//                 color: "#0D9488",
//                 fontWeight: 400,
//               }}
//             >
//               Click to upgrade now
//             </Link>
//           );
//         }
//         break;

//       case "trial_expired":
//         cardVariant = "Bordered";
//         infoText = (
//           <Typography
//             sx={{ display: "flex", flexDirection: "column", gap: "10px" }}
//           >
//             <Box>{`Your ${app.app_name} Trial `}</Box>
//             <Box>
//               <span
//                 style={{
//                   color: "#FF0000",
//                   fontSize: "32px",
//                   fontWeight: 700,
//                 }}
//               >
//                 Expired!
//               </span>
//             </Box>
//             <Box>Subscribe to continue </Box>
//           </Typography>
//         );
//         buttonText = "Subscribe Now";
//         centreicon = <LockIcon size={32} />;
//         buttonlink = () => subscribe(app.app_id);
//         break;

//       case "subscribed":
//         topText = "You are a Premium User!";
//         cardVariant = "Bordered";
//         infoText = "Days Left";
//         buttonText = `Click to open ${app.app_name}`;
//         centreicon = (
//           <Typography sx={{ fontSize: "24px", fontWeight: 600 }}>
//             {days_left}
//           </Typography>
//         );

//  if (app.app_name === "CSAT") {
//           buttonlink = () => {
//             const token = localStorage.getItem("accessToken");
//             //  window.location.href = `http://localhost:3000/?token=${token}`;
//              window.open(
//       `http://localhost:3000/?token=${token}`,
//       "_blank",
//       "noopener,noreferrer"
//     ); // ✅ Opens in NEW TAB
//           };
//         }

//         if (days_left <= 5) {
//           extraLink = (
//             <Link
//               component="button"
//               onClick={() => subscribe(app.app_id)}
//               sx={{
//                 mt: 1,
//                 fontSize: "15px",
//                 color: "#0D9488",
//                 fontWeight: 500,
//               }}
//             >
//               Click to upgrade now
//             </Link>
//           );
//         }
//         break;

//       case "subscription_expired":
//         cardVariant = "Bordered";
//         infoText = (
//           <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
//             <Typography>Your subscription </Typography>
//             <Typography>
//               <span
//                 style={{
//                   color: "#FF0000",
//                   fontSize: "32px",
//                   fontWeight: 700,
//                 }}
//               >
//                 Expired!
//               </span>
//             </Typography>
//             <Typography>Subscribe to continue </Typography>
//           </Box>
//         );
//         buttonText = "Renew Subscription";
//         centreicon = <LockIcon size={32} />;
//         buttonlink = () => subscribe(app.app_id);
//         break;

//       default:
//         cardVariant = "Borderless";
//         infoText = "Premium";
//         buttonText = "Coming soon";
//         centreicon = <LockIcon size={32} />;
//     }

//     return {
//       cardVariant,
//       topText,
//       infoText,
//       buttonText,
//       buttonColor,
//       extraLink,
//       centreicon,
//       buttonlink,
//     };
//   };

//   return (
//     <>
//       <Layout>
       
//       <Box sx={styles.mainContainer}>
//         <Typography sx={styles.heading}>
//           What do you want to measure today?
//         </Typography>

//         <Box
//           sx={{
//             ...styles.cardsWrapper,
//             px: { xs: 0, sm: 2 }, // ✅ remove side padding on mobile
//           }}
//         >
//           <Grid container spacing={2}>
//             <AnimatePresence>
//               {apps.map((app) => {
//                 const meta = cardMeta[app.app_name] || {};
//                 const {
//                   cardVariant,
//                   topText,
//                   infoText,
//                   buttonText,
//                   extraLink,
//                   centreicon,
//                   buttonlink,
//                 } = renderCardContent(app);

//                 return (
//                   <Grid
//                     key={app.app_id}
//                     item
//                     xs={12}   // full width on small screens
//                     sm={12}   // full width on tablet widths
//                     md={6}    // 2 cards per row on >=900px
//                     lg={4}    // 3 cards per row on >=1200px
//                   >
//                     <motion.div
//                       layout
//                       variants={cardVariant}
//                       initial={{ opacity: 0, y: 30 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -30 }}
//                       transition={{ duration: 0.4, ease: "easeInOut" }}
//                       whileHover={{ scale: 1.03, duration: 0.2 }}
//                       whileTap={{ scale: 0.97, duration: 0.1 }}
//                     >
//                       <Card
//                         sx={{
//                           ...styles.card,
//                           height:
//                             cardVariant === "Borderless" ? "258px" : "auto",
//                         }}
//                       >
//                         <CardContent
//                           sx={{
//                             ...styles.cardContent,
//                             height:
//                               cardVariant === "Borderless"
//                                 ? "206px"
//                                 : "auto",
//                           }}
//                         >
//                           {/* Title */}
//                           <Box sx={styles.cardTitleRow}>
//                             <Typography sx={styles.cardTitle}>
//                               {meta.title}
//                             </Typography>
//                             {infoText === "Premium" ||
//                             infoText === "Trial Expired" ||
//                             infoText === "Subscription Expired" ? (
//                               <LockIcon size={16} />
//                             ) : (
//                               <UnlockIcon size={16} />
//                             )}
//                           </Box>

//                           {/* Subtitle */}
//                           <Typography
//                             sx={{
//                               ...styles.cardSubtitle,
//                               ...(cardVariant === "Borderless" && {
//                                 mb: "16px",
//                               }),
//                             }}
//                           >
//                             {meta.subtitle}
//                           </Typography>

//                           {/* Card body */}
//                           <Box
//                             sx={{
//                               ...styles.cardBody,
//                               ...(cardVariant === "Bordered" && {
//                                 borderRadius: "6px",
//                                 height: "208px",
//                                 border: "1px solid #E9E9E9",
//                               }),
//                               ...(cardVariant === "Borderless" && {
//                                 height: "208px",
//                                 border: "0px solid #E9E9E9",
//                               }),
//                             }}
//                           >
//                             {topText && (
//                               <Typography sx={styles.topText}>
//                                 {topText}
//                               </Typography>
//                             )}
//                             <Box sx={styles.premiumIconBox}>{centreicon}</Box>

//                             {/* Info */}
//                             <Box sx={{ textAlign: "center" }}>
//                               <Typography
//                                 sx={{
//                                   fontSize: "14px",
//                                   fontWeight: 400,
//                                 }}
//                               >
//                                 {infoText}
//                               </Typography>
//                               {extraLink}
//                             </Box>
//                           </Box>
//                         </CardContent>

//                         {/* Main Button */}
//                         <Button
//                           onClick={buttonlink}
//                           fullWidth
//                           variant="contained"
//                           sx={{
//                             ...styles.cardButton,
//                             ...(cardVariant === "Borderless" && { mt: "8px" }),
//                           }}
//                         >
//                           {buttonText}
//                         </Button>
//                       </Card>
//                     </motion.div>
//                   </Grid>
//                 );
//               })}
//             </AnimatePresence>
//           </Grid>
//         </Box>
//       </Box>
// </Layout>
//       {/* Confirm Modal */}
//       <Modal
//         open={confirmOpen}
//         onClose={() => setConfirmOpen(false)}
//         sx={{
//           "& .MuiBackdrop-root": {
//             backdropFilter: "blur(7px)",
//           },
//         }}
//       >
//         <Box
//           sx={{
//             position: "absolute",
//             top: "40%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             bgcolor: "background.paper",
//             boxShadow: 24,
//             p: "40px",
//             borderRadius: 2,
//             width: 400,
//             textAlign: "center",
//           }}
//         >
//           <div className="icon-A warning" style={{ marginTop: "30px" }}>
//             <div className="eclipse">
//               <Eclipse fill="#FEF9C3" size={80} />
//             </div>
//             <div className="warning-icon">
//               <Warning />
//             </div>
//           </div>
//           <h2 style={{ marginTop: "18px" }} className="modal-title">
//             Activate Free Trail?
//           </h2>
//           <p className="modal-message" style={{ fontSize: "19px" }}>
//             Are you sure you want to activate your 30-day free trial?
//           </p>
//           <Box
//             sx={{
//               display: "flex",
//               gap: 2,
//               justifyContent: "center",
//               marginTop: "40px",
//             }}
//           >
//             <Button
//               variant="outlined"
//               onClick={() => setConfirmOpen(false)}
//               sx={{ width: "120px" }}
//             >
//               Cancel
//             </Button>
//             <Button
//               variant="contained"
//               color="secondary"
//               sx={{ width: "120px", height: "40px" }}
//               onClick={() => {
//                 if (selectedApp) activateTrial(selectedApp);
//                 setConfirmOpen(false);
//                 setsuccessModalOpen(true);
//               }}
//             >
//               Confirm
//             </Button>
//           </Box>
//         </Box>
//       </Modal>

//       {/* Success Modal */}
//       <Modal
//         open={successModalOpen}
//         onClose={() => setsuccessModalOpen(false)}
//         sx={{
//           "& .MuiBackdrop-root": {
//             backdropFilter: "blur(7px)",
//           },
//         }}
//       >
//         <Box
//           sx={{
//             position: "absolute",
//             top: "40%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             bgcolor: "background.paper",
//             boxShadow: 24,
//             p: "40px",
//             borderRadius: 2,
//             width: 400,
//             textAlign: "center",
//           }}
//         >
//           <SuccessCheck size={80} />
//           <h2 style={{ marginTop: "18px" }} className="modal-title">
//             Success!
//           </h2>
//           <p className="modal-message" style={{ fontSize: "19px" }}>
//             Your 30 days free trial activated
//           </p>

//           <Button
//             onClick={() => setsuccessModalOpen(false)}
//             variant="contained"
//             color="secondary"
//             sx={{ mt: 3, width: "308px", height: "38px" }}
//           >
//             Get Started
//           </Button>
//         </Box>
//       </Modal>
//     </>
    
//   );
// };

// const DashboardWithLoader = withLoader(Dashboard);
// export default DashboardWithLoader;



import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Modal,
  Link,
  Grid,
} from "@mui/material";
import Layout from "../components/layout";
import { Eclipse, LockIcon, UnlockIcon, Warning } from "../assets/icons";
import styles from "../css/dashboard.styles";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import withLoader from "../components/withLoader";
import authService from "../services/authServices";
import api, { setAuthToken } from "../services/api";
import SuccessCheck from "../components/successCheck";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.2 } },
};

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [apps, setApps] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [successModalOpen, setsuccessModalOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const accessToken = params.get("accessToken");

    if (accessToken) {
      localStorage.setItem("accessToken", accessToken);
      setAuthToken(accessToken);

      // remove query params from URL
      navigate("/dashboard", { replace: true });
    }
  }, [location, navigate]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const { data } = await authService.overallStatus();
        setApps(data);
        console.log("Fetched app status:", data);
      } catch (err) {
        console.error("Error fetching app status:", err);
      }
    };
    fetchStatus();
  }, []);

  const activateTrial = async (app_id) => {
    try {
      const { data } = await api.post("/api/start-trial", { app_id });
      console.log("Trial started:", data);

      // Refresh status after trial activation
      const { data: refreshed } = await authService.overallStatus();
      setApps(refreshed);
      console.log("Refreshed app status:", refreshed);
    } catch (err) {
      if (err.response) {
        console.error("Error starting trial:", err.response.data.message);
      } else {
        console.error("Error starting trial:", err.message);
      }
    }
  };

  const subscribe = (app_id) => {
    navigate(`/billing/${app_id}`);
  };

  // ⭐ NEW HELPER FUNCTION FOR NPS SSO
  const handleNpsSSO = () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;
    
    const npsUrl = "http://localhost/NPS-Deploy_Live1/public/sso/login";
    const redirectUrl =
      `http://localhost:4000/sso/redirect-to-nps` +
      `?login_token=${token}` +
      `&nps_url=${encodeURIComponent(npsUrl)}`;

    window.open(redirectUrl, "_blank", "noopener,noreferrer");
  };

  // ⭐ NEW HELPER FUNCTION FOR CSAT SSO
  const handleCsatSSO = () => {
    const token = localStorage.getItem("accessToken");
    window.open(
      `http://localhost:3000/?token=${token}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // App meta
  const cardMeta = {
    NPS: {
      app_id: 1,
      title: "Net Promoter Score (NPS)",
      subtitle: "Measure Customer Loyalty and Satisfaction",
    },
    CSAT: {
      app_id: 2,
      title: "Customer Satisfaction (CSAT)",
      subtitle: "Measure Customer Loyalty and Satisfaction",
    },
    CES: {
      app_id: 3,
      title: "Customer Effort Score (CES)",
      subtitle: "Measure Customer Loyalty and Satisfaction",
    },
  };

  const renderCardContent = (app) => {
    const { status, days_left } = app;
    let topText = "";
    let infoText = "";
    let buttonText = "";
    let buttonColor = "#2563EB";
    let extraLink = null;
    let centreicon = null;
    let cardVariant = "default";
    let buttonlink = null;

    switch (status) {
      case "new_user":
        cardVariant = "Borderless";
        infoText = "Premium";
        buttonText = "Activate Free Trial";
        centreicon = <LockIcon size={32} />;
        buttonlink = () => {
          setSelectedApp(app.app_id);
          setConfirmOpen(true);
        };
        break;

      case "trial_active":
        cardVariant = "Bordered";
        topText = "You are on Free Trial!";
        infoText = "Days Left";
        buttonText = `Click to open ${app.app_name}`;
        centreicon = (
          <Typography sx={{ fontSize: "24px", fontWeight: 600 }}>
            {days_left}
          </Typography>
        );

        // ⭐ OLD CODE - CSAT ONLY
        // if (app.app_name === "CSAT") {
        //   buttonlink = () => {
        //     const token = localStorage.getItem("accessToken");
        //      window.open(
        //       `http://localhost:3000/?token=${token}`,
        //       "_blank",
        //       "noopener,noreferrer"
        //     );
        //   };
        // }
        
        // ⭐ NEW CODE - NPS AND CSAT SSO
        if (app.app_name === "NPS") {
          buttonlink = handleNpsSSO;
        } else if (app.app_name === "CSAT") {
          buttonlink = handleCsatSSO;
        }

        // ⭐ OLD CODE - GENERIC BILLING LINK FOR ALL APPS
        // if (days_left <= 5) {
        //   extraLink = (
        //     <Link
        //       component="button"
        //       onClick={() => subscribe(app.app_id)}
        //       sx={{
        //         mt: 1,
        //         fontSize: "15px",
        //         color: "#0D9488",
        //         fontWeight: 400,
        //       }}
        //     >
        //       Click to upgrade now
        //     </Link>
        //   );
        // }

        // ⭐ NEW CODE - NPS SPECIFIC BILLING LINK WHEN ≤5 DAYS, OTHERS KEEP EXISTING LOGIC
        if (app.app_name === "NPS" && days_left <= 5) {
          extraLink = (
            <Link
              component="button"
              onClick={() => subscribe(app.app_id)}
              sx={{
                mt: 1,
                fontSize: "15px",
                color: "#0D9488",
                fontWeight: 400,
              }}
            >
              Click to upgrade now
            </Link>
          );
        } else if (days_left <= 5) {
          extraLink = (
            <Link
              component="button"
              onClick={() => subscribe(app.app_id)}
              sx={{
                mt: 1,
                fontSize: "15px",
                color: "#0D9488",
                fontWeight: 400,
              }}
            >
              Click to upgrade now
            </Link>
          );
        }
        break;

      case "trial_expired":
        cardVariant = "Bordered";
        infoText = (
          <Typography
            sx={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <Box>{`Your ${app.app_name} Trial `}</Box>
            <Box>
              <span
                style={{
                  color: "#FF0000",
                  fontSize: "32px",
                  fontWeight: 700,
                }}
              >
                Expired!
              </span>
            </Box>
            <Box>Subscribe to continue </Box>
          </Typography>
        );
        buttonText = "Subscribe Now";
        centreicon = <LockIcon size={32} />;
        buttonlink = () => subscribe(app.app_id);
        break;

      case "subscribed":
        topText = "You are a Premium User!";
        cardVariant = "Bordered";
        infoText = "Days Left";
        buttonText = `Click to open ${app.app_name}`;
        centreicon = (
          <Typography sx={{ fontSize: "24px", fontWeight: 600 }}>
            {days_left}
          </Typography>
        );

        // ⭐ OLD CODE - CSAT ONLY
        // if (app.app_name === "CSAT") {
        //   buttonlink = () => {
        //     const token = localStorage.getItem("accessToken");
        //     window.open(
        //       `http://localhost:3000/?token=${token}`,
        //       "_blank",
        //       "noopener,noreferrer"
        //     );
        //   };
        // }

        // ⭐ NEW CODE - NPS AND CSAT SSO
        if (app.app_name === "NPS") {
          buttonlink = handleNpsSSO;
        } else if (app.app_name === "CSAT") {
          buttonlink = handleCsatSSO;
        }

        // ⭐ OLD CODE - GENERIC BILLING LINK FOR ALL APPS
        // if (days_left <= 5) {
        //   extraLink = (
        //     <Link
        //       component="button"
        //       onClick={() => subscribe(app.app_id)}
        //       sx={{
        //         mt: 1,
        //         fontSize: "15px",
        //         color: "#0D9488",
        //         fontWeight: 500,
        //       }}
        //     >
        //       Click to upgrade now
        //     </Link>
        //   );
        // }

        // ⭐ NEW CODE - NPS SPECIFIC BILLING LINK WHEN ≤5 DAYS, OTHERS KEEP EXISTING LOGIC
        if (app.app_name === "NPS" && days_left <= 5) {
          extraLink = (
            <Link
              component="button"
              onClick={() => subscribe(app.app_id)}
              sx={{
                mt: 1,
                fontSize: "15px",
                color: "#0D9488",
                fontWeight: 500,
              }}
            >
              Click to upgrade now
            </Link>
          );
        } else if (days_left <= 5) {
          extraLink = (
            <Link
              component="button"
              onClick={() => subscribe(app.app_id)}
              sx={{
                mt: 1,
                fontSize: "15px",
                color: "#0D9488",
                fontWeight: 500,
              }}
            >
              Click to upgrade now
            </Link>
          );
        }
        break;

      case "subscription_expired":
        cardVariant = "Bordered";
        infoText = (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <Typography>Your subscription </Typography>
            <Typography>
              <span
                style={{
                  color: "#FF0000",
                  fontSize: "32px",
                  fontWeight: 700,
                }}
              >
                Expired!
              </span>
            </Typography>
            <Typography>Subscribe to continue </Typography>
          </Box>
        );
        buttonText = "Renew Subscription";
        centreicon = <LockIcon size={32} />;
        buttonlink = () => subscribe(app.app_id);
        break;

      default:
        cardVariant = "Borderless";
        infoText = "Premium";
        buttonText = "Coming soon";
        centreicon = <LockIcon size={32} />;
    }

    return {
      cardVariant,
      topText,
      infoText,
      buttonText,
      buttonColor,
      extraLink,
      centreicon,
      buttonlink,
    };
  };

  return (
    <>
      <Layout>
       
      <Box sx={styles.mainContainer}>
        <Typography sx={styles.heading}>
          What do you want to measure today?
        </Typography>

        <Box
          sx={{
            ...styles.cardsWrapper,
            px: { xs: 0, sm: 2 }, // ✅ remove side padding on mobile
          }}
        >
          <Grid container spacing={2}>
            <AnimatePresence>
              {apps.map((app) => {
                const meta = cardMeta[app.app_name] || {};
                const {
                  cardVariant,
                  topText,
                  infoText,
                  buttonText,
                  extraLink,
                  centreicon,
                  buttonlink,
                } = renderCardContent(app);

                return (
                  <Grid
                    key={app.app_id}
                    item
                    xs={12}   // full width on small screens
                    sm={12}   // full width on tablet widths
                    md={6}    // 2 cards per row on >=900px
                    lg={4}    // 3 cards per row on >=1200px
                  >
                    <motion.div
                      layout
                      variants={cardVariant}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -30 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      whileHover={{ scale: 1.03, duration: 0.2 }}
                      whileTap={{ scale: 0.97, duration: 0.1 }}
                    >
                      <Card
                        sx={{
                          ...styles.card,
                          height:
                            cardVariant === "Borderless" ? "258px" : "auto",
                        }}
                      >
                        <CardContent
                          sx={{
                            ...styles.cardContent,
                            height:
                              cardVariant === "Borderless"
                                ? "206px"
                                : "auto",
                          }}
                        >
                          {/* Title */}
                          <Box sx={styles.cardTitleRow}>
                            <Typography sx={styles.cardTitle}>
                              {meta.title}
                            </Typography>
                            {infoText === "Premium" ||
                            infoText === "Trial Expired" ||
                            infoText === "Subscription Expired" ? (
                              <LockIcon size={16} />
                            ) : (
                              <UnlockIcon size={16} />
                            )}
                          </Box>

                          {/* Subtitle */}
                          <Typography
                            sx={{
                              ...styles.cardSubtitle,
                              ...(cardVariant === "Borderless" && {
                                mb: "16px",
                              }),
                            }}
                          >
                            {meta.subtitle}
                          </Typography>

                          {/* Card body */}
                          <Box
                            sx={{
                              ...styles.cardBody,
                              ...(cardVariant === "Bordered" && {
                                borderRadius: "6px",
                                height: "208px",
                                border: "1px solid #E9E9E9",
                              }),
                              ...(cardVariant === "Borderless" && {
                                height: "208px",
                                border: "0px solid #E9E9E9",
                              }),
                            }}
                          >
                            {topText && (
                              <Typography sx={styles.topText}>
                                {topText}
                              </Typography>
                            )}
                            <Box sx={styles.premiumIconBox}>{centreicon}</Box>

                            {/* Info */}
                            <Box sx={{ textAlign: "center" }}>
                              <Typography
                                sx={{
                                  fontSize: "14px",
                                  fontWeight: 400,
                                }}
                              >
                                {infoText}
                              </Typography>
                              {extraLink}
                            </Box>
                          </Box>
                        </CardContent>

                        {/* Main Button */}
                        <Button
                          onClick={buttonlink}
                          fullWidth
                          variant="contained"
                          sx={{
                            ...styles.cardButton,
                            ...(cardVariant === "Borderless" && { mt: "8px" }),
                          }}
                        >
                          {buttonText}
                        </Button>
                      </Card>
                    </motion.div>
                  </Grid>
                );
              })}
            </AnimatePresence>
          </Grid>
        </Box>
      </Box>
</Layout>
      {/* Confirm Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        sx={{
          "& .MuiBackdrop-root": {
            backdropFilter: "blur(7px)",
          },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: "40px",
            borderRadius: 2,
            width: 400,
            textAlign: "center",
          }}
        >
          <div className="icon-A warning" style={{ marginTop: "30px" }}>
            <div className="eclipse">
              <Eclipse fill="#FEF9C3" size={80} />
            </div>
            <div className="warning-icon">
              <Warning />
            </div>
          </div>
          <h2 style={{ marginTop: "18px" }} className="modal-title">
            Activate Free Trail?
          </h2>
          <p className="modal-message" style={{ fontSize: "19px" }}>
            Are you sure you want to activate your 30-day free trial?
          </p>
          <Box
            sx={{
              display: "flex",
              gap: 2,
              justifyContent: "center",
              marginTop: "40px",
            }}
          >
            <Button
              variant="outlined"
              onClick={() => setConfirmOpen(false)}
              sx={{ width: "120px" }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="secondary"
              sx={{ width: "120px", height: "40px" }}
              onClick={() => {
                if (selectedApp) activateTrial(selectedApp);
                setConfirmOpen(false);
                setsuccessModalOpen(true);
              }}
            >
              Confirm
            </Button>
          </Box>
        </Box>
      </Modal>

      {/* Success Modal */}
      <Modal
        open={successModalOpen}
        onClose={() => setsuccessModalOpen(false)}
        sx={{
          "& .MuiBackdrop-root": {
            backdropFilter: "blur(7px)",
          },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: "40px",
            borderRadius: 2,
            width: 400,
            textAlign: "center",
          }}
        >
          <SuccessCheck size={80} />
          <h2 style={{ marginTop: "18px" }} className="modal-title">
            Success!
          </h2>
          <p className="modal-message" style={{ fontSize: "19px" }}>
            Your 30 days free trial activated
          </p>

          <Button
            onClick={() => setsuccessModalOpen(false)}
            variant="contained"
            color="secondary"
            sx={{ mt: 3, width: "308px", height: "38px" }}
          >
            Get Started
          </Button>
        </Box>
      </Modal>
    </>
    
  );
};

const DashboardWithLoader = withLoader(Dashboard);
export default DashboardWithLoader;