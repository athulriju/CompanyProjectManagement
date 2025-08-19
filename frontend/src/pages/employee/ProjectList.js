import React, { useState, useEffect } from "react";
import axios from "axios";
import EmployeeLayout from "../../layouts/EmployeeLayout1";
import {
  Container,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Select,
  MenuItem,
  TextField,
  Box,
  Typography,
  Paper,
  TableContainer,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: "#f8f9fa",
  color: "#333",
  fontWeight: "bold",
}));

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState({});
  const [modules, setModules] = useState({});
  const [selectedModule, setSelectedModule] = useState({});
  const [selectedMember, setSelectedMember] = useState({});
  const [selectedDeadline, setSelectedDeadline] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/projectslist/");
      setProjects(response.data);
      fetchTeamMembers(response.data);
      fetchModules(response.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
      setError("Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamMembers = async (projects) => {
    const membersData = {};
    for (const project of projects) {
      if (project.team) {
        try {
          const response = await axios.get(`http://localhost:8000/api/users/team/${project.team.team_id}/members/`);
          membersData[project.team.team_id] = response.data;
        } catch (error) {
          console.error(`Error fetching members for team ${project.team.team_id}:`, error);
        }
      }
    }
    setTeamMembers(membersData);
  };

  const fetchModules = async (projects) => {
    const modulesData = {};
    for (const project of projects) {
      try {
        const response = await axios.get(`http://localhost:8000/api/users/assignmodule/${project.id}/`);
        modulesData[project.id] = response.data;
      } catch (error) {
        console.error(`Error fetching modules for project ${project.id}:`, error);
      }
    }
    setModules(modulesData);
  };

  const handleModuleChange = (projectId, moduleName) => {
    setSelectedModule((prev) => ({ ...prev, [projectId]: moduleName }));
  };

  const handleMemberChange = (projectId, memberId) => {
    setSelectedMember((prev) => ({ ...prev, [projectId]: memberId }));
  };

  const handleDeadlineChange = (projectId, deadline) => {
    const selectedDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      alert("Deadline must be today or a future date.");
      return;
    }

    setSelectedDeadline((prev) => ({ ...prev, [projectId]: deadline }));
  };

  const handleAssign = async (projectId) => {
    if (!selectedModule[projectId] || !selectedMember[projectId] || !selectedDeadline[projectId]) {
      alert("Please enter module name, select a team member, and choose a deadline!");
      return;
    }

    try {
      await axios.post("http://localhost:8000/api/users/assignmodule/", {
        project_id: projectId,
        module_name: selectedModule[projectId],
        assigned_to: selectedMember[projectId],
        deadline: selectedDeadline[projectId],
      });

      alert("Module assigned successfully!");
      fetchProjects(); // Refresh data
    } catch (error) {
      console.error("Error assigning module:", error);
      
    }
  };

  if (loading) return <CircularProgress sx={{ display: "block", margin: "auto", mt: 5 }} />;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <EmployeeLayout>
      <Container>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", mb: 3 }}>
          Project List
        </Typography>
        <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <StyledTableCell>Project Name</StyledTableCell>
                <StyledTableCell>Description</StyledTableCell>
                <StyledTableCell>Deadline</StyledTableCell>
                <StyledTableCell>Status</StyledTableCell>
                <StyledTableCell>Document</StyledTableCell>
                <StyledTableCell>Assigned Team</StyledTableCell>
                <StyledTableCell>Assign Modules</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map((project) => (
                <React.Fragment key={project.id}>
                  <TableRow hover>
                    <TableCell>{project.project_name}</TableCell>
                    <TableCell>{project.description}</TableCell>
                    <TableCell>{project.deadline}</TableCell>
                    <TableCell>{project.status}</TableCell>
                    <TableCell>
                      {project.document ? (
                        <a href={`http://localhost:8000${project.document}`} target="_blank" rel="noopener noreferrer">
                          View File
                        </a>
                      ) : (
                        "No File"
                      )}
                    </TableCell>
                    <TableCell>{project.team ? project.team.team_name : "Not Assigned"}</TableCell>
                    <TableCell>
                      {project.team && teamMembers[project.team.team_id] ? (
                        <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
                          <TextField
                            label="Module Name"
                            variant="outlined"
                            size="small"
                            value={selectedModule[project.id] || ""}
                            onChange={(e) => handleModuleChange(project.id, e.target.value)}
                          />
                          <Select
                            size="small"
                            displayEmpty
                            value={selectedMember[project.id] || ""}
                            onChange={(e) => handleMemberChange(project.id, e.target.value)}
                          >
                            <MenuItem value="">Select Member</MenuItem>
                            {teamMembers[project.team.team_id].map((member) => (
                              <MenuItem key={member.emp_id} value={member.emp_id}>
                                {member.user.first_name}
                              </MenuItem>
                            ))}
                          </Select>
                          <TextField
                            label="Deadline"
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            size="small"
                            value={selectedDeadline[project.id] || ""}
                            onChange={(e) => handleDeadlineChange(project.id, e.target.value)}
                          />
                          <Button variant="contained" color="primary" size="small" onClick={() => handleAssign(project.id)}>
                            Assign
                          </Button>
                        </Box>
                      ) : (
                        "No Team Assigned"
                      )}
                    </TableCell>
                  </TableRow><TableRow>
                    <TableCell colSpan={7}>
                      <Typography variant="h6" sx={{ mt: 2 }}>Assigned Modules</Typography>
                      <Table size="small" sx={{ mt: 1 }}>
                        <TableHead>
                          <TableRow>
                            <StyledTableCell>Module Name</StyledTableCell>
                            <StyledTableCell>Assigned To</StyledTableCell>
                            <StyledTableCell>Status</StyledTableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {modules[project.id]?.length ? (
                            modules[project.id].map((mod) => (
                              <TableRow key={mod.module_id}>
                                <TableCell>{mod.module_name}</TableCell>
                                <TableCell>{mod.assigned_to.user.first_name}</TableCell>
                                <TableCell>{mod.status}</TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={3}>No modules assigned yet.</TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </EmployeeLayout>
  );
};




export default ProjectList;
