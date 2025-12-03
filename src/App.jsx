import { useState, useEffect } from "react";
import {
  Box,
  Container,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Typography,
  Alert,
  Button,
  Stack,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useAuth } from "./contexts/AuthContext";
import { fetchMahasiswaData } from "./services/api";
import AppThemeProvider from "./theme/ThemeProvider";
import LoginPage from "./components/LoginPage";
import Header from "./components/Header";
import MahasiswaList from "./components/MahasiswaList";
import PreviewModal from "./components/PreviewModal";
import SearchBar from "./components/SearchBar";
import LoadingSpinner from "./components/LoadingSpinner";
import ProtectedRoute from "./components/ProtectedRoute";
import KonfirmasiDashboard from "./components/KonfirmasiDashboard";

function App() {
  const { isAuthenticated, user, isMahasiswa, isAdmin } = useAuth();
  const [currentView, setCurrentView] = useState(isAdmin ? "konfirmasi" : "preview"); // Default ke "konfirmasi" untuk admin, "preview" untuk mahasiswa
  const [mahasiswaData, setMahasiswaData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedMahasiswa, setSelectedMahasiswa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = async () => {
    if (!isAuthenticated) return;

    try {
      setLoading(true);
      setError(null);
      const data = await fetchMahasiswaData();

      // Filter data untuk mahasiswa - hanya tampilkan data mereka sendiri
      let filteredByRole = data;
      if (isMahasiswa && user?.email) {
        filteredByRole = data.filter((m) => m.email === user.email);
      }

      setMahasiswaData(filteredByRole);
      setFilteredData(filteredByRole);
    } catch (err) {
      console.error("Error loading data:", err);
      setError(err.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setFilteredData(mahasiswaData);
      return;
    }

    const filtered = mahasiswaData.filter((m) => {
      const nama = m.nama || "";
      const nim = m.nim || "";
      const email = m.email || "";
      const search = searchTerm.toLowerCase();

      return (
        nama.toLowerCase().includes(search) ||
        nim.toLowerCase().includes(search) ||
        email.toLowerCase().includes(search)
      );
    });
    setFilteredData(filtered);
  };

  const handlePreview = (mahasiswa) => {
    setSelectedMahasiswa(mahasiswa);
  };

  const handleClosePreview = () => {
    setSelectedMahasiswa(null);
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <AppThemeProvider>
        <LoginPage />
      </AppThemeProvider>
    );
  }

  return (
    <AppThemeProvider>
      <ProtectedRoute>
        <Box sx={{ bgcolor: "grey.50", minHeight: "100vh" }}>
          <Header />

          {/* Navigation Tabs - Only for Admin */}
          {isAdmin && (
            <Box
              sx={{
                bgcolor: "background.paper",
                borderBottom: 1,
                borderColor: "divider",
                overflowX: "auto",
              }}
            >
              <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
                <Tabs
                  value={currentView}
                  onChange={(e, newValue) => setCurrentView(newValue)}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                >
                  <Tab
                    icon={<VisibilityIcon />}
                    label="Preview Dokumen"
                    value="preview"
                    iconPosition="start"
                    sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, sm: 2 } }}
                  />
                  <Tab
                    icon={<AssignmentIcon />}
                    label="Kelola Konfirmasi"
                    value="konfirmasi"
                    iconPosition="start"
                    sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, sm: 2 } }}
                  />
                </Tabs>
              </Container>
            </Box>
          )}

          {/* Main Content */}
          {isMahasiswa ? (
            // Mahasiswa: Langsung tampilkan dashboard terintegrasi
            <KonfirmasiDashboard />
          ) : (
            // Admin: Tampilkan dengan tab navigation
            <Container
              maxWidth="xl"
              sx={{ py: { xs: 1, sm: 1.5, md: 2 }, px: { xs: 1, sm: 2, md: 3 } }}
            >
              {/* Preview View */}
              {currentView === "preview" && (
                <Box>
                  {error && (
                    <Alert
                      severity="error"
                      sx={{ mb: { xs: 2, sm: 3 } }}
                      action={
                        <Button
                          color="inherit"
                          size="small"
                          startIcon={<RefreshIcon />}
                          onClick={loadData}
                          sx={{ display: { xs: "none", sm: "flex" } }}
                        >
                          Coba Lagi
                        </Button>
                      }
                    >
                      {error}
                    </Alert>
                  )}

                  {loading ? (
                    <LoadingSpinner />
                  ) : (
                    <>
                      <SearchBar onSearch={handleSearch} />

                      {/* Stats Card */}
                      <Grid
                        container
                        spacing={{ xs: 1.5, sm: 2 }}
                        sx={{ mb: { xs: 2, sm: 3 } }}
                      >
                        <Grid item xs={12} sm={6} md={3}>
                          <Card>
                            <CardContent>
                              <Stack spacing={1}>
                                <Typography variant="h3" fontWeight={700}>
                                  {filteredData.length}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  Total Mahasiswa
                                </Typography>
                              </Stack>
                            </CardContent>
                          </Card>
                        </Grid>
                      </Grid>

                      <MahasiswaList
                        data={filteredData}
                        onPreview={handlePreview}
                      />
                    </>
                  )}
                </Box>
              )}

              {/* Konfirmasi View */}
              {currentView === "konfirmasi" && <KonfirmasiDashboard />}
            </Container>
          )}

          {/* Preview Modal - Only for Admin */}
          {isAdmin && selectedMahasiswa && (
            <PreviewModal
              mahasiswa={selectedMahasiswa}
              onClose={handleClosePreview}
            />
          )}
        </Box>
      </ProtectedRoute>
    </AppThemeProvider>
  );
}

export default App;
