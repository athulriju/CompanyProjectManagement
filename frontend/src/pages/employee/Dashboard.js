import React, { useState, useEffect } from "react";
import axios from "axios";
import EmployeeLayout from "../../layouts/EmployeeLayout";
import {
  Container,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Grid,
  Paper,
  Box,
} from "@mui/material";
import { styled } from "@mui/system";

const StatusBox = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  textAlign: "center",
  fontWeight: "bold",
  borderRadius: "10px",
  boxShadow: "0px 4px 10px rgba(0,0,0,0.1)",
}));

const TeamMemberDashboard = () => {
  const [modules, setModules] = useState([]);
  const [overdueModules, setOverdueModules] = useState([]);

  useEffect(() => {
    fetchAssignedModules();
  }, []);

  const fetchAssignedModules = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/assignedmodule/");
      setModules(response.data);
      
      // Filter overdue modules
      const today = new Date();
      const overdue = response.data.filter(module => new Date(module.deadline) < today);
      setOverdueModules(overdue);

    } catch (error) {
      console.error("Error fetching assigned modules:", error);
    }
  };

  return (
    <EmployeeLayout>
      <Container>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold" }}>Team Member Dashboard</Typography>

        {/* Overdue Modules Reminder Box */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2, backgroundColor: "#f9c74f" }}>
              <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>Overdue Modules</Typography>
              {overdueModules.length > 0 ? (
                overdueModules.map((module, index) => (
                  <Typography key={index} variant="body1" sx={{ fontWeight: "bold" }}>
                    {module.module_name} - Due on {new Date(module.deadline).toDateString()}
                  </Typography>
                ))
              ) : (
                <Typography>No overdue modules!</Typography>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Assigned Modules */}
        <Grid container spacing={3}>
          {modules.map((module) => (
            <Grid item xs={12} md={6} key={module.module_id}>
              <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>{module.module_name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Project: {module.project.project_name}
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2">Status: {module.status}</Typography>
                    <LinearProgress
                      variant="determinate"
                      value={module.progress_updates.length > 0 ? module.progress_updates[module.progress_updates.length - 1].progress_percentage : 0}
                      sx={{ height: 8, borderRadius: 5, mt: 1, backgroundColor: "#e0e0e0" }}
                    />
                    <Typography variant="caption">
                      {module.progress_updates.length > 0 ? module.progress_updates[module.progress_updates.length - 1].progress_percentage : 0}% Completed
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </EmployeeLayout>
  );
};

export default TeamMemberDashboard;
