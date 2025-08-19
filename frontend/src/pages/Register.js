import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    TextField, Button, Typography, Paper, Avatar, Grid, Container
} from "@mui/material";
import { AccountCircle, CloudUpload } from "@mui/icons-material";

function Register() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "client",
        phone_number: "",
        status: "active",
    });

    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) => {
        if (e.target.name === "profile_picture") {
            setFormData({ ...formData, profile_picture: e.target.files[0] });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formDataToSend = new FormData();
        Object.keys(formData).forEach((key) => {
            formDataToSend.append(key, formData[key]);
        });

        try {
            const response = await fetch("http://127.0.0.1:8000/api/users/register/", {
                method: "POST",
                body: formDataToSend,
            });
            const data = await response.json();

            if (response.ok) {
                setMessage("Registration successful!");
                navigate("/");
            } else {
                setMessage(data.message || "Error during registration");
            }
        } catch (error) {
            setMessage("An error occurred. Please try again.");
        }
    };

    return (
        <Container maxWidth="xs" sx={{ height: "100vh", display: "flex", alignItems: "center" }}>
            <Paper
                elevation={12}
                sx={{
                    padding: 4,
                    width: "100%",
                    borderRadius: 3,
                    textAlign: "center",
                    background: "white",
                    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                }}
            >
                <Avatar sx={{ bgcolor: "#1e3c72", width: 56, height: 56, margin: "auto", mb: 2 }}>
                    <AccountCircle fontSize="large" />
                </Avatar>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Create Account
                </Typography>

                <form onSubmit={handleSubmit}>
                    <TextField label="Full Name" name="name" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Email" name="email" type="email" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Password" name="password" type="password" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    
                    {/* <FormControl fullWidth margin="normal">
                        <InputLabel>Role</InputLabel>
                        <Select name="role" value={formData.role} onChange={handleChange}>
                            <MenuItem value="client">Client</MenuItem>
                            <MenuItem value="team_lead">Team Lead</MenuItem>
                            <MenuItem value="team_member">Team Member</MenuItem>
                        </Select>
                    </FormControl> */}

                    <TextField label="Phone Number" name="phone_number" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    
                    

                    <Button variant="contained" color="primary" fullWidth type="submit" sx={{ paddingY: 1.2, borderRadius: 3, fontSize: "1rem", backgroundColor: "#2a5298", "&:hover": { backgroundColor: "#1e3c72" } }}>
                        Register
                    </Button>

                    {message && (
                        <Typography color={message.includes("successful") ? "green" : "error"} align="center" sx={{ marginTop: 2 }}>
                            {message}
                        </Typography>
                    )}
                </form>
            </Paper>
        </Container>
    );
}

export default Register;
