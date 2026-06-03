import { Box, Drawer } from "@mui/material";
import { useState } from "react";
import Sidebar from "./sidebar";
import TitleBar from "./titlebar";

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleToggleSidebar = () => setMobileOpen(!mobileOpen);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <TitleBar onToggleSidebar={handleToggleSidebar} />

      <Box sx={{ display: "flex", flex: 1 }}>
        {/* Desktop sidebar */}
        <Box sx={{ display: { xs: "none", md: "flex" } }}>
          <Drawer
            variant="permanent"
            open
            sx={{
              "& .MuiDrawer-paper": {
                width: 240,
                boxSizing: "border-box",
                backgroundColor: "#1E293B",
                color: "#fff",
              },
            }}
          >
            <Sidebar />
          </Drawer>
        </Box>

        {/* Mobile sidebar */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleToggleSidebar}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: 240,
              boxSizing: "border-box",
              backgroundColor: "#1E293B",
              color: "#fff",
            },
          }}
        >
          <Sidebar onToggleSidebar={handleToggleSidebar} />
        </Drawer>

        {/* Main content */}
        <Box sx={{ flexGrow: 1, backgroundColor: "#f9f9f9" }}>{children}</Box>
      </Box>
    </Box>
  );
};

export default Layout;
