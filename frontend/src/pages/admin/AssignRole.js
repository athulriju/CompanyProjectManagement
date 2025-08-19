import React, { useState, useEffect } from "react";
import { TextField, Button, Container, Typography, Box, Alert, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, IconButton } from "@mui/material";
import AdminLayout from "../../layouts/AdminLayout";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";

const AssignRole = () => {
    const [assignForm, setAssignForm] = useState({ employee_id: "", role_id: "" });
    const [roles, setRoles] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [assignedRoles, setAssignedRoles] = useState([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [editingAssignedId, setEditingAssignedId] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await axios.get("http://localhost:8000/api/users/assignrole/");
            setRoles(response.data.roles);
            setEmployees(response.data.employees);
            setAssignedRoles(response.data.assignedroles);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleAssignChange = (e) => setAssignForm({ ...assignForm, [e.target.name]: e.target.value });

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!assignForm.employee_id || !assignForm.role_id) {
            setError("Please select both an employee and a role.");
            return;
        }

        try {
            if (editingAssignedId) {
                await axios.put(`http://localhost:8000/api/users/modifyrole/${editingAssignedId}/`, assignForm);
                setSuccess("Assigned role updated successfully!");
            } else {
                await axios.post("http://localhost:8000/api/users/assignrole/", assignForm);
                setSuccess("Role assigned successfully!");
            }

            setAssignForm({ employee_id: "", role_id: "" });
            setEditingAssignedId(null);
            fetchData();
        } catch (err) {
            setError("Error processing request.");
        }
    };

    const handleEditAssigned = (assigned) => {
        setAssignForm({ employee_id: assigned.emp_id, role_id: assigned.emp_role__role_id });
        setEditingAssignedId(assigned.emp_id);
    };

    const handleDeleteAssigned = async (id) => {
        try {
            await axios.delete(`http://localhost:8000/api/users/modifyrole/${id}/`);
            setSuccess("Assigned role deleted successfully!");
            fetchData();
        } catch (err) {
            setError("Error deleting assigned role.");
        }
    };

    return (
        <AdminLayout>
            <Container maxWidth={false}>
                <Box sx={{ mt: -7, position: "absolute", p: 3, boxShadow: 3, borderRadius: 2, bgcolor: "white" }}>
                    <Typography variant="h5">Assign Role to Employee</Typography>

                    {error && <Alert severity="error">{error}</Alert>}
                    {success && <Alert severity="success">{success}</Alert>}

                    {/* Assign Role */}
                    <form onSubmit={handleAssignSubmit}>
                        <TextField
                            select
                            label="Select Employee"
                            name="employee_id"
                            value={assignForm.employee_id}
                            onChange={handleAssignChange}
                            sx={{ width: "550px", mr: 2 }}
                            required
                        >
                            {employees.map((emp) => (
                                <MenuItem key={emp.emp_id} value={emp.emp_id}>
                                    {emp.user__first_name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            select
                            label="Select Role"
                            name="role_id"
                            value={assignForm.role_id}
                            onChange={handleAssignChange}
                            sx={{ width: "550px" }}
                            required
                        >
                            {roles.map((role) => (
                                <MenuItem key={role.role_id} value={role.role_id}>
                                    {role.role_name}
                                </MenuItem>
                            ))}
                        </TextField>

                        <Button type="submit" variant="contained" color={editingAssignedId ? "secondary" : "success"} sx={{ ml: 2 }}>
                            {editingAssignedId ? "Update" : "Assign"}
                        </Button>
                    </form>

                    <Divider sx={{ my: 4, borderColor: "#ccc" }} />

                    {/* Assigned Role Table */}
                    <Typography variant="h6">Assigned Roles</Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Employee Name</TableCell>
                                    <TableCell>Role</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {assignedRoles.map((assigned) => (
                                    <TableRow key={assigned.emp_id}>
                                        <TableCell>{assigned.user__first_name}</TableCell>
                                        <TableCell>{assigned.emp_role__role_name}</TableCell>
                                        <TableCell>
                                            <IconButton onClick={() => handleEditAssigned(assigned)}><EditIcon /></IconButton>
                                            <IconButton color="error" onClick={() => handleDeleteAssigned(assigned.emp_id)}><DeleteIcon /></IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </Container>
        </AdminLayout>
    );
};

export default AssignRole;
