import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    TextField, Button, Typography, Paper, Avatar, Container
} from "@mui/material";
import { AccountCircle, CloudUpload } from "@mui/icons-material";

function ClientRegister() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "client",
        phone_number: "",
        status: "inactive",
        company_name: "",
        address: "",
        profile_picture: null
    });

    const [message, setMessage] = useState("");
    const [preview, setPreview] = useState(null);
    const navigate = useNavigate();

    const handleChange = (e) => {
        if (e.target.name === "profile_picture") {
            const file = e.target.files[0];
            setFormData({ ...formData, profile_picture: file });
            setPreview(URL.createObjectURL(file));
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        // Email and phone validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[0-9]{10}$/;

        if (!emailRegex.test(formData.email)) {
            setMessage("Invalid email address.");
            return;
        }

        if (!phoneRegex.test(formData.phone_number)) {
            setMessage("Phone number must be exactly 10 digits.");
            return;
        }

        const formDataToSend = new FormData();
        Object.keys(formData).forEach((key) => {
            if (formData[key]) {
                formDataToSend.append(key, formData[key]);
            }
        });

        try {
            const response = await fetch("http://127.0.0.1:8000/api/users/register/", {
                method: "POST",
                body: formDataToSend,
            });

            const data = await response.json();
            if (response.ok) {
                setMessage("Registration successful!");
                navigate("/"); // Redirect to login page or dashboard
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
                <Avatar
                    src={preview}
                    sx={{ bgcolor: "#1e3c72", width: 80, height: 80, margin: "auto", mb: 2 }}
                >
                    {!preview && <AccountCircle fontSize="large" />}
                </Avatar>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                    Client Registration
                </Typography>

                <form onSubmit={handleSubmit}>
                    <TextField label="Full Name" name="name" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Email" name="email" type="email" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Password" name="password" type="password" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Phone Number" name="phone_number" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Company Name" name="company_name" fullWidth variant="outlined" margin="normal" onChange={handleChange} required />
                    <TextField label="Address" name="address" fullWidth multiline rows={3} variant="outlined" margin="normal" onChange={handleChange} required />

                    <Button
                        variant="contained"
                        component="label"
                        fullWidth
                        sx={{ mt: 2, mb: 2, bgcolor: "#1e3c72", "&:hover": { bgcolor: "#2a5298" } }}
                        startIcon={<CloudUpload />}
                    >
                        Upload Profile Picture
                        <input type="file" name="profile_picture" hidden accept="image/*" onChange={handleChange} />
                    </Button>

                    <Button
                        variant="contained"
                        color="primary"
                        fullWidth
                        type="submit"
                        sx={{ paddingY: 1.2, borderRadius: 3, fontSize: "1rem", backgroundColor: "#2a5298", "&:hover": { backgroundColor: "#1e3c72" } }}
                    >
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

export default ClientRegister;
