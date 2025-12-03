import React from "react";
import { Box, CircularProgress, Typography, Stack } from "@mui/material";

const LoadingSpinner = () => {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: 300,
        py: 8,
      }}
    >
      <Stack spacing={2} alignItems="center">
        <CircularProgress size={60} thickness={4} />
        <Typography variant="body1" color="text.secondary">
          Memuat data...
        </Typography>
      </Stack>
    </Box>
  );
};

export default LoadingSpinner;
