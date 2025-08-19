import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import { Grid, Card, CardContent, Typography, CircularProgress, Paper } from "@mui/material";
import { Link } from "react-router-dom";
import PeopleIcon from "@mui/icons-material/People";
import BusinessIcon from "@mui/icons-material/Business";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DescriptionIcon from "@mui/icons-material/Description";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import GroupIcon from "@mui/icons-material/Group";
import axios from "axios";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [overdueProjects, setOverdueProjects] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:8000/api/users/dashboard-stats/")
      .then((response) => {
        if (response.data) {
          setStats(response.data);

          // Filter overdue projects
          const today = new Date();
          const overdue = response.data.projects?.filter(
            (project) => new Date(project.deadline) < today
          );
          setOverdueProjects(overdue);
        } else {
          setError("No data received");
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching stats", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <CircularProgress />;
  }

  const cards = [
    { title: "Employees", icon: <CheckCircleIcon />, link: "/admin/approve_employees", count: stats?.pendingEmployeeApprovals || 0 },
    { title: "Clients", icon: <CheckCircleIcon />, link: "/admin/approve_clients", count: stats?.pendingClientApprovals || 0 },
    { title: "Quotations", icon: <DescriptionIcon />, link: "/admin/approve_quotations", count: stats?.totalQuotations || 0 },
    { title: "Projects", icon: <FolderOpenIcon />, link: "/admin/projectassign", count: stats?.totalProjects || 0 },
    { title: "Teams", icon: <GroupIcon />, link: "/admin/createteam", count: stats?.totalTeams || 0 },
  ];

  return (
    <AdminLayout>
      <Grid container spacing={3} style={{ padding: 20 }}>
        {cards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Link to={card.link} style={{ textDecoration: "none" }}>
              <Card sx={{ textAlign: "center", padding: 3, boxShadow: 3, transition: "0.3s", "&:hover": { boxShadow: 6 } }}>
                <CardContent>
                  {card.icon}
                  <Typography variant="h6" mt={2}>{card.title}</Typography>
                  <Typography variant="h4" mt={1}>{card.count}</Typography>
                </CardContent>
              </Card>
            </Link>
          </Grid>
        ))}
      </Grid>

      {/* 🚨 Overdue Projects Reminder Box */}
      <Grid container spacing={3} style={{ padding: 20 }}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, textAlign: "center", boxShadow: 3, borderRadius: 2, backgroundColor: "#ffcc80" }}>
            <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>🚨 Overdue Projects</Typography>
            {overdueProjects.length > 0 ? (
              overdueProjects.map((project, index) => (
                <Typography key={index} variant="body1" sx={{ fontWeight: "bold" }}>
                  {project.project_name} - Due on {new Date(project.deadline).toDateString()}
                </Typography>
              ))
            ) : (
              <Typography>No overdue projects!</Typography>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Project List with Modules & Teams */}
      <Grid container spacing={3} style={{ padding: 20 }}>
        <Grid item xs={12}>
          <Typography variant="h5">Project List with Modules & Teams</Typography>
        </Grid>
        {stats.projects?.map((project, index) => (
          <Grid item xs={12} md={6} key={index}>
            <Card sx={{ boxShadow: 3, padding: 2 }}>
              <CardContent>
                <Typography variant="h6">{project.project_name}</Typography>
                <Typography variant="body2">{project.description}</Typography>
                <Typography variant="subtitle1">Status: {project.status}</Typography>
                <Typography variant="subtitle2">Deadline: {new Date(project.deadline).toDateString()}</Typography>
                <Typography variant="subtitle2">Team: {project.team_name}</Typography>
                <Typography variant="subtitle2">Modules:</Typography>
                <ul>
                  {project.modules?.map((module, idx) => (
                    <li key={idx}>{module.module_name} - {module.status} ({module.progress_percentage}%)</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </AdminLayout>
  );
};

export default Dashboard;
