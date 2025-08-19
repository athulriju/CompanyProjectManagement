import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SettingsIcon from "@mui/icons-material/Settings";
import FeedbackIcon from "@mui/icons-material/Feedback"; // Example icon for Feedback
import HelpIcon from "@mui/icons-material/Help";  // Example icon for Help
import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <Drawer
      variant="permanent"  // Sidebar is fixed
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
        },
      }}
    >
      <List>
        {/* Dashboard */}
        <ListItem component={Link} to="/employee/dashboard">
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>
        <ListItem component={Link} to="/employee/profile">
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItem>
        <ListItem component={Link} to="/employee/assignedmodules">
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Modules" />
        </ListItem>
        <ListItem component={Link} to="/employee/selectchat">
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="Chat" />
        </ListItem>
        

        

      </List>
    </Drawer>
  );
};

export default Sidebar;
