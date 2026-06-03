
import { AnimatePresence } from "framer-motion";
import {
  Box,
  Button,
  Typography,
  Modal,
  Snackbar,
  Alert,
  useMediaQuery,
} from "@mui/material";
import Layout from "../components/layout";
import styles from "../css/dashboard.styles";
import { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate, useParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import SuccessCheck from "../components/successCheck";
import "../css/signup.css";

const BillingPage = () => {
  const { app_id } = useParams();
  const [plans, setPlans] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [successModalOpen, setsuccessModalOpen] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "error",
  });

  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");
  const tenant_data = jwtDecode(token);
  const tenant_id = tenant_data.tenant_id;

  const isMobile = useMediaQuery("(max-width:783px)");

  useEffect(() => {
    async function fetchPlans() {
      try {
        const response = await api.get("/api/all-plans");
        if (app_id) {
          const filtered = response.data.data.filter(
            (plan) => String(plan.app_id) === String(app_id)
          );
          setPlans(filtered);
        } else {
          setPlans(response.data.data);
        }
      } catch (error) {
        setSnackbar({
          open: true,
          message: "Failed to load plans. Please try again later.",
          severity: "error",
        });
      }
    }
    fetchPlans();
  }, [app_id]);

  // ==================================================
  // ✅ PAYMENT: ONE-TIME ORDER (UPI + QR + CARD)
  // ==================================================
  const startPayment = async () => {
    try {
      if (!selectedPlan) return;

      // 1️⃣ Create Razorpay Order (Backend)
      const res = await api.post("/api/create-order", {
        amount: selectedPlan.price, // amount in rupees
        plan_id: selectedPlan.plan_id,
        tenant_id,
      });

      const order = res.data.order;

      if (!order?.id) {
        setSnackbar({
          open: true,
          message: "Failed to create payment order",
          severity: "error",
        });
        return;
      }

      // 2️⃣ Razorpay Checkout
      const options = {
          //key: "rzp_test_Rf5t0c4hqUgrcv", 
//         //  key: "rzp_test_RfB5eyuoDEU4Zb", //yuvi
        key: "rzp_live_Rf5psgtYbbU9ls",
        order_id: order.id,
        amount: order.amount,
        currency: "INR",

        name: "CX Analytix",
        description: `${selectedPlan.app_name} - ${selectedPlan.plan_name}`,

        prefill: {
          name: "",
          email: "",
          contact: "",
        },

        // ✅ ENABLE UPI + QR + CARD + NETBANKING
        config: {
          display: {
            blocks: {
              upi: {
                name: "UPI / QR Code",
                instruments: [{ method: "upi" }],
              },
              cards: {
                name: "Cards",
                instruments: [{ method: "card" }],
              },
              netbanking: {
                name: "Netbanking",
                instruments: [{ method: "netbanking" }],
              },
            },
            sequence: ["block.upi", "block.cards", "block.netbanking"],
            preferences: {
              show_default_blocks: false,
            },
          },
        },

        theme: { color: "#2563EB" },

        handler: async function (response) {
          try {
            // 3️⃣ Verify Payment
            await api.post("/api/verify-payment", {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              plan_id: selectedPlan.plan_id,
              tenant_id,
            });

            setOpenModal(false);
            setsuccessModalOpen(true);
          } catch (err) {
            setSnackbar({
              open: true,
              message: "Payment verification failed",
              severity: "error",
            });
          }
        },

        modal: {
          ondismiss: () => {
            setSnackbar({
              open: true,
              message: "Payment cancelled",
              severity: "info",
            });
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setSnackbar({
        open: true,
        message: "Payment failed. Try again later.",
        severity: "error",
      });
    }
  };
  // ==================================================

  return (
    <Box>
      <Layout>
        <Box sx={styles.mainContainer}>
          <Typography
            sx={{
              display: "flex",
              justifyContent: "center",
              fontSize: "24px",
              mb: "40px",
            }}
          >
            Plans for Your Needs
          </Typography>

          <div style={styles.cardsContainer}>
            <AnimatePresence>
              {plans.map((plan) => (
                <div key={plan.plan_id} style={{ margin: "14px" }}>
                  <Box sx={styles.card}>
                    <Typography sx={styles.cardTitle}>
                      {plan.plan_name}
                    </Typography>
                    <Typography sx={styles.cardSubtitle}>
                      {plan.description}
                    </Typography>
                    <Typography sx={{ fontSize: "48px", fontWeight: 600 }}>
                      ₹{plan.price}
                      <span style={{ fontSize: "12px" }}>
                        /{plan.billing_cycle}
                      </span>
                    </Typography>
                    <Button
                      onClick={() => {
                        setSelectedPlan(plan);
                        setOpenModal(true);
                      }}
                      sx={styles.cardButton}
                    >
                      Choose Plan
                    </Button>
                  </Box>
                </div>
              ))}
            </AnimatePresence>
          </div>
        </Box>
      </Layout>

      {/* PAYMENT MODAL */}
      <Modal open={openModal} onClose={() => setOpenModal(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "white",
            p: "48px",
            width: "420px",
            textAlign: "center",
          }}
        >
          <Typography variant="h5">Secure Checkout</Typography>
          <Typography mb={2}>
            You selected: <b>{selectedPlan?.app_name}</b> -{" "}
            {selectedPlan?.plan_name}
          </Typography>
          <Button
            onClick={startPayment}
            variant="contained"
            fullWidth
            sx={{ mb: 2, backgroundColor: "#2563EB" }}
          >
            Pay with Razorpay
          </Button>
          <Button
            onClick={() => setOpenModal(false)}
            variant="outlined"
            fullWidth
          >
            Cancel
          </Button>
        </Box>
      </Modal>

      {/* SUCCESS MODAL */}
      <Modal
        open={successModalOpen}
        onClose={() => {
          setsuccessModalOpen(false);
          navigate("/dashboard");
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            p: "40px",
            textAlign: "center",
            bgcolor: "white",
          }}
        >
          <SuccessCheck size={80} />
          <h2>Success!</h2>
          <p>
            You have successfully purchased{" "}
            {selectedPlan?.app_name} – {selectedPlan?.plan_name}
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            variant="contained"
            sx={{ mt: 3 }}
          >
            Get Started
          </Button>
        </Box>
      </Modal>

      {/* SNACKBAR */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BillingPage;

// import { AnimatePresence } from "framer-motion";
// import {
//   Box,
//   Button,
//   Typography,
//   Modal,
//   Snackbar,
//   Alert,
// } from "@mui/material";
// import Layout from "../components/layout";
// import { useEffect, useState } from "react";
// import api from "../services/api";
// import { useNavigate } from "react-router-dom";
// import { jwtDecode } from "jwt-decode";
// import SuccessCheck from "../components/successCheck";

// const BillingPage = () => {
//   const [plans, setPlans] = useState([]);
//   const [filteredPlans, setFilteredPlans] = useState([]);
//   const [selectedTab, setSelectedTab] = useState("NPS");

//   const [openModal, setOpenModal] = useState(false);
//   const [selectedPlan, setSelectedPlan] = useState(null);
//   const [successModalOpen, setsuccessModalOpen] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [snackbar, setSnackbar] = useState({
//     open: false,
//     message: "",
//     severity: "error",
//   });

//   const navigate = useNavigate();
//   const token = localStorage.getItem("accessToken");
//   const tenant_data = jwtDecode(token);
//   const tenant_id = tenant_data.tenant_id;

//   // ================= FETCH =================
//   useEffect(() => {
//     async function fetchPlans() {
//       try {
//         const res = await api.get("/api/all-plans");
//         setPlans(res.data.data);
//       } catch {
//         setSnackbar({
//           open: true,
//           message: "Failed to load plans",
//           severity: "error",
//         });
//       }
//     }
//     fetchPlans();
//   }, []);

//   // ================= FILTER =================
//   useEffect(() => {
//     if (selectedTab === "CES") {
//       setFilteredPlans([
//         {
//           plan_id: "combo",
//           plan_name: "CX Suite",
//           description:
//             "Complete customer experience solution with NPS + CSAT",
//           price: 3499,
//           billing_cycle: "monthly",
//           responses: 2000,
//           isCombo: true,
//         },
//       ]);
//     } else {
//       const filtered = plans
//         .filter(
//           (p) =>
//             p.app_name?.toUpperCase() === selectedTab.toUpperCase()
//         )
//         .slice(0, 2);

//       setFilteredPlans(filtered);
//     }
//   }, [plans, selectedTab]);

//   // ================= PAYMENT =================
//   const startPayment = async () => {
//     if (!selectedPlan) {
//       return alert("Select a plan first");
//     }

//     try {
//       setLoading(true);

//       const res = await api.post("/api/create-order", {
//         amount: Number(selectedPlan.price),
//         plan_id: selectedPlan.plan_id,
//         tenant_id,
//       });

//       const order = res.data.order;

//       const options = {
//         key: "rzp_live_Rf5psgtYbbU9ls",
//         order_id: order.id,
//         amount: order.amount,
//         currency: "INR",
//         name: "CX Analytix",
//         description: selectedPlan.plan_name,
//         theme: { color: "#2563EB" },

//         handler: async function (response) {
//           await api.post("/api/verify-payment", {
//             razorpay_payment_id: response.razorpay_payment_id,
//             razorpay_order_id: response.razorpay_order_id,
//             razorpay_signature: response.razorpay_signature,
//             plan_id: selectedPlan.plan_id,
//             tenant_id,
//           });

//           setOpenModal(false);
//           setsuccessModalOpen(true);
//         },
//       };

//       new window.Razorpay(options).open();
//     } catch {
//       setSnackbar({
//         open: true,
//         message: "Payment failed",
//         severity: "error",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Box>
//       <Layout>
//         <Box textAlign="center" mt={4}>
//           <Typography fontSize={26} fontWeight={600}>
//             Plans for Your Need
//           </Typography>

//           <Typography fontSize={14} color="gray" mt={1}>
//             Select from best plan, ensuring a perfect match.
//           </Typography>

//           {/* TABS */}
//           <Box display="flex" justifyContent="center" gap={2} mt={3}>
//             {["NPS", "CSAT", "CES"].map((tab) => (
//               <Button
//                 key={tab}
//                 variant={selectedTab === tab ? "contained" : "outlined"}
//                 onClick={() => setSelectedTab(tab)}
//                 sx={{ borderRadius: "20px" }}
//               >
//                 {tab}
//               </Button>
//             ))}
//           </Box>

//           {/* CARDS */}
//           <Box
//             sx={{
//               maxWidth: "1000px",
//               margin: "0 auto",
//               display: "flex",
//               justifyContent: "center",
//               gap: 5,
//               mt: 6,
//               flexWrap: "wrap",
//             }}
//           >
//             <AnimatePresence>
//               {filteredPlans.map((plan, index) => {
//                 if (plan.isCombo) {
//                   return (
//                     <Box
//                       key={plan.plan_id}
//                       sx={{
//                         width: 600,
//                         p: 4,
//                         borderRadius: 3,
//                         color: "white",
//                         background:
//                           "linear-gradient(135deg,#2563EB,#1E40AF)",
//                         boxShadow: 5,
//                       }}
//                     >
//                       <Typography>⭐ Most Popular</Typography>

//                       <Typography fontSize={22} mt={1}>
//                         {plan.plan_name}
//                       </Typography>

//                       <Typography fontSize={14}>
//                         {plan.description}
//                       </Typography>

//                       <Typography fontSize={36} fontWeight={700} mt={2}>
//                         ₹{plan.price}/month
//                       </Typography>

//                       <Box
//                         sx={{
//                           bgcolor: "rgba(255,255,255,0.2)",
//                           p: 2,
//                           borderRadius: 2,
//                           mt: 2,
//                           mb: 3,
//                         }}
//                       >
//                         {plan.responses} responses/month
//                       </Box>

//                       <Button
//                         fullWidth
//                         sx={{
//                           mt: 3,
//                           bgcolor: "white",
//                           color: "#2563EB",
//                         }}
//                         onClick={() => {
//                           setSelectedPlan(plan);
//                           setOpenModal(true);
//                         }}
//                       >
//                         Choose this Plan
//                       </Button>
//                     </Box>
//                   );
//                 }

//                 return (
//                   <Box
//                     key={plan.plan_id}
//                     sx={{
//                       width: 400,
//                       p: 4,
//                       borderRadius: 4,
//                       border:
//                         index === 1
//                           ? "2px solid #2563EB"
//                           : "1px solid #ddd",
//                       boxShadow: 3,
//                       textAlign: "center",
//                       position: "relative",
//                     }}
//                   >
//                     {index === 1 && (
//                       <Box
//                         sx={{
//                           position: "absolute",
//                           top: -12,
//                           left: "50%",
//                           transform: "translateX(-50%)",
//                           bgcolor: "#2563EB",
//                           color: "white",
//                           px: 2,
//                           borderRadius: "12px",
//                           fontSize: 12,
//                         }}
//                       >
//                         Popular
//                       </Box>
//                     )}

//                     <Typography fontWeight={600}>
//                       {plan.plan_name}
//                     </Typography>

//                     <Typography fontSize={12} color="gray">
//                       {plan.description}
//                     </Typography>

//                     <Typography fontSize={36} fontWeight={700}>
//                       ₹{plan.price}/monthly
//                     </Typography>

//                     <Box
//                       sx={{
//                         bgcolor: "#EEF4FF",
//                         p: 2,
//                         borderRadius: 2,
//                         mt: 3,
//                         mb: 3,
//                       }}
//                     >
//                       {index === 0 ? "100" : "500"} responses/month
//                     </Box>

//                     <Typography>✔ Survey responses</Typography>
//                     <Typography>✔ Email distribution</Typography>
//                     <Typography>✔ Analytics dashboard</Typography>

//                     <Button
//                       fullWidth
//                       variant="contained"
//                       sx={{ mt: 2 }}
//                       onClick={() => {
//                         setSelectedPlan(plan);
//                         setOpenModal(true);
//                       }}
//                     >
//                       Choose this Plan
//                     </Button>
//                   </Box>
//                 );
//               })}
//             </AnimatePresence>
//           </Box>
//         </Box>
//       </Layout>

//       {/* 🔥 IMPROVED PAYMENT MODAL */}
//       <Modal open={openModal} onClose={() => setOpenModal(false)}>
//         <Box
//           sx={{
//             position: "absolute",
//             top: "50%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             width: 400,
//             bgcolor: "white",
//             borderRadius: 3,
//             boxShadow: 5,
//             p: 4,
//             textAlign: "center",
//           }}
//         >
//           <Typography fontSize={20} fontWeight={600}>
//             Confirm Your Plan
//           </Typography>

//           <Typography mt={2}>
//             {selectedPlan?.plan_name}
//           </Typography>

//           <Typography fontSize={32} fontWeight={700} mt={1}>
//             ₹{selectedPlan?.price}
//             <span style={{ fontSize: 14 }}>/month</span>
//           </Typography>

//           <Box sx={{ height: 1, bgcolor: "#eee", my: 3 }} />

//           <Typography>✔ Secure Payment</Typography>
//           <Typography>✔ Instant Activation</Typography>
//           <Typography>✔ Cancel Anytime</Typography>

//           <Button
//             fullWidth
//             variant="contained"
//             sx={{ mt: 3, mb: 2 }}
//             onClick={startPayment}
//             disabled={loading}
//           >
//             {loading
//               ? "Processing..."
//               : `Pay ₹${selectedPlan?.price}`}
//           </Button>

//           <Button
//             fullWidth
//             variant="outlined"
//             onClick={() => setOpenModal(false)}
//           >
//             Cancel
//           </Button>
//         </Box>
//       </Modal>

//       {/* SUCCESS */}
//       <Modal open={successModalOpen}>
//         <Box
//           sx={{
//             position: "absolute",
//             top: "50%",
//             left: "50%",
//             transform: "translate(-50%, -50%)",
//             p: 4,
//             bgcolor: "white",
//             textAlign: "center",
//           }}
//         >
//           <SuccessCheck size={80} />
//           <Typography mt={2}>Payment Successful</Typography>
//           <Button
//             sx={{ mt: 2 }}
//             onClick={() => navigate("/dashboard")}
//           >
//             Go Dashboard
//           </Button>
//         </Box>
//       </Modal>

//       {/* SNACKBAR */}
//       <Snackbar
//         open={snackbar.open}
//         autoHideDuration={4000}
//         onClose={() => setSnackbar({ ...snackbar, open: false })}
//       >
//         <Alert severity={snackbar.severity}>
//           {snackbar.message}
//         </Alert>
//       </Snackbar>
//     </Box>
//   );
// };

// export default BillingPage;