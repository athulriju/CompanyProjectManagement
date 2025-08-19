import React, { useState } from "react";
import { Box, useMediaQuery, useTheme, Drawer } from "@mui/material";
import Sidebar from "../components/admin/Sidebar";
import Navbar from "../components/admin/Navbar";
import Notification from "../components/admin/Notification"; // Import the Notifications component
import MenuIcon from "@mui/icons-material/Menu";

const AdminLayout = ({ children }) => {
  const theme = useTheme();
  const isLaptopOrLarger = useMediaQuery(theme.breakpoints.up("md"));
  const [openSidebar, setOpenSidebar] = useState(false);

  const userId = 1; // Get dynamically from authentication (e.g., localStorage, context, etc.)

  const handleSidebarToggle = () => {
    setOpenSidebar(!openSidebar);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <Drawer
        variant={isLaptopOrLarger ? "permanent" : "temporary"}
        open={openSidebar}
        onClose={handleSidebarToggle}
        sx={{
          width: 240,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 240,
            boxSizing: "border-box",
            zIndex: 1200,
          },
        }}
      >
        <Sidebar />
      </Drawer>

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          zIndex: 1,
        }}
      >
        {/* Navbar with Notifications */}
        <Navbar handleSidebarToggle={handleSidebarToggle}>
          <Notification userId={1} />
        </Navbar>

        {/* Content Area */}
        <Box
          sx={{
            flexGrow: 1,
            p: 3,
            ml: isLaptopOrLarger ? (openSidebar ? "240px" : 0) : 0,
            mt: "64px",
            transition: "margin-left 0.3s ease-in-out",
            overflowY: "auto",
            zIndex: 1,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
