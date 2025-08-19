import React, { useState, useEffect } from "react";
import { AppBar, Toolbar, Typography, IconButton, Avatar, Box } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Notification from "./Notification"; // Import the Notifications component

const Navbar = () => {
  const [user, setUser] = useState({ email: "", profile_picture: "" });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/profile/");
      setUser(response.data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Logout function
  const handleLogout = async () => {
    try {
      navigate("/login");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <AppBar position="sticky" sx={{ backgroundColor: "#2c3e50", padding: "0.5rem" }}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: "bold", color: "#ecf0f1" }}>
          Admin Dashboard
        </Typography>
        <Notification  />
        {/* Display Email and Profile Picture */}
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Typography sx={{ marginRight: 2, color: "#ecf0f1", fontSize: "1rem" }}>{user.email}</Typography>
          <Avatar
            alt="User"
            src={user.profile_picture || "/default-avatar.png"}
            sx={{ width: 40, height: 40, marginRight: 2, border: "2px solid #ecf0f1" }}
          />
          <IconButton color="inherit" onClick={handleLogout} sx={{ color: "#ecf0f1" }}>
            <LogoutIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
