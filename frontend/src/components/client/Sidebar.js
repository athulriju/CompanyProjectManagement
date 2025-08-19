import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText,Typography, Divider, Box, Tooltip } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import ReceiptIcon from "@mui/icons-material/Receipt";
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 250,
        "& .MuiDrawer-paper": {
          width: 250,
          backgroundColor: "#f8f9fa", // Light gray background
          color: "#333", // Dark text for contrast
          boxShadow: "2px 0px 5px rgba(0,0,0,0.1)",
        },
      }}
    >
      
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "#2c3e50" }}>
          Client Panel
        </Typography>
      </Box>
      
      <Divider />
      <List>
        {/* Dashboard */}
        <ListItem component={Link} to="/client/dashboard" sx={listItemStyle}>
          <Tooltip title="Dashboard" placement="right">
            <ListItemIcon sx={{ color: "#1976d2" }}>
              <DashboardIcon />
            </ListItemIcon>
          </Tooltip>
          <ListItemText primary="Dashboard" />
        </ListItem>

        {/* Profile */}
        <ListItem component={Link} to="/client/profile" sx={listItemStyle}>
          <Tooltip title="Profile" placement="right">
            <ListItemIcon sx={{ color: "#1976d2" }}>
              <PersonIcon />
            </ListItemIcon>
          </Tooltip>
          <ListItemText primary="Profile" />
        </ListItem>

        {/* Quotation */}
        <ListItem component={Link} to="/client/quotation" sx={listItemStyle}>
          <Tooltip title="Quotation" placement="right">
            <ListItemIcon sx={{ color: "#1976d2" }}>
              <ReceiptIcon />
            </ListItemIcon>
          </Tooltip>
          <ListItemText primary="Quotation" />
        </ListItem>

        {/* Quotation List */}
        <ListItem component={Link} to="/client/quotationlist" sx={listItemStyle}>
          <Tooltip title="Quotation List" placement="right">
            <ListItemIcon sx={{ color: "#1976d2" }}>
              <ReceiptIcon />
            </ListItemIcon>
          </Tooltip>
          <ListItemText primary="Quotation List" />
        </ListItem>
        <ListItem component={Link} to="/client/clientreport" sx={listItemStyle}>
          <Tooltip title="Quotation List" placement="right">
            <ListItemIcon sx={{ color: "#1976d2" }}>
              <ReceiptIcon />
            </ListItemIcon>
          </Tooltip>
          <ListItemText primary="Report" />
        </ListItem>
      </List>
    </Drawer>
  );
};

// Custom Styling for List Items
const listItemStyle = {
  "&:hover": {
    backgroundColor: "#e3f2fd", // Light blue hover effect
  },
  padding: "12px 20px",
};

export default Sidebar;
