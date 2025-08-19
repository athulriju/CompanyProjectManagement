import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  Avatar,
  Button,
  Typography,
  Card,
  CardContent,
} from "@mui/material";
import { styled } from "@mui/system";

const StyledTableContainer = styled(TableContainer)({
  marginTop: 20,
  borderRadius: 10,
  boxShadow: "0px 4px 10px rgba(0,0,0,0.1)",
});

const StyledTableHead = styled(TableHead)({
  backgroundColor: "#34495e",
  "& th": {
    color: "white",
    fontWeight: "bold",
  },
});

const EmployeesList = () => {
  const [approvedEmployees, setApprovedEmployees] = useState([]);
  const [unapprovedEmployees, setUnapprovedEmployees] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/users/approve_employees/");
        const data = await response.json();

        if (response.ok) {
          setApprovedEmployees(data.approved_employees);
          setUnapprovedEmployees(data.unapproved_employees);
        } else {
          setMessage("Error fetching employee data");
        }
      } catch (error) {
        setMessage("Error fetching employee data");
      }
    };

    fetchEmployees();
  }, []);

  const approveEmployee = async (empId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/approve_employees/${empId}/`, {
        method: "POST",
      });

      if (response.ok) {
        setUnapprovedEmployees(unapprovedEmployees.filter((employee) => employee.emp_id !== empId));
        const approvedEmployee = unapprovedEmployees.find((employee) => employee.emp_id === empId);
        setApprovedEmployees([...approvedEmployees, approvedEmployee]);
      } else {
        setMessage("Error approving employee");
      }
    } catch (error) {
      setMessage("Error approving employee");
    }
  };

  const deactivateEmployee = async (empId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/deactivate_employee/${empId}/`, {
        method: "POST",
      });

      if (response.ok) {
        setApprovedEmployees(approvedEmployees.filter((employee) => employee.emp_id !== empId));
        const deactivatedEmployee = approvedEmployees.find((employee) => employee.emp_id === empId);
        setUnapprovedEmployees([...unapprovedEmployees, deactivatedEmployee]);
      } else {
        setMessage("Error deactivating employee");
      }
    } catch (error) {
      setMessage("Error deactivating employee");
    }
  };

  return (
    <AdminLayout>
      <div style={{ padding: 20, maxWidth: "1200px", margin: "auto" }}>
        <Typography variant="h4" align="center" gutterBottom style={{ fontWeight: "bold", color: "#333" }}>
          Employeess Management
        </Typography>

        {message && <Typography color="error">{message}</Typography>}

        <Card style={{ marginBottom: 20, padding: 20 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom style={{ fontWeight: "bold" }}>
              Approved Employees
            </Typography>
            <StyledTableContainer component={Paper}>
              <Table>
                <StyledTableHead>
                  <TableRow>
                    <TableCell>Profile</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </StyledTableHead>
                <TableBody>
                  {approvedEmployees.map((employee) => (
                    <TableRow key={employee.emp_id}>
                      <TableCell>
                        <Avatar alt="Profile" src={employee.profile_picture} />
                      </TableCell>
                      <TableCell>{employee.user.first_name}</TableCell>
                      <TableCell>{employee.user.email}</TableCell>
                      <TableCell>{employee.phone_number}</TableCell>
                      <TableCell>{employee.emp_role.role_name}</TableCell>
                      <TableCell>{employee.address}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="secondary"
                          onClick={() => deactivateEmployee(employee.emp_id)}
                        >
                          Deactivate
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </StyledTableContainer>
          </CardContent>
        </Card>

        <Card style={{ padding: 20 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom style={{ fontWeight: "bold" }}>
              Unapproved Employees
            </Typography>
            <StyledTableContainer component={Paper}>
              <Table>
                <StyledTableHead>
                  <TableRow>
                    <TableCell>Profile</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </StyledTableHead>
                <TableBody>
                  {unapprovedEmployees.map((employee) => (
                    <TableRow key={employee.emp_id}>
                      <TableCell>
                        <Avatar alt="Profile" src={employee.profile_picture} />
                      </TableCell>
                      <TableCell>{employee.user.first_name}</TableCell>
                      <TableCell>{employee.user.email}</TableCell>
                      <TableCell>{employee.phone_number}</TableCell>
                      <TableCell>{employee.emp_role.role_name}</TableCell>
                      <TableCell>{employee.address}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => approveEmployee(employee.emp_id)}
                        >
                          Approve
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </StyledTableContainer>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default EmployeesList;
