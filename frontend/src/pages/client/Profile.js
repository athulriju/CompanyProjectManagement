import React, { useState, useEffect } from "react";
import { TextField, Button, Paper, Avatar, Container, Typography } from "@mui/material";
import { Business, CloudUpload } from "@mui/icons-material";
import ClientLayout from "../../layouts/ClientLayout";

function ClientProfile() {
    const [clientData, setClientData] = useState({
        name: "",
        email: "",
        company_name: "",
        address: "",
        phone_number:"",
        profile_picture: null
    });
    const [profilePictureUrl, setProfilePictureUrl] = useState(null);
    const [message, setMessage] = useState("");

    // Fetch logged-in client profile data
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch("http://127.0.0.1:8000/api/users/clientprofile/", { 
                    method: "GET", 
                    
                });
    
                if (!response.ok) {
                    throw new Error("Failed to fetch profile data");
                }
    
                const data = await response.json();
                console.log("Profile Data:", data); // Debugging output
    
                if (data.success) {
                    setClientData({
                        name: data.name || "",
                        email: data.email || "",
                        company_name: data.company_name || "",
                        address: data.address || "",
                        phone_number: data.phone || "",
                        profile_picture: data.profile_picture || null,
                    });
    
                    if (data.profile_picture) {
                        setProfilePictureUrl(`http://127.0.0.1:8000${data.profile_picture}`);
                    }
                } else {
                    setMessage("Error fetching profile data.");
                }
            } catch (error) {
                console.error("Error fetching profile:", error);
                setMessage("Error fetching profile data.");
            }
        };
    
        fetchProfile();
    }, []);
    

    // Handle profile picture and input changes
    const handleChange = (e) => {
        const { name, files, value } = e.target;
        if (name === "profile_picture") {
            setClientData({ ...clientData, profile_picture: files[0] });
            setProfilePictureUrl(URL.createObjectURL(files[0]));
        } else {
            setClientData({ ...clientData, [name]: value });
        }
    };

    // Handle profile update submission
    const handleSubmit = async (e) => {
        e.preventDefault();
    
        const formDataToSend = new FormData();
        Object.entries(clientData).forEach(([key, value]) => {
            if (value) {
                formDataToSend.append(key, value);
            }
        });
    
        try {
            const response = await fetch("http://127.0.0.1:8000/api/users/clientprofile/", {
                method: "POST",  
                body: formDataToSend,
                  
            });
    
            const data = await response.json();
    
            if (response.ok) {
                setMessage("Profile updated successfully!");
            } else {
                setMessage(data.message || "Error updating profile");
            }
        } catch (err) {
            console.error("Profile update failed:", err);
            setMessage("An error occurred. Please try again.");
        }
    };

    return (<ClientLayout>
        <Container maxWidth="sm" sx={{ height: "100vh", display: "flex", alignItems: "center" }}>
            <Paper elevation={10} sx={{ p: 4, borderRadius: 3, textAlign: "center", boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)" }}>
                
                <Avatar sx={{ bgcolor: "#1e3c72", width: 80, height: 80, mx: "auto", mb: 2 }}>
                    {profilePictureUrl ? (
                        <img src={profilePictureUrl} alt="Profile" style={{ width: "100%", height: "100%", borderRadius: "50%" }} />
                    ) : (
                        <Business fontSize="large" />
                    )}
                </Avatar>

                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Profile
                </Typography>

                <form onSubmit={handleSubmit}>
                    <TextField 
                        label="Name" 
                        name="name" 
                        fullWidth 
                        margin="normal" 
                        value={clientData.name}
                        onChange={handleChange} 
                        disabled
                    />
                    <TextField 
                        label="Email" 
                        name="email" 
                        fullWidth 
                        margin="normal" 
                        value={clientData.email}
                        onChange={handleChange} 
                        disabled
                    />
                    <TextField 
                        label="Phone" 
                        name="phone" 
                        fullWidth 
                        margin="normal" 
                        value={clientData.phone_number}
                        onChange={handleChange} 
                        disabled
                    />
                    <TextField 
                        label="Company Name" 
                        name="company_name" 
                        fullWidth 
                        margin="normal" 
                        value={clientData.company_name}
                        onChange={handleChange} 
                        required 
                    />
                    <TextField 
                        label="Address" 
                        name="address" 
                        fullWidth 
                        multiline 
                        rows={3} 
                        margin="normal" 
                        value={clientData.address}
                        onChange={handleChange} 
                        required 
                    />

                    <Button
                        variant="contained"
                        component="label"
                        fullWidth
                        sx={{ mt: 2, mb: 2, bgcolor: "#1e3c72", "&:hover": { bgcolor: "#2a5298" } }}
                        startIcon={<CloudUpload />}
                    >
                        Upload Profile Picture
                        <input type="file" name="profile_picture" hidden onChange={handleChange} />
                    </Button>

                    <Button
                        variant="contained"
                        fullWidth
                        type="submit"
                        sx={{ py: 1.2, borderRadius: 3, fontSize: "1rem", bgcolor: "#2a5298", "&:hover": { bgcolor: "#1e3c72" } }}
                    >
                        Update Profile
                    </Button>

                    {message && <Typography color={message.includes("successfully") ? "green" : "error"} align="center" sx={{ mt: 2 }}>{message}</Typography>}
                </form>
            </Paper>
        </Container></ClientLayout>
    );
}

export default ClientProfile;
