import React, { useEffect, useState } from "react";
import AdminLayout from "../../layouts/AdminLayout";
import {
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper,
  Button, Typography, Box, Chip, TextField
} from "@mui/material";

const ApproveQuotation = () => {
  const [quotations, setQuotations] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/users/clientquotationlist/");
        const data = await response.json();
        if (response.ok) {
          // Add estimate and deadline fields to each quotation item
          const updatedData = data.quotations.map((quotation) => ({
            ...quotation,
            estimateAmount: "",
            estimatedDeadline: ""
          }));
          setQuotations(updatedData);
        } else {
          console.error("Error response:", data);
          setMessage("Error fetching quotations");
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage("Error fetching quotations");
      }
    };

    fetchQuotations();
  }, []);

  const handleInputChange = (id, field, value) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const approveQuotation = async (quotationId) => {
    const quotation = quotations.find((q) => q.id === quotationId);
    if (!quotation.estimateAmount || !quotation.estimatedDeadline) {
      setMessage("Please enter estimate amount and deadline before approving.");
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/users/approvequotation/${quotationId}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          estimate_amount: quotation.estimateAmount,
          estimated_deadline: quotation.estimatedDeadline
        })
      });

      if (response.ok) {
        setQuotations(
          quotations.map((q) =>
            q.id === quotationId ? { ...q, status: "Approved" } : q
          )
        );
        setMessage("");
      } else {
        setMessage("Error approving quotation");
      }
    } catch (error) {
      setMessage("Error approving quotation");
    }
  };

  return (
    <AdminLayout>
      <Box sx={{ padding: 3 }}>
        {message && <Typography color="error">{message}</Typography>}
        <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold", color: "#2c3e50" }}>Client Quotations</Typography>
        <TableContainer component={Paper} sx={{ marginBottom: 5, boxShadow: 3, borderRadius: 2 }}>
          <Table>
            <TableHead sx={{ backgroundColor: "#34495e" }}>
              <TableRow>
                <TableCell sx={{ color: "#ecf0f1" }}>Quotation ID</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Project Name</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Amount</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Description</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Document</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Estimate Amount</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Estimated Deadline</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Status</TableCell>
                <TableCell sx={{ color: "#ecf0f1" }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quotations.map((quotation) => (
                <TableRow key={quotation.id} hover>
                  <TableCell>{quotation.id}</TableCell>
                  <TableCell>{quotation.project_name}</TableCell>
                  <TableCell>${quotation.budget}</TableCell>
                  <TableCell>{quotation.description}</TableCell>
                  <TableCell>
                    {quotation.document ? (
                      <a href={`http://localhost:8000${quotation.document}`} target="_blank" rel="noopener noreferrer">
                        View File
                      </a>
                    ) : (
                      "No File"
                    )}
                  </TableCell>

                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      placeholder="Estimate Amount"
                      value={quotation.estimateAmount}
                      onChange={(e) => handleInputChange(quotation.id, "estimateAmount", e.target.value)}
                    />
                  </TableCell>

                  <TableCell>
                    <TextField
                      size="small"
                      type="date"
                      value={quotation.estimatedDeadline}
                      onChange={(e) => handleInputChange(quotation.id, "estimatedDeadline", e.target.value)}
                    />
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={quotation.status}
                      sx={{ backgroundColor: quotation.status === "Approved" ? "#27ae60" : "#e74c3c", color: "white" }}
                    />
                  </TableCell>

                  <TableCell>
                    {quotation.status !== "Approved" && (
                      <Button
                        variant="contained"
                        sx={{ backgroundColor: "#27ae60", color: "white" }}
                        onClick={() => approveQuotation(quotation.id)}
                      >
                        Approve
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </AdminLayout>
  );
};

export default ApproveQuotation;
