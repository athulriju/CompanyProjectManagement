import React, { useState, useEffect } from "react";
import axios from "axios";
import EmployeeLayout from "../../layouts/EmployeeLayout";
import {
  Container,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  TextField,
  Box,
  Typography,
  Paper,
} from "@mui/material";
import { styled } from "@mui/system";

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: "#f9f9f9",
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: "#d4edda",
  color: "#155724",
  fontWeight: "bold",
}));

const AssignedModules = () => {
  const [modules, setModules] = useState([]);
  const [progressForm, setProgressForm] = useState(null);
  const [progressData, setProgressData] = useState({
    module_id: "",
    progress_description: "",
    document: null,
  });

  useEffect(() => {
    fetchAssignedModules();
  }, []);

  const fetchAssignedModules = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/assignedmodule/");
      setModules(response.data);
    } catch (error) {
      console.error("Error fetching modules:", error);
    }
  };

  const handleUpdateClick = (moduleId) => {
    setProgressForm(moduleId);
  };

  const handleSubmitProgress = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("module", progressData.module_id);
    formData.append("progress_description", progressData.progress_description);
    if (progressData.document) {
      formData.append("document", progressData.document);
    }

    try {
      const response = await axios.post("http://localhost:8000/api/users/submitprogress/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(`Progress updated! New progress: ${response.data.progress_percentage}%`);
      setProgressForm(null);
      fetchAssignedModules();
    } catch (error) {
      console.error("Error updating progress:", error);
      alert("Failed to update progress.");
    }
  };

  return (
    <EmployeeLayout>
      <Container>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: "bold" }}>Assigned Modules</Typography>
        <TableContainer component={Paper} sx={{ boxShadow: 3, borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <StyledTableCell>Module Name</StyledTableCell>
                <StyledTableCell>Project</StyledTableCell>
                <StyledTableCell>Status</StyledTableCell>
                <StyledTableCell>Deadline</StyledTableCell>
                <StyledTableCell>Progress (%)</StyledTableCell>
                <StyledTableCell>Update Progress</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {modules.map((module) => (
                <React.Fragment key={module.module_id}>
                  <StyledTableRow>
                    <TableCell>{module.module_name}</TableCell>
                    <TableCell>{module.project.project_name}</TableCell>
                    <TableCell>{module.status}</TableCell>
                    <TableCell>{module.deadline}</TableCell>
                    <TableCell>
                     {module.progress_updates && module.progress_updates.length > 0
  ? module.progress_updates[module.progress_updates.length - 1].progress_percentage
  : 0}

                      %
                    </TableCell>
                    <TableCell>
                      <Button variant="contained" color="primary" size="small" onClick={() => handleUpdateClick(module.module_id)}>
                        Update
                      </Button>
                    </TableCell>
                  </StyledTableRow>

                  <TableRow>
                    <TableCell colSpan={5}>
                      <Typography variant="h6" sx={{ mt: 2 }}>Progress History</Typography>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <StyledTableCell>Date</StyledTableCell>
                            <StyledTableCell>Description</StyledTableCell>
                            <StyledTableCell>Progress (%)</StyledTableCell>
                            <StyledTableCell>Document</StyledTableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {module.progress_updates && module.progress_updates.length > 0 ? (
                            module.progress_updates.map((progress) => (
                              <StyledTableRow key={progress.update_id}>
                                <TableCell>{new Date(progress.timestamp).toLocaleDateString()}</TableCell>
                                <TableCell>{progress.progress_description}</TableCell>
                                <TableCell>{progress.progress_percentage}%</TableCell>
                                <TableCell>
                                  {progress.document ? (
                                    <a href={`http://localhost:8000${progress.document}`} target="_blank" rel="noopener noreferrer">
                                      View File
                                    </a>
                                  ) : (
                                    "No File"
                                  )}
                                </TableCell>
                              </StyledTableRow>
                            ))
                          ) : (
                            <StyledTableRow>
                              <TableCell colSpan={4}>No progress updates yet.</TableCell>
                            </StyledTableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableCell>
                  </TableRow>

                  {progressForm === module.module_id && (
                    <TableRow>
                      <TableCell colSpan={5}>
                        <Box component="form" onSubmit={handleSubmitProgress} sx={{ mt: 2 }}>
                          <TextField
                            label="Progress Description"
                            fullWidth
                            margin="normal"
                            onChange={(e) => setProgressData({ ...progressData, module_id: module.module_id, progress_description: e.target.value })}
                          />
                          <input
                            type="file"
                            accept=".pdf,.docx,.png,.jpg"
                            onChange={(e) => setProgressData({ ...progressData, document: e.target.files[0] })}
                          />
                          <Button variant="contained" color="secondary" type="submit" sx={{ mt: 2 }}>
                            Submit
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </EmployeeLayout>
  );
};

export default AssignedModules;
