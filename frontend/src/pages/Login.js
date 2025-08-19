import React, { useState } from "react";
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  Link as MuiLink,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/users/login/", {
        email,
        password,
      });

      const { token, role } = response.data;
      localStorage.setItem("token", token);

      switch (role) {
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "client":
          navigate("/client/dashboard");
          break;
        case "employee":
          navigate("/employee/dashboard");
          break;
        case "teamlead":
          navigate("/employee/dashboard1");
          break;
        default:
          setError("Invalid role assigned.");
      }
    } catch (err) {
      setError("Invalid credentials. Please try again.");
    }
  };

  const token = localStorage.getItem("token");
  if (token) {
    axios.defaults.headers["Authorization"] = `Bearer ${token}`;
  }

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          mt: 10,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Paper
          elevation={4}
          sx={{
            padding: 4,
            borderRadius: 3,
            width: "100%",
            textAlign: "center",
          }}
        >
          <Typography variant="h4" gutterBottom sx={{ fontWeight: "bold" }}>
            Login
          </Typography>

          {error && <Alert severity="error">{error}</Alert>}

          <form onSubmit={handleLogin}>
            <Box sx={{ mt: 2 }}>
              <TextField
                label="Email"
                variant="outlined"
                fullWidth
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Box>

            <Box sx={{ mt: 2 }}>
              <TextField
                label="Password"
                type="password"
                variant="outlined"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Box>

            <Box sx={{ textAlign: "right", mt: 1 }}>
              <MuiLink component={Link} to="/reset-password" underline="hover" color="primary">
                Forgot Password?
              </MuiLink>
            </Box>

            <Box sx={{ mt: 3 }}>
              <Button type="submit" variant="contained" color="primary" fullWidth>
                Login
              </Button>
            </Box>
          </form>

          <Box sx={{ mt: 3 }}>
            <Typography variant="body2">
              Don't have an account?{" "}
              <MuiLink component={Link} to="/employee/register" underline="hover">
                Register as Employee
              </MuiLink>{" "}
              |{" "}
              <MuiLink component={Link} to="/client/register" underline="hover">
                Register as Client
              </MuiLink>
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;
