import React, { useState, useEffect } from "react";
import axios from "axios";
import AdminLayout from "../../layouts/AdminLayout";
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
  Typography,
  Paper,
  TableContainer,
  Box,
  Stack,
} from "@mui/material";

const ProjectList = () => {
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState({});

  useEffect(() => {
    fetchProjects();
    fetchTeams();
  }, [selectedTeam]);  // Re-fetch when a team is selected
  
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/api/users/notifications/`);
        setNotifications(response.data);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };
  
    fetchNotifications();
  }, []);
  
  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/projects/");
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const fetchTeams = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/teams1/");
      setTeams(response.data);
    } catch (error) {
      console.error("Error fetching teams:", error);
    }
  };

  const handleAssign = async (projectId) => {
    console.log("Assigning Project ID:", selectedTeam[projectId]);
    if (!selectedTeam[projectId]) {
      alert("Please select a team first!");
      return;
    }

    try {
      await axios.post("http://localhost:8000/api/users/projectassign/", {
        project_id: projectId,
        team_id: selectedTeam[projectId],
      });
      console.log(projectId)
      console.log(selectedTeam[projectId])
      alert("Project assigned successfully!");
      fetchProjects();
    } catch (error) {
      
      console.error("Error assigning project:", error);
      alert("Failed to assign project.");
    }
  };

  const handleMarkComplete = async (projectId) => {
    try {
      await axios.put(`http://localhost:8000/api/users/projectupdate/${projectId}/`, {
        status: "Completed",
      });
      alert("Project marked as completed!");
      fetchProjects();
    } catch (error) {
      console.error("Error updating project status:", error);
    }
  };

  return (
    <AdminLayout>
      <Container>
        <Box sx={{ my: 4, textAlign: "center" }}>
          <Typography variant="h4" sx={{ fontWeight: "bold", color: "#2c3e50" }}>
            Project List
          </Typography>
        </Box>
        <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: "#34495e" }}>
              <TableRow>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Project Name</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Description</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Budget</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Deadline</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Client</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Status</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Assigned Team</TableCell>
                <TableCell sx={{ color: "#ecf0f1", fontWeight: "bold" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.project_id} hover>
                  <TableCell>{project.project_name}</TableCell>
                  <TableCell>{project.description}</TableCell>
                  <TableCell>${project.budget}</TableCell>
                  <TableCell>{project.deadline}</TableCell>
                  <TableCell>{project.client}</TableCell>
                  <TableCell>{project.status}</TableCell>
                  <TableCell>{project.team || "Not Assigned"}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {!project.team && (
                        <>
                          <Select
                            value={selectedTeam[project.project_id] || ""}
                            onChange={(e) => setSelectedTeam({ ...selectedTeam, [project.project_id]: e.target.value })}
                            sx={{ minWidth: 120 }}
                          >
                            <MenuItem selected value="">Select Team</MenuItem>
                            {teams.map((team) => (
                              <MenuItem key={team.team_id} value={team.team_id}>
                                {team.team_name}
                              </MenuItem>
                            ))}
                          </Select>
                          <Button
                            variant="contained"
                            sx={{ backgroundColor: "#27ae60", color: "white" }}
                            onClick={() => handleAssign(project.project_id)}
                          >
                            Assign
                          </Button>
                        </>
                      )}
                      {project.status !== "Completed" && (
                        <Button
                          variant="contained"
                          sx={{ backgroundColor: "#e74c3c", color: "white" }}
                          onClick={() => handleMarkComplete(project.project_id)}
                        >
                          Mark as Complete
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </AdminLayout>
  );
};

export default ProjectList;
