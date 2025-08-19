import React, { useState, useEffect } from "react";
import axios from "axios";
import { TextField, Button, Paper, Typography, Box } from "@mui/material";

const Chat = ({ userId, receiverId }) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/chat/${userId}/${receiverId}/`);
      setMessages(response.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    try {
      await axios.post("http://localhost:8000/api/chat/send/", {
        sender: userId,
        receiver: receiverId,
        message
      });
      setMessage("");
      fetchMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <Paper sx={{ p: 3, maxWidth: 500, margin: "auto", mt: 3 }}>
      <Typography variant="h6">Chat</Typography>
      <Box sx={{ height: 300, overflowY: "scroll", border: "1px solid #ccc", p: 2, mb: 2 }}>
        {messages.map((msg, index) => (
          <Typography key={index} align={msg.sender === userId ? "right" : "left"}>
            <strong>{msg.sender === userId ? "You" : "Team Member"}:</strong> {msg.message}
          </Typography>
        ))}
      </Box>
      <TextField fullWidth value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type a message..." />
      <Button sx={{ mt: 1 }} variant="contained" onClick={sendMessage}>Send</Button>
    </Paper>
  );
};

export default Chat;
