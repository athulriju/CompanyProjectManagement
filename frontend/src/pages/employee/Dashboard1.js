import EmployeeLayout1 from "../../layouts/EmployeeLayout1";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Container, Typography, Grid, Card, CardContent, Paper, Box, Tooltip 
} from "@mui/material";
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend 
} from "recharts";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [modules, setModules] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
    fetchModules();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/projectslist/");
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  const fetchModules = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/assignmodule/");
      setModules(response.data);
    } catch (error) {
      console.error("Error fetching modules:", error);
    }
  };

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];
  
  const projectStatusData = [
    { name: "In Progress", value: projects.filter(p => p.status === "Ongoing").length },
    { name: "Completed", value: projects.filter(p => p.status === "Completed").length },
    { name: "Pending", value: projects.filter(p => p.status === "Pending").length }
  ];

  const moduleStatusData = [
    { name: "Not Started", value: modules.filter(m => m.status === "Not Started").length },
    { name: "In Progress", value: modules.filter(m => m.status === "In Progress").length },
    { name: "Completed", value: modules.filter(m => m.status === "completed").length }
  ];

  // Filter overdue projects and modules
  const currentDate = new Date();

  const overdueProjects = projects.filter(p => new Date(p.deadline) < currentDate);
  const overdueModules = modules.filter(m => new Date(m.deadline) < currentDate);

  return (
    <EmployeeLayout1>
      <Container>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", mb: 3 }}>Dashboard</Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { title: "Projects", count: projects.length, path: "/employee/projects" },
            { title: "Modules", count: modules.length, path: "/employee/modules" },
            { title: "Teams", count: "View", path: "/employee/viewteam" },
            { title: "Chat", count: "Open", path: "/employee/selectchat" } // New Chat Feature
          ].map((item, index) => (
            <Grid item xs={12} sm={4} key={index}>
              <Card 
                sx={{ 
                  textAlign: "center", 
                  cursor: "pointer", 
                  transition: "0.3s", 
                  '&:hover': { transform: "scale(1.05)" } 
                }}
                onClick={() => navigate(item.path)}
              >
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: "bold" }}>{item.title}</Typography>
                  <Typography variant="h4" sx={{ fontWeight: "bold", color: "#1976d2" }}>{item.count}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>Project Status</Typography>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={projectStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {projectStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>Module Status</Typography>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={moduleStatusData}>
                  <XAxis dataKey="name" stroke="#555" />
                  <YAxis allowDecimals={false} />
                  <Tooltip cursor={{ fill: "#f0f0f0" }} />
                  <Legend />
                  <Bar dataKey="value" fill="#82ca9d" barSize={40} radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>

        {/* Overdue Projects Reminder */}
        <Grid container spacing={4} sx={{ mt: 3 }}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2, backgroundColor: "#ffcccb" }}>
              <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>Overdue Projects</Typography>
              {overdueProjects.length > 0 ? (
                overdueProjects.map((project, index) => (
                  <Typography key={index} variant="body1" sx={{ fontWeight: "bold" }}>
                    {project.project_name} - Due on {project.deadline}
                  </Typography>
                ))
              ) : (
                <Typography>No overdue projects!</Typography>
              )}
            </Paper>
          </Grid>

          {/* Overdue Modules Reminder */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2, backgroundColor: "#f9c74f" }}>
              <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>Overdue Modules</Typography>
              {overdueModules.length > 0 ? (
                overdueModules.map((module, index) => (
                  <Typography key={index} variant="body1" sx={{ fontWeight: "bold" }}>
                    {module.module_name} - Due on {module.deadline} - Assigned to {module.assigned_to.user.first_name}
                  </Typography>
                ))
              ) : (
                <Typography>No overdue modules!</Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </EmployeeLayout1>
  );
};

export default Dashboard;
