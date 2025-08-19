import React, { useState, useEffect } from "react";
import axios from "axios";
import { List, ListItem, ListItemText, Paper, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

const SelectChat = () => {
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get("http://localhost:8000/api/users/employees/");
      setEmployees(response.data);
      console.log(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  // Filter employees with a defined role
  const validEmployees = employees.filter((employee) => employee.role);

  return (
    <Paper sx={{ p: 3, maxWidth: 600, margin: "auto", mt: 3 }}>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
        Select Employee to Chat
      </Typography>
      <List>
        {validEmployees.length > 0 ? (
          validEmployees.map((employee) => (
            <ListItem
              key={employee?.emp_id}
              button
              onClick={() => navigate(`/employee/chat/${employee.emp_id}`)}
            >
              <ListItemText
                primary={employee.name || "Unknown"}
                secondary={employee.role}
              />
            </ListItem>
          ))
        ) : (
          <ListItem>
            <ListItemText primary="No employees found" />
          </ListItem>
        )}
      </List>
    </Paper>
  );
};

export default SelectChat;
