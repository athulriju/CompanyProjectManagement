// src/pages/ResetPassword.js
import React, { useState } from "react";
import {
  Container, Box, TextField, Button, Typography, Paper, Alert
} from "@mui/material";
import axios from "axios";

const ResetPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const sendOTP = async () => {
    setMessage("");
    setError("");
    try {
      await axios.post("http://localhost:8000/api/users/send-otp/", { email });
      setMessage("OTP has been sent to your email.");
      setStep(2);
    } catch (err) {
      setError("Error sending OTP. Please try again.");
    }
  };

  const verifyOTPAndReset = async () => {
    setMessage("");
    setError("");
    try {
      await axios.post("http://localhost:8000/api/users/reset-password/", {
        email,
        otp,
        new_password: newPassword,
      });
      setMessage("Password has been successfully reset.");
      setStep(3);
    } catch (err) {
      setError("Failed to reset password. Please check your OTP and try again.");
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ padding: 4, mt: 10, textAlign: "center", borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom>
          🔒 Reset Password
        </Typography>

        {message && <Alert severity="success">{message}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        {step === 1 && (
          <>
            <TextField
              label="Enter your Email"
              fullWidth
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button variant="contained" fullWidth onClick={sendOTP}>
              Send OTP
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <TextField
              label="OTP"
              fullWidth
              margin="normal"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
            <TextField
              label="New Password"
              type="password"
              fullWidth
              margin="normal"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Button variant="contained" fullWidth onClick={verifyOTPAndReset}>
              Reset Password
            </Button>
          </>
        )}

        {step === 3 && (
          <Typography variant="body2" sx={{ mt: 2 }}>
            You can now <a href="/login">Login</a> with your new password.
          </Typography>
        )}
      </Paper>
    </Container>
  );
};

export default ResetPassword;
