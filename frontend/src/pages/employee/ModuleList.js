import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import EmployeeLayout1 from "../../layouts/EmployeeLayout1";
import { 
  Container, 
  Typography, 
  Table, 
  TableHead, 
  TableBody, 
  TableRow, 
  TableCell, 
  Paper, 
  Button, 
  TableContainer 
} from "@mui/material";
import { styled } from "@mui/material/styles";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: "#f8f9fa",
  color:"#333",
  fontWeight: "bold",
}));

const ModuleList = () => {
  const { team_id } = useParams();
  const [team, setTeam] = useState(null);

  useEffect(() => {
    fetchTeamDetails();
  }, []);

  const fetchTeamDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/users/moduledetails/`);
      setTeam(response.data);
    } catch (error) {
      console.error("Error fetching team details:", error);
    }
  };

  const markAsCompleted = async (moduleId) => {
    try {
      await axios.post(`http://localhost:8000/api/users/progress/complete/${moduleId}/`);
      alert("Module marked as completed!");
      fetchTeamDetails(); // Refresh data after update
    } catch (error) {
      console.error("Error updating progress:", error);
    }
  };

  return (
    <EmployeeLayout1>
      <Container>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", mb: 3 }}>
          Team Details
        </Typography>

        {team && (
          <Paper sx={{ p: 2, mb: 3, borderRadius: 2, boxShadow: 3 }}>
            <Typography variant="h6">Team Name: {team.team_name}</Typography>
            <Typography variant="subtitle1">Team Lead: {team.team_lead}</Typography>
          </Paper>
        )}

        {team?.projects.map((project) => (
          <Paper sx={{ p: 2, mb: 3, borderRadius: 2, boxShadow: 3 }} key={project.project_id}>
            <Typography variant="h6" gutterBottom>{project.project_name}</Typography>
            <Typography variant="subtitle1" gutterBottom>{project.description}</Typography>
            <Typography variant="subtitle2">Deadline: {project.deadline}</Typography>
            <Typography variant="subtitle2">Status: {project.status}</Typography>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Module Name</StyledTableCell>
                    <StyledTableCell>Assigned To</StyledTableCell>
                    <StyledTableCell>Status</StyledTableCell>
                    <StyledTableCell>Progress (%)</StyledTableCell>
                    <StyledTableCell>Document</StyledTableCell>
                    <StyledTableCell>Action</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {project.modules.map((mod) => (
                    <TableRow key={mod.module_id} hover>
                      <TableCell>{mod.module_name}</TableCell>
                      <TableCell>{mod.assigned_to}</TableCell>
                      <TableCell>{mod.status}</TableCell>
                      <TableCell>{mod.progress_percentage}%</TableCell>
                      <TableCell>
                        {mod.document ? (
                          <a href={`http://localhost:8000${mod.document}`} target="_blank" rel="noopener noreferrer">
                            View File
                          </a>
                        ) : (
                          "No File"
                        )}
                      </TableCell>
                      <TableCell>
                        {mod.progress_percentage < 100 && (
                          <Button
                            variant="contained"
                            color="success"
                            onClick={() => markAsCompleted(mod.module_id)}
                          >
                            Mark as Completed
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        ))}
      </Container>
    </EmployeeLayout1>
  );
};

export default ModuleList;
