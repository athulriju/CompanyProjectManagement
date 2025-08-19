import React, { useState } from "react";
import { TextField, Button, Container, Typography, Box, Alert, Paper } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import ClientLayout from "../../layouts/ClientLayout";
import axios from "axios";

const Quotation = () => {
    const [formData, setFormData] = useState({
        project_name: "",
        description: "",
        budget: "",
        deadline: "",
    });

    const [file, setFile] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
    
        if (name === "deadline") {
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to midnight for accurate comparison
    
            if (selectedDate < today) {
                setError("Deadline must be today or a future date.");
                return;
            } else {
                setError(""); // Clear error if valid
            }
        }
    
        setFormData({ ...formData, [name]: value });
    };
    

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.project_name || !formData.description || !formData.budget || !formData.deadline) {
            setError("All fields are required.");
            return;
        }

        const formDataObj = new FormData();
        formDataObj.append("project_name", formData.project_name);
        formDataObj.append("description", formData.description);
        formDataObj.append("budget", formData.budget);
        formDataObj.append("deadline", formData.deadline);

        if (file) {
            formDataObj.append("document", file);
        }

        try {
            const response = await axios.post("http://localhost:8000/api/users/quotations/", formDataObj, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSuccess("Quotation submitted successfully!");
            setFormData({ project_name: "", description: "", budget: "", deadline: "" });
            setFile(null);
        } catch (err) {
            setError("Error submitting quotation.");
        }
    };

    return (
        <ClientLayout>
            <Container maxWidth="md">
                <Paper elevation={4} sx={{ mt: 5, p: 4, borderRadius: 3, bgcolor: "white" }}>
                    <Typography variant="h5" sx={{ fontWeight: "bold", textAlign: "center", mb: 2 }}>
                        Submit Quotation
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            label="Project Name"
                            name="project_name"
                            value={formData.project_name}
                            onChange={handleChange}
                            fullWidth
                            margin="normal"
                            required
                        />

                        <TextField
                            label="Project Description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            fullWidth
                            multiline
                            rows={3}
                            margin="normal"
                            required
                        />

                        <TextField
                            label="Estimated Budget ($)"
                            name="budget"
                            value={formData.budget}
                            onChange={handleChange}
                            fullWidth
                            type="number"
                            margin="normal"
                            required
                        />

                        <TextField
                            label="Deadline"
                            name="deadline"
                            value={formData.deadline}
                            onChange={handleChange}
                            fullWidth
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            margin="normal"
                            required
                        />

                        {/* File Upload Section */}
                        <Box sx={{ mt: 2, mb: 2, textAlign: "center" }}>
                            <Button
                                variant="contained"
                                component="label"
                                startIcon={<CloudUploadIcon />}
                                sx={{ bgcolor: "#1976d2", color: "white", "&:hover": { bgcolor: "#125ca5" } }}
                            >
                                Upload Document
                                <input type="file" hidden onChange={handleFileChange} />
                            </Button>

                            {file && (
                                <Typography variant="body2" sx={{ mt: 1, color: "gray" }}>
                                    {file.name}
                                </Typography>
                            )}
                        </Box>

                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            sx={{
                                mt: 2,
                                py: 1.5,
                                fontSize: "16px",
                                fontWeight: "bold",
                                borderRadius: 2,
                            }}
                        >
                            Submit Quotation
                        </Button>
                    </form>
                </Paper>
            </Container>
        </ClientLayout>
    );
};

export default Quotation;
