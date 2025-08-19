import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import EmployeeLayout1 from "../../layouts/EmployeeLayout1";
import {
  Container, Typography, Table, TableHead, TableBody, TableRow, TableCell,
  Paper, CircularProgress, Box, Divider
} from "@mui/material";

const ViewTeam = () => {
  const { team_id } = useParams();
  const [team, setTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [members, setMembers] = useState([]);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTeamDetails();
  }, []);

  const fetchTeamDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/users/teamdetails/`);
      setTeam(response.data.team);
      setProjects(response.data.projects);
      setMembers(response.data.members);
      setModules(response.data.modules);
    } catch (error) {
      console.error("Error fetching team details:", error);
      setError("Failed to fetch team details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />;
  if (error) return <Typography color="error" sx={{ textAlign: "center", mt: 4 }}>{error}</Typography>;

  return (
    <EmployeeLayout1>
      <Container sx={{ mt: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", textAlign: "center", color: "#2c3e50" }}>
          Team Details
        </Typography>

        {/* Team Info */}
        {team && (
          <Paper elevation={3} sx={{ p: 3, mt: 3, borderRadius: 2, bgcolor: "#f9f9f9" }}>
            <Typography variant="h6" sx={{ color: "#2980b9", fontWeight: "bold" }}>
              Team Name: {team.team_name}
            </Typography>
            <Typography variant="subtitle1" sx={{ color: "#34495e" }}>
              Team Lead: {team.team_lead.user.first_name}
            </Typography>
          </Paper>
        )}

        {/* Team Members */}
        <Paper elevation={3} sx={{ p: 3, mt: 3, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ color: "#16a085", fontWeight: "bold" }}>
            Team Members
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#ecf0f1" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Designation</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.emp_id} hover>
                  <TableCell>{member.user.first_name}</TableCell>
                  <TableCell>{member.emp_role ? member.emp_role.role_name : "No Role Assigned"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        {/* Assigned Projects */}
        <Paper elevation={3} sx={{ p: 3, mt: 3, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ color: "#e67e22", fontWeight: "bold" }}>
            Assigned Projects
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#ecf0f1" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Project Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Description</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Deadline</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id} hover>
                  <TableCell>{project.project_name}</TableCell>
                  <TableCell>{project.description}</TableCell>
                  <TableCell>{project.deadline}</TableCell>
                  <TableCell>{project.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>

        {/* Modules Assigned to Members */}
        <Paper elevation={3} sx={{ p: 3, mt: 3, borderRadius: 2 }}>
          <Typography variant="h6" sx={{ color: "#9b59b6", fontWeight: "bold" }}>
            Modules Assigned to Team Members
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#ecf0f1" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Member</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Module Name</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {modules.map((item) =>
                item.modules.map((mod) => (
                  <TableRow key={mod.id} hover>
                    <TableCell>{item.member.user.first_name}</TableCell>
                    <TableCell>{mod.module_name}</TableCell>
                    <TableCell>{mod.status}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Paper>
      </Container>
    </EmployeeLayout1>
  );
};

export default ViewTeam;
