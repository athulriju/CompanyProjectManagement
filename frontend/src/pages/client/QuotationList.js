import React, { useEffect, useState } from "react";
import ClientLayout from "../../layouts/ClientLayout";
import { Table, TableBody, TableCell, TableHead, TableRow, TableContainer, Paper, Button } from "@mui/material";

const QuotationList = () => {
  const [quotations, setQuotations] = useState([]);
  const [message, setMessage] = useState("");

  // Fetch quotations from Django backend
  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/users/quotationlist/");
        const data = await response.json();

        if (response.ok) {
          setQuotations(data.quotations);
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

  return (
    <ClientLayout>
      <div>
        {message && <p>{message}</p>}

        {/* Quotation List */}
        <h2>Client Quotations</h2>
        <TableContainer component={Paper} sx={{ marginTop: 5 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Quotation ID</TableCell>
                <TableCell>Project Name</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quotations.map((quotation) => (
                <TableRow key={quotation.id}>
                  <TableCell>{quotation.id}</TableCell>
                  <TableCell>{quotation.project_name}</TableCell>
                  <TableCell>${quotation.budget}</TableCell>
                  <TableCell>{quotation.description}</TableCell>
                  <TableCell>{quotation.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </ClientLayout>
  );
};

export default QuotationList;
