import React, { useState, useEffect } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { TextField, Button, MenuItem, Container, Typography, Box, Grid, Paper, List, ListItem, ListItemText, Alert, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";

const CreateTeam = () => {
  const [teamName, setTeamName] = useState("");
  const [employees, setEmployees] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [teamLead, setTeamLead] = useState("");
  const [teams, setTeams] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(null); // Track selected team for update
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEmployees();
    fetchTeams();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/employees1/");
      setEmployees(response.data || []);
    } catch (error) {
      setEmployees([]);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/teams/");
      setTeams(response.data || []);
    } catch (error) {
      setTeams([]);
    }
  };

  const handleRemoveMember = (id) => {
    setSelectedMembers(selectedMembers.filter((member) => member !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!teamName || selectedMembers.length === 0 || !teamLead) {
      setError("All fields are required!");
      return;
    }

    const teamData = {
      team_name: teamName,
      members: selectedMembers,
      team_lead: teamLead,
    };

    try {
      if (selectedTeamId) {
        // Update existing team
        await axios.put(`http://localhost:8000/api/users/createteam/${selectedTeamId}/`, teamData);
        setSuccess("Team updated successfully!");
      } else {
        // Create new team
        await axios.post("http://localhost:8000/api/users/createteam/", teamData);
        setSuccess("Team created successfully!");
      }

      setTeamName("");
      setSelectedMembers([]);
      setTeamLead("");
      setSelectedTeamId(null);
      fetchTeams();
    } catch (err) {
      setError("Error processing request.");
    }
  };

  const handleEdit = (team) => {
    setSelectedTeamId(team.team_id);
    setTeamName(team.team_name);
    setSelectedMembers(team.members.map((member) => member.emp_id));
    setTeamLead(team.team_lead.emp_id);
  };

  const handleDelete = async (teamId) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;

    try {
      await axios.delete(`http://localhost:8000/api/users/createteam/${teamId}/`);
      setSuccess("Team deleted successfully!");
      fetchTeams();
    } catch (err) {
      setError("Error deleting team.");
    }
  };

  return (
    <AdminLayout>
      <Container>
        <Box sx={{ p: 4, boxShadow: 3, borderRadius: 2, bgcolor: "white", mt: 3 }}>
          <Typography variant="h5" gutterBottom>
            {selectedTeamId ? "Update Team" : "Create Team"}
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={6}>
                <TextField label="Team Name" fullWidth value={teamName} onChange={(e) => setTeamName(e.target.value)} sx={{ mb: 2 }} required />

                <TextField select label="Select Members" fullWidth SelectProps={{ multiple: true }} value={selectedMembers} onChange={(e) => setSelectedMembers(e.target.value)} sx={{ mb: 2 }} required>
                  {employees.length > 0 ? (
                    employees.map((employee) => (
                      <MenuItem key={employee.emp_id} value={employee.emp_id}>
                        {employee.first_name || "Unknown"} - {employee.emp_role.role_name || "Role"}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>No employees</MenuItem>
                  )}
                </TextField>

                <TextField select label="Select Team Lead" fullWidth value={teamLead} onChange={(e) => setTeamLead(e.target.value)} sx={{ mb: 2 }} required>
                  {employees
                    .filter((emp) => selectedMembers.includes(emp.emp_id))
                    .map((emp) => (
                      <MenuItem key={emp.emp_id} value={emp.emp_id}>
                        {emp.first_name || "Unknown"} - {emp.emp_role.role_name || "Role"}
                      </MenuItem>
                    ))}
                </TextField>

                <Button type="submit" variant="contained" color={selectedTeamId ? "primary" : "success"} sx={{ mt: 2 }}>
                  {selectedTeamId ? "Update Team" : "Create Team"}
                </Button>
              </Grid>

              <Grid item xs={6}>
                <Paper sx={{ p: 2, boxShadow: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Selected Members
                  </Typography>
                  <List>
                    {selectedMembers.length > 0 ? (
                      selectedMembers.map((id) => {
                        const member = employees.find((emp) => emp.emp_id === id);
                        return (
                          <ListItem key={id} secondaryAction={
                            <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveMember(id)}>
                              <DeleteIcon />
                            </IconButton>
                          }>
                            <ListItemText primary={member.user.first_name || "Unknown"} secondary={member.emp_role.role_name || "Role"} />
                          </ListItem>
                        );
                      })
                    ) : (
                      <Typography color="textSecondary">No members selected</Typography>
                    )}
                  </List>
                </Paper>
              </Grid>
            </Grid>
          </form>
        </Box>

        {/* Created Teams Table */}
        <Box sx={{ mt: 5 }}>
          <Typography variant="h5" gutterBottom>
            Created Teams
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Team Name</TableCell>
                  <TableCell>Team Lead</TableCell>
                  <TableCell>Members</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teams.length > 0 ? (
                  teams.map((team) => (
                    <TableRow key={team.team_id}>
                      <TableCell>{team.team_name}</TableCell>
                      <TableCell>{team.team_lead?.user?.first_name || "Unknown"}</TableCell>
                      <TableCell>{team.members.map((member) => member.user?.first_name).join(", ")}</TableCell>
                      <TableCell>
                        <Button variant="outlined" color="primary" onClick={() => handleEdit(team)}>Edit</Button>
                        <IconButton color="error" onClick={() => handleDelete(team.team_id)} sx={{ ml: 1 }}>
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No teams available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Container>
    </AdminLayout>
  );
};

export default CreateTeam;
