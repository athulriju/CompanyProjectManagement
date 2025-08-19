import React, { useState } from "react";
import { Box, useMediaQuery, useTheme, Drawer } from "@mui/material";
import Sidebar from "../components/employee/Sidebar1";
import Navbar from "../components/employee/Navbar1";
import MenuIcon from "@mui/icons-material/Menu";

const EmployeeLayout1 = ({ children }) => {
  const theme = useTheme();
  const isLaptopOrLarger = useMediaQuery(theme.breakpoints.up("md")); // for laptop or larger screens
  const [openSidebar, setOpenSidebar] = useState(false);

  // Toggle Sidebar for mobile view
  const handleSidebarToggle = () => {
    setOpenSidebar(!openSidebar);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <Drawer
        variant={isLaptopOrLarger ? "permanent" : "temporary"} // Temporary drawer for mobile
        open={openSidebar}
        onClose={handleSidebarToggle}
        sx={{
          width: 240,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 240,
            boxSizing: "border-box",
            zIndex: 1200, // Ensure drawer is above content but below navbar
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
          zIndex: 1, // Content below the navbar and drawer
        }}
      >
        {/* Navbar */}
        <Navbar handleSidebarToggle={handleSidebarToggle} />

        {/* Content Area */}
        <Box
          sx={{
            flexGrow: 1,
            p: 3,
            ml: isLaptopOrLarger ? (openSidebar ? "240px" : 0) : 0, // Adjust the margin for laptop size
            mt: "64px", // Adjust top margin for consistent header
            transition: "margin-left 0.3s ease-in-out", // Smooth transition for toggling the sidebar
            overflowY: "auto", // Allow content to scroll
            zIndex: 1, // Make sure content is above drawer on mobile
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default EmployeeLayout1;
