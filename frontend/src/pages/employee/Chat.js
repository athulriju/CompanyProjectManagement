import React, { useState, useEffect } from "react";
import axios from "axios";
import { TextField, Button, Paper, Typography, Box } from "@mui/material";
import { useParams, useLocation } from "react-router-dom";
import EmployeeLayout1 from "../../layouts/EmployeeLayout1";

const Chat = () => {
  const { receiverId } = useParams();
  const location = useLocation();
  const userId = "You"; // Get logged-in user ID
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [receiverName, setReceiverName] = useState(location.state?.employeeName || "Employee");

  useEffect(() => {
    fetchMessages();
    fetchReceiverDetails();
  }, [receiverId]);

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/users/chat/${receiverId}/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setMessages(response.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  // Fetch receiver details
  const fetchReceiverDetails = async () => {
    if (!location.state?.employeeName) {
      try {
        const response = await axios.get(`http://localhost:8000/api/users/employees/${receiverId}/`);
        setReceiverName(response.data.user.first_name || "Employee");
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    }
  };

  // Send message
  const sendMessage = async () => {
    if (!message.trim()) return;

    const requestData = {
      receiver: receiverId,
      message: message,
    };

    try {
      await axios.post("http://localhost:8000/api/users/chat/send/", requestData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setMessage("");
      fetchMessages(); // Refresh messages after sending
    } catch (error) {
      console.error("Error sending message:", error.response?.data || error);
    }
  };

  return (
    <EmployeeLayout1>
      <Paper sx={{ p: 3, maxWidth: 500, margin: "auto", mt: 3 }}>
        <Typography variant="h6" align="center">
          Chat with {receiverName}
        </Typography>

        <Box sx={{ height: 300, overflowY: "auto", border: "1px solid #ccc", p: 2, mb: 2, borderRadius: 1, backgroundColor: "#f9f9f9" }}>
  {messages.map((msg, index) => (
    <Typography
      key={index}
      align={msg.sender === parseInt(userId) ? "right" : "left"}
      sx={{
        display: "block",
        mb: 1,
        p: 1,
        borderRadius: 1,
        backgroundColor: msg.sender === parseInt(userId) ? "#d1e7dd" : "#e9ecef",
      }}
    >
      <strong>{msg.sender_name}:</strong> {msg.message}
    </Typography>
  ))}
</Box>


        <TextField
          fullWidth
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          variant="outlined"
        />
        <Button sx={{ mt: 1, width: "100%" }} variant="contained" onClick={sendMessage}>
          Send
        </Button>
      </Paper>
    </EmployeeLayout1>
  );
};

export default Chat;
