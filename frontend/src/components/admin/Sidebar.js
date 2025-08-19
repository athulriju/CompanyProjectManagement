import React, { useState } from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Collapse, Divider } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SettingsIcon from "@mui/icons-material/Settings";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd"; // Assign Role
import PeopleAltIcon from "@mui/icons-material/PeopleAlt"; // Approve Employees
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter"; // Approve Clients
import PlaylistAddCheckIcon from "@mui/icons-material/PlaylistAddCheck"; // Status
import RequestQuoteIcon from "@mui/icons-material/RequestQuote"; // Quotations
import WorkOutlineIcon from "@mui/icons-material/WorkOutline"; // Projects
import GroupAddIcon from "@mui/icons-material/GroupAdd"; // Create Team
import SummarizeIcon from "@mui/icons-material/Summarize"; // Report
import { Link } from "react-router-dom";

const Sidebar = () => {
  const [openSettings, setOpenSettings] = useState(false);
  const [openWorks, setOpenWorks] = useState(false);

  const handleSettingsClick = () => {
    setOpenSettings(!openSettings);
  };

  const handleWorksClick = () => {
    setOpenWorks(!openWorks);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 240,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: 240,
          boxSizing: "border-box",
          backgroundColor: "#ffffff",
          color: "#333333",
          borderRight: "1px solid #e0e0e0",
        },
      }}
    >
      <List>
        {/* Dashboard */}
        <ListItem component={Link} to="/admin/dashboard" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
          <ListItemIcon><DashboardIcon sx={{ color: "#34495e" }} /></ListItemIcon>
          <ListItemText primary="Dashboard" primaryTypographyProps={{ style: { fontWeight: 'bold' } }} />
        </ListItem>

        <Divider sx={{ backgroundColor: "#e0e0e0" }} />

        {/* Settings */}
        <ListItem button onClick={handleSettingsClick} sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
          <ListItemIcon><SettingsIcon sx={{ color: "#34495e" }} /></ListItemIcon>
          <ListItemText primary="Settings" primaryTypographyProps={{ style: { fontWeight: 'bold' } }} />
          {openSettings ? <ExpandLess sx={{ color: "#34495e" }} /> : <ExpandMore sx={{ color: "#34495e" }} />}
        </ListItem>

        <Collapse in={openSettings} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItem component={Link} to="/admin/emp_role" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><AssignmentIndIcon /></ListItemIcon>
              <ListItemText primary="Emp Role" />
            </ListItem>
            <ListItem component={Link} to="/admin/assignrole" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><AssignmentIndIcon /></ListItemIcon>
              <ListItemText primary="Assign Role" />
            </ListItem>
            <ListItem component={Link} to="/admin/approve_clients" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><BusinessCenterIcon /></ListItemIcon>
              <ListItemText primary="Approve Clients" />
            </ListItem>
            <ListItem component={Link} to="/admin/approve_employees" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><PeopleAltIcon /></ListItemIcon>
              <ListItemText primary="Approve Employees" />
            </ListItem>
          </List>
        </Collapse>

        <Divider sx={{ backgroundColor: "#e0e0e0" }} />

        {/* Works */}
        <ListItem button onClick={handleWorksClick} sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
          <ListItemIcon><WorkOutlineIcon sx={{ color: "#34495e" }} /></ListItemIcon>
          <ListItemText primary="Works" primaryTypographyProps={{ style: { fontWeight: 'bold' } }} />
          {openWorks ? <ExpandLess sx={{ color: "#34495e" }} /> : <ExpandMore sx={{ color: "#34495e" }} />}
        </ListItem>

        <Collapse in={openWorks} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItem component={Link} to="/admin/approve_quotations" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><RequestQuoteIcon /></ListItemIcon>
              <ListItemText primary="Quotations" />
            </ListItem>
            <ListItem component={Link} to="/admin/projectassign" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><WorkOutlineIcon /></ListItemIcon>
              <ListItemText primary="Projects" />
            </ListItem>
            <ListItem component={Link} to="/admin/createteam" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><GroupAddIcon /></ListItemIcon>
              <ListItemText primary="Create Team" />
            </ListItem>
            <ListItem component={Link} to="/admin/report" sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
              <ListItemIcon><SummarizeIcon /></ListItemIcon>
              <ListItemText primary="Report" />
            </ListItem>
          </List>
        </Collapse>
      </List>
    </Drawer>
  );
};

export default Sidebar;
