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

const ClientList = () => {
  const [approvedClients, setApprovedClients] = useState([]);
  const [unapprovedClients, setUnapprovedClients] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/users/approve_client/");
        const data = await response.json();

        if (response.ok) {
          setApprovedClients(data.approved_clients);
          setUnapprovedClients(data.unapproved_clients);
        } else {
          setMessage("Error fetching client data");
        }
      } catch (error) {
        setMessage("Error fetching client data");
      }
    };
    fetchClients();
  }, []);

  const approveClient = async (clientId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/approve_client/${clientId}/`, {
        method: "POST",
      });

      if (response.ok) {
        setUnapprovedClients(unapprovedClients.filter((client) => client.client_id !== clientId));
        const approvedClient = unapprovedClients.find((client) => client.client_id === clientId);
        setApprovedClients([...approvedClients, approvedClient]);
      } else {
        setMessage("Error approving client");
      }
    } catch (error) {
      setMessage("Error approving client");
    }
  };

  const deactivateClient = async (clientId) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/deactivate_client/${clientId}/`, {
        method: "POST",
      });

      if (response.ok) {
        setApprovedClients(approvedClients.filter((client) => client.cliet_id !== clientId));
        const deactivatedClient = approvedClients.find((client) => client.cliet_id === clientId);
        setUnapprovedClients([...unapprovedClients, deactivatedClient]);
      } else {
        setMessage("Error deactivating client");
      }
    } catch (error) {
      setMessage("Error deactivating client");
    }
  };

  return (
    <AdminLayout>
      <div style={{ padding: 20, maxWidth: "1200px", margin: "auto" }}>
        <Typography variant="h4" align="center" gutterBottom style={{ fontWeight: "bold", color: "#333" }}>
          Clients Management
        </Typography>

        {message && <Typography color="error">{message}</Typography>}

        <Card style={{ marginBottom: 20, padding: 20 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom style={{ fontWeight: "bold" }}>
              Approved Clients
            </Typography>
            <StyledTableContainer component={Paper}>
              <Table>
                <StyledTableHead>
                  <TableRow>
                    <TableCell>Profile</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </StyledTableHead>
                <TableBody>
                  {approvedClients.map((client) => (
                    <TableRow key={client.client_id}>
                      <TableCell>
                        <Avatar alt="Profile" src={client.profile_picture} />
                      </TableCell>
                      <TableCell>{client.user.first_name}</TableCell>
                      <TableCell>{client.user.email}</TableCell>
                      <TableCell>{client.phone_number}</TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>{client.address}</TableCell>
                      <TableCell>
                        <Button
                          variant="contained"
                          color="secondary"
                          onClick={() => deactivateClient(client.client_id)}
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
              Unapproved Clients
            </Typography>
            <StyledTableContainer component={Paper}>
              <Table>
                <StyledTableHead>
                  <TableRow>
                    <TableCell>Profile</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Company</TableCell>
                    <TableCell>Address</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </StyledTableHead>
                <TableBody>
                  {unapprovedClients.map((client) => (
                    <TableRow key={client.client_id}>
                      <TableCell>
                        <Avatar alt="Profile" src={client.profile_picture} />
                      </TableCell>
                      <TableCell>{client.user.first_name}</TableCell>
                      <TableCell>{client.user.email}</TableCell>
                      <TableCell>{client.phone_number}</TableCell>
                      <TableCell>{client.company_name}</TableCell>
                      <TableCell>{client.address}</TableCell>
                      <TableCell>
                        <Button variant="contained" color="primary" onClick={() => approveClient(client.client_id)}>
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

export default ClientList;
