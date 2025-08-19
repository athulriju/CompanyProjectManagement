import React, { useState, useEffect } from "react";
import { TextField, Button, Container, Typography, Box, Alert, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, IconButton } from "@mui/material";
import AdminLayout from "../../layouts/AdminLayout";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";

const RoleForm = () => {
    const [formData, setFormData] = useState({
        role_name: "",
    });

    const [roles, setRoles] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Fetch roles on component mount
    useEffect(() => {
        fetchRoles();
    }, []);

    const fetchRoles = async () => {
        try {
            const response = await axios.get("http://localhost:8000/api/users/addrole/");
            setRoles(response.data);
        } catch (error) {
            console.error("Error fetching roles:", error);
        }
    };

    const setRoleFormData = (role) => {
        setFormData({
            role_name: role.role_name,
        });
    };

    // Handle Edit
    const handleEdit = (role) => {
        setRoleFormData(role);
        setEditingId(role.role_id); // Set editing ID
    };

    // Handle Delete
    const handleDelete = async (role) => {
        setRoleFormData(role);
        setDeletingId(role.role_id);
    };

    // Handle input change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (formData.role_name.length < 3) {
            setError("Role name must be at least 3 characters.");
            return;
        }

        try {
            if (editingId) {
                // Update existing role
                await axios.put(`http://localhost:8000/api/users/modifyrole/${editingId}/`, formData);
                setSuccess("Role updated successfully!");
            } else if (deletingId) {
                // Delete existing role
                await axios.delete(`http://localhost:8000/api/users/modifyrole/${deletingId}/`);
                setSuccess("Role deleted successfully!");
            } else {
                // Create new role
                await axios.post("http://localhost:8000/api/users/addrole/", formData);
                setSuccess("Role added successfully!");
            }

            setFormData({ role_name: "" });
            setEditingId(null); // Reset editing state
            setDeletingId(null);
            fetchRoles(); // Refresh role list
            setTimeout(() => {
                setSuccess("");
            }, 3000); // Timeout for success msg
        } catch (err) {
            setError("Error processing request. The role might already exist.");
        }
    };

    return (
        <AdminLayout>
            <Container maxWidth={false}>
                <Box sx={{ mt: -7, position: "absolute", p: 3, boxShadow: 3, borderRadius: 2, bgcolor: "white" }}>
                    <Typography variant="h5" gutterBottom>
                        Add Role
                    </Typography>

                    {error && <Alert severity="error">{error}</Alert>}
                    {success && <Alert severity="success">{success}</Alert>}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            label="Role Name"
                            name="role_name"
                            value={formData.role_name}
                            onChange={handleChange}
                            sx={{ width: "1150px" }}
                            required
                            margin="normal"
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            color={editingId ? "secondary" : deletingId ? "error" : "success"}
                            sx={{ mt: 2, ml: "auto", display: "block" }}
                        >
                            {editingId ? "Update" : deletingId ? "Delete" : "Save"}
                        </Button>
                    </form>

                    <Divider sx={{ my: 4, borderColor: "#ccc" }} />

                    <Box sx={{ mt: 4, p: 3, border: "1px solid #ccc", borderRadius: 2, boxShadow: 3, bgcolor: "white", width: "95%" }}>
                        <Typography variant="h6" gutterBottom>
                            Role List
                        </Typography>
                        <TableContainer component={Paper} sx={{ marginTop: 3 }}>
                            <Table sx={{ borderCollapse: "collapse" }}>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: "#f5f5f5" }}>
                                        <TableCell sx={{ border: "1px solid #ccc" }}><strong>Sl No</strong></TableCell>
                                        <TableCell sx={{ border: "1px solid #ccc" }}><strong>Role Name</strong></TableCell>
                                        <TableCell sx={{ border: "1px solid #ccc" }}><strong>Action</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {roles.length > 0 ? (
                                        roles.map((role, index) => (
                                            <TableRow key={role.role_id} sx={{ bgcolor: index % 2 === 0 ? "#fafafa" : "white" }}>
                                                <TableCell sx={{ border: "1px solid #ccc" }}>{index + 1}</TableCell>
                                                <TableCell sx={{ border: "1px solid #ccc" }}>{role.role_name}</TableCell>
                                                <TableCell sx={{ border: "1px solid #ccc", display: "flex", gap: 1 }}>
                                                    {/* Edit Button */}
                                                    <IconButton color="primary" onClick={() => handleEdit(role)}>
                                                        <EditIcon />
                                                    </IconButton>
                                                    {/* Delete Button */}
                                                    <IconButton color="error" onClick={() => handleDelete(role)}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center">
                                                No roles found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                </Box>
            </Container>
        </AdminLayout>
    );
};

export default RoleForm;
