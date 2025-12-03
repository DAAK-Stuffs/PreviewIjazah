import React from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Stack,
  Card,
  CardContent,
  Alert,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../contexts/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const [error, setError] = React.useState(null);

  const handleSuccess = (credentialResponse) => {
    try {
      setError(null);
      const userData = login(credentialResponse.credential);
      console.log("Login successful:", userData);
    } catch (error) {
      console.error("Login failed:", error);
      setError("Login gagal. Silakan coba lagi.");
    }
  };

  const handleError = () => {
    console.error("Login Failed");
    setError("Login gagal. Silakan coba lagi.");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "grey.100",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 3,
          }}
        >
          {/* Header */}
          <Stack spacing={2} alignItems="center" sx={{ mb: 4 }}>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                bgcolor: "primary.lighter",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SchoolIcon sx={{ fontSize: 40, color: "primary.main" }} />
            </Box>
            <Typography variant="h4" fontWeight={700} textAlign="center">
              Preview Ijazah Mahasiswa
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              textAlign="center"
            >
              Sistem Manajemen dan Preview Dokumen Akademik
            </Typography>
          </Stack>

          {/* Welcome */}
          <Stack spacing={3}>
            <Box>
              <Typography
                variant="h5"
                fontWeight={600}
                textAlign="center"
                sx={{ mb: 1 }}
              >
                Selamat Datang
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                textAlign="center"
              >
                Silakan login menggunakan akun Google Anda untuk mengakses
                sistem
              </Typography>
            </Box>

            {/* Error Alert */}
            {error && (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            {/* Google Login */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: 2,
              }}
            >
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={handleError}
                theme="filled_blue"
                size="large"
                text="signin_with"
                shape="rectangular"
                width="320"
                ux_mode="popup"
                auto_select={false}
              />
            </Box>

            {/* Info Cards */}
            <Stack spacing={2}>
              <Card variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        bgcolor: "secondary.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <PersonIcon sx={{ color: "secondary.main" }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Mahasiswa
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Login dengan email @students.amikom.ac.id
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>

              <Card variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        bgcolor: "primary.lighter",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AdminPanelSettingsIcon sx={{ color: "primary.main" }} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        Admin
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Login dengan email admin/dosen
                      </Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Stack>
          </Stack>

          {/* Footer */}
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
            sx={{ display: "block", mt: 4 }}
          >
            © 2025 AMIKOM. All rights reserved.
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
