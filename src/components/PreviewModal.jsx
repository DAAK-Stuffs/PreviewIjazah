import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Stack,
  Tabs,
  Tab,
  Button,
  Alert,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DescriptionIcon from "@mui/icons-material/Description";
import ArticleIcon from "@mui/icons-material/Article";

const PreviewModal = ({ mahasiswa, onClose }) => {
  const [activeTab, setActiveTab] = useState(0);

  const getGoogleDriveEmbedUrl = (link, fileId) => {
    if (fileId && fileId.length > 5 && fileId !== "https://drive.google.com/") {
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }

    if (
      !link ||
      link === "https://drive.google.com/" ||
      link === "https://drive.goo"
    )
      return null;

    const patterns = [
      /\/file\/d\/([a-zA-Z0-9_-]+)/,
      /id=([a-zA-Z0-9_-]+)/,
      /\/d\/([a-zA-Z0-9_-]+)/,
      /\/open\?id=([a-zA-Z0-9_-]+)/,
    ];

    for (const pattern of patterns) {
      const match = link.match(pattern);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
    }

    return null;
  };

  const ijazahUrl = getGoogleDriveEmbedUrl(
    mahasiswa.linkIjazah,
    mahasiswa.idIjazah
  );
  const tnUrl = getGoogleDriveEmbedUrl(mahasiswa.linkTn, mahasiswa.idTn);

  return (
    <Dialog
      open={true}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={window.innerWidth < 768}
      PaperProps={{
        sx: { 
          height: { xs: "100vh", sm: "100vh", md: "90vh" },
          margin: { xs: 0, sm: 0, md: "auto" },
          width: { xs: "100%", sm: "100%", md: "90%" },
          maxHeight: { xs: "100vh", sm: "100vh", md: "90vh" },
        },
      }}
    >
      <DialogTitle sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "flex-start" }}
          spacing={{ xs: 1, sm: 0 }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}
            >
              {mahasiswa.nama}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 0.5, fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
            >
              NIM: {mahasiswa.nim}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                fontSize: { xs: "0.813rem", sm: "0.875rem" },
                wordBreak: "break-word",
              }}
            >
              📧 {mahasiswa.email} | 📱 {mahasiswa.ponsel}
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            size="small"
            sx={{ alignSelf: { xs: "flex-end", sm: "flex-start" } }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Tabs
        value={activeTab}
        onChange={(e, v) => setActiveTab(v)}
        sx={{ borderBottom: 1, borderColor: "divider", px: { xs: 2, sm: 3 } }}
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab
          icon={<DescriptionIcon />}
          label="Ijazah"
          iconPosition="start"
          sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
        />
        <Tab
          icon={<ArticleIcon />}
          label="Transkrip Nilai"
          iconPosition="start"
          sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
        />
      </Tabs>

      <DialogContent sx={{ 
        p: { xs: 1.5, sm: 2, md: 3 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "transparent",
        overflow: "auto"
      }}>
        <Box sx={{ width: "100%", maxWidth: { xs: "100%", sm: "100%", md: 1000 } }}>
          {activeTab === 0 && (
            <Box>
              {ijazahUrl ? (
              <Box>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={{ xs: 1, sm: 0 }}
                  sx={{ mb: 2 }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    sx={{ fontSize: { xs: "0.938rem", sm: "1rem" } }}
                  >
                    Preview Ijazah
                  </Typography>
                  {mahasiswa.idIjazah && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={
                        <OpenInNewIcon
                          sx={{ display: { xs: "none", sm: "inline-flex" } }}
                        />
                      }
                      href={`https://drive.google.com/file/d/${mahasiswa.idIjazah}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{ fontSize: { xs: "0.75rem", sm: "0.813rem" } }}
                    >
                      Buka di Google Drive
                    </Button>
                  )}
                </Stack>
                <Paper
                  variant="outlined"
                  sx={{
                    height: {
                      xs: "350px",
                      sm: "400px",
                      md: "550px",
                    },
                    width: "100%",
                    overflow: "hidden",
                    borderRadius: 2,
                  }}
                >
                  <Box
                    component="iframe"
                    src={ijazahUrl}
                    sx={{
                      width: "100%",
                      height: "100%",
                      border: "none",
                    }}
                    title="Preview Ijazah"
                    allow="autoplay"
                  />
                </Paper>
              </Box>
            ) : (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography>Dokumen ijazah tidak tersedia</Typography>
              </Alert>
            )}
          </Box>
        )}

        {activeTab === 1 && (
          <Box>
            {tnUrl ? (
              <Box>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <Typography variant="subtitle1" fontWeight={600}>
                    Preview Transkrip Nilai
                  </Typography>
                  {mahasiswa.idTn && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<OpenInNewIcon />}
                      href={`https://drive.google.com/file/d/${mahasiswa.idTn}/view`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Buka di Google Drive
                    </Button>
                  )}
                </Stack>
                <Paper
                  variant="outlined"
                  sx={{
                    height: {
                      xs: "350px",
                      sm: "400px",
                      md: "550px",
                    },
                    width: "100%",
                    overflow: "hidden",
                    borderRadius: 2,
                  }}
                >
                  <Box
                    component="iframe"
                    src={tnUrl}
                    sx={{
                      width: "100%",
                      height: "100%",
                      border: "none",
                    }}
                    title="Preview Transkrip Nilai"
                    allow="autoplay"
                  />
                </Paper>
              </Box>
            ) : (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography>Dokumen transkrip nilai tidak tersedia</Typography>
              </Alert>
            )}
          </Box>
        )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewModal;
