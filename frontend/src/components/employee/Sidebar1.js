import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Typography, Box, Divider } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import WorkIcon from "@mui/icons-material/Work";
import { Link } from "react-router-dom";

const Sidebar1 = () => {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
          backgroundColor: "#f8f9fa", // Light background
          color: "#2c3e50", // Dark text for contrast
          padding: "10px",
        },
      }}
    >
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "#2c3e50" }}>
          Team Lead Panel
        </Typography>
      </Box>
      
      <Divider />

      <List>
        {/* Dashboard */}
        <ListItem button component={Link} to="/employee/dashboard1">
          <ListItemIcon><DashboardIcon sx={{ color: "#1976d2" }} /></ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>

        {/* Profile */}
        <ListItem button component={Link} to="/employee/profile1">
          <ListItemIcon><AccountCircleIcon sx={{ color: "#1976d2" }} /></ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItem>

        {/* Projects */}
        <ListItem button component={Link} to="/employee/projects">
          <ListItemIcon><WorkIcon sx={{ color: "#1976d2" }} /></ListItemIcon>
          <ListItemText primary="Projects" />
        </ListItem>

      </List>
      
      <Divider />

    </Drawer>
  );
};

export default Sidebar1;
