import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TextField,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Typography,
  Grid,
  FormControl,
  InputLabel,
} from "@mui/material";
// import { toast } from "react-toastify"; // Success/Error messages
// import "react-toastify/dist/ReactToastify.css";
import AdminLayout from "../../layouts/AdminLayout";

// toast.configure();

const Report = () => {
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({
    from_date: "",
    to_date: "",
    status: "",
    client_id: "",
    team_id: "",
    search: "",
  });

  const [clients, setClients] = useState([]);
  const [teams, setTeams] = useState([]);

  // Fetch all projects
  const fetchProjects = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/report/", {
        params: filters,
      });
      setProjects(response.data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  // Fetch clients and teams for dropdowns
  const fetchClientsAndTeams = async () => {
    try {
      const clientsRes = await axios.get("http://localhost:8000/api/users/clients/");
      const teamsRes = await axios.get("http://localhost:8000/api/users/teams/");
      setClients(clientsRes.data);
      setTeams(teamsRes.data);
    } catch (error) {
      console.error("Error fetching clients or teams:", error);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchClientsAndTeams();
  }, []);

  // Auto-fetch projects on filter change
  useEffect(() => {
    fetchProjects();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // Handle report export (PDF/Excel)
  const exportReport = async (type) => {
    const url =
      type === "pdf"
        ? "http://localhost:8000/api/projects/export/pdf"
        : "http://localhost:8000/api/projects/export/excel";
    try {
      const response = await axios.get(url, { params: filters, responseType: "blob" });
      const file = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = file;
      link.setAttribute("download", `project_report.${type}`);
      document.body.appendChild(link);
      link.click();
    //   toast.success("Report downloaded successfully!", { position: toast.POSITION.TOP_RIGHT });
    } catch (error) {
      console.error("Error exporting report:", error);
    //   toast.error("Failed to download report. Please try again.");
    }
  };

  return (
    <AdminLayout>
      <div style={{ padding: "30px", maxWidth: "1200px", margin: "auto" }}>
        <Typography variant="h4" gutterBottom align="center" style={{ fontWeight: "bold", color: "#333" }}>
          📊 Project Reports
        </Typography>

        {/* Filters Card */}
        <Card style={{ marginBottom: "20px", padding: "20px", borderRadius: "10px", boxShadow: "0px 4px 10px rgba(0,0,0,0.1)" }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <TextField fullWidth type="date" name="from_date" label="From Date" InputLabelProps={{ shrink: true }} value={filters.from_date} onChange={handleFilterChange} />
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField fullWidth type="date" name="to_date" label="To Date" InputLabelProps={{ shrink: true }} value={filters.to_date} onChange={handleFilterChange} />
              </Grid>
              <Grid item xs={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select label="Status" name="status" value={filters.status} onChange={handleFilterChange}>
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Ongoing">Ongoing</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Client</InputLabel>
                  <Select label="Client" name="client_id" value={filters.client_id} onChange={handleFilterChange}>
                    <MenuItem value="">All Clients</MenuItem>
                    {clients.map((client) => (
                      <MenuItem key={client.client_id} value={client.client_id}>{client.company}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Team</InputLabel>
                  <Select label="Team" name="team_id" value={filters.team_id} onChange={handleFilterChange}>
                    <MenuItem value="">All Teams</MenuItem>
                    {teams.map((team) => (
                      <MenuItem key={team.team_id} value={team.team_id}>{team.team_name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField fullWidth type="text" name="search" label="Search Projects" value={filters.search} onChange={handleFilterChange} />
              </Grid>
              <Grid item xs={6} md={3}>
                <Button fullWidth variant="contained" color="primary" onClick={fetchProjects} style={{ height: "100%" }}>
                  🔍 Filter
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Table */}
        <Card style={{ padding: "20px", borderRadius: "10px", boxShadow: "0px 4px 10px rgba(0,0,0,0.1)" }}>
          <Table>
            <TableHead style={{ backgroundColor: "#007BFF", position: "sticky", top: 0, zIndex: 10 }}>
              <TableRow>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Project Name</TableCell>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Status</TableCell>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Deadline</TableCell>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Client</TableCell>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Team</TableCell>
                <TableCell style={{ color: "white", fontWeight: "bold" }}>Modules</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map((project, index) => (
                <TableRow key={project.project_id} style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white" }}>
                  <TableCell>{project.project_name}</TableCell>
                  <TableCell>{project.status}</TableCell>
                  <TableCell>{project.deadline}</TableCell>
                  <TableCell>{project.client}</TableCell>
                  <TableCell>{project.team}</TableCell>
                  <TableCell>
                    {project.modules && project.modules.length > 0 ? (
                      project.modules.map((module) => <div key={module.id}>{module.module_name} assigned to {module.assigned_to__user__first_name}</div>)
                    ) : "No Modules Assigned"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default Report;
