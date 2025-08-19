import React, { useEffect, useState } from "react";
import { Box, Typography, Card, CardContent, Grid, LinearProgress } from "@mui/material";
import ClientLayout from "../../layouts/ClientLayout";
import axios from "axios";

const ClientDashboard = () => {
  const [quotations, setQuotations] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/clientdashboard/");
      setQuotations(response.data.quotations);
      setProjects(response.data.projects);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  return (
    <ClientLayout>
      <Box sx={{ padding: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", marginBottom: 2 }}>
          Client Dashboard
        </Typography>

        {/* Quotations Section */}
        <Typography variant="h5" sx={{ fontWeight: "bold", marginBottom: 2 }}>
          Your Quotations
        </Typography>
        <Grid container spacing={3}>
          {quotations.map((quotation) => (
            <Grid item xs={12} sm={6} md={4} key={quotation.quotation_id}>
              <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>{quotation.project_name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Amount: ${quotation.budget}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Status: {quotation.status}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Projects Section */}
        <Typography variant="h5" sx={{ fontWeight: "bold", marginTop: 4, marginBottom: 2 }}>
          Your Projects
        </Typography>
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} key={project.project_id}>
              <Card sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>{project.project_name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Status: {project.status}
                  </Typography>
                  
                  
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </ClientLayout>
  );
};

export default ClientDashboard;
