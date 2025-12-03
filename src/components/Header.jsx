import React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Stack,
  Avatar,
  Button,
  Chip,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import LogoutIcon from "@mui/icons-material/Logout";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import PersonIcon from "@mui/icons-material/Person";
import { useAuth } from "../contexts/AuthContext";

const Header = () => {
  const { user, logout, isAdmin } = useAuth();

  return (
    <AppBar position="static" color="default" elevation={0}>
      <Toolbar
        sx={{
          py: { xs: 0.5, sm: 1 },
          px: { xs: 1, sm: 2 },
          flexWrap: { xs: "wrap", md: "nowrap" },
        }}
      >
        {/* Left side - Logo & Title */}
        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 2 }}
          alignItems="center"
          sx={{
            flexGrow: 1,
            minWidth: { xs: "100%", md: "auto" },
            mb: { xs: 1, md: 0 },
          }}
        >
          <Box
            sx={{
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              borderRadius: 2,
              bgcolor: "primary.lighter",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <SchoolIcon
              sx={{ fontSize: { xs: 24, sm: 28 }, color: "primary.main" }}
            />
          </Box>
          <Box>
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ fontSize: { xs: "1rem", sm: "1.25rem" } }}
            >
              Preview Ijazah Mahasiswa
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: { xs: "none", sm: "block" },
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
              }}
            >
              Sistem Manajemen dan Preview Dokumen Akademik
            </Typography>
          </Box>
        </Stack>

        {/* Right side - User info & Logout */}
        <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
          {/* User Info */}
          <Stack
            direction="row"
            spacing={{ xs: 0.5, sm: 1.5 }}
            alignItems="center"
          >
            <Avatar
              src={user?.picture}
              alt={user?.name}
              sx={{ width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}
            />
            <Box sx={{ display: { xs: "none", sm: "block" } }}>
              <Typography
                variant="subtitle2"
                fontWeight={600}
                sx={{ fontSize: { xs: "0.813rem", sm: "0.875rem" } }}
              >
                {user?.name}
              </Typography>
              <Chip
                icon={
                  isAdmin ? (
                    <AdminPanelSettingsIcon sx={{ fontSize: 16 }} />
                  ) : (
                    <PersonIcon sx={{ fontSize: 16 }} />
                  )
                }
                label={isAdmin ? "Admin" : "Mahasiswa"}
                size="small"
                color={isAdmin ? "primary" : "secondary"}
                sx={{ height: 20, fontSize: "0.7rem" }}
              />
            </Box>
          </Stack>

          {/* Logout Button */}
          <Button
            variant="outlined"
            color="error"
            startIcon={
              <LogoutIcon sx={{ display: { xs: "none", sm: "inline-flex" } }} />
            }
            onClick={logout}
            size="small"
            sx={{
              fontSize: { xs: "0.75rem", sm: "0.813rem" },
              px: { xs: 1, sm: 2 },
            }}
          >
            Logout
          </Button>
        </Stack>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
