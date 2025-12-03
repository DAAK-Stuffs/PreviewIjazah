import React, { useState, useMemo } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Stack,
  Avatar,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import SchoolIcon from "@mui/icons-material/School";
import LogoutIcon from "@mui/icons-material/Logout";
import PersonIcon from "@mui/icons-material/Person";
import MenuIcon from "@mui/icons-material/Menu";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import { useAuth } from "../contexts/AuthContext";

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  // Memoize picture URL untuk avoid re-rendering avatar dengan URL baru setiap kali
  // Ini mengurangi network requests ke Google's CDN untuk profile picture
  const memoizedPictureUrl = useMemo(() => user?.picture, [user?.picture]);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  return (
    <AppBar position="static" color="default" elevation={0}>
      <Toolbar
        sx={{
          py: { xs: 0.5, sm: 1 },
          px: { xs: 1, sm: 2 },
          minHeight: { xs: 56, sm: 64 },
        }}
      >
        {/* Left side - Logo & Title */}
        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 2 }}
          alignItems="center"
          sx={{ flexGrow: 1 }}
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
              flexShrink: 0,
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
              sx={{ fontSize: { xs: "0.938rem", sm: "1.1rem" } }}
            >
              Preview Ijazah
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: { xs: "none", sm: "block" },
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
              }}
            >
              Manajemen Dokumen Akademik
            </Typography>
          </Box>
        </Stack>

        {/* Right side - User Menu */}
        <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>
          {/* Desktop View */}
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ display: { xs: "none", sm: "flex" } }}
          >
            <Avatar
              src={memoizedPictureUrl}
              alt={user?.name}
              sx={{ width: 36, height: 36 }}
              referrerPolicy="no-referrer"
            />
            <Box>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ fontSize: "0.813rem" }}
              >
                {user?.name}
              </Typography>
              <Chip
                icon={
                  isAdmin ? (
                    <AdminPanelSettingsIcon sx={{ fontSize: 14 }} />
                  ) : (
                    <PersonIcon sx={{ fontSize: 14 }} />
                  )
                }
                label={isAdmin ? "Admin" : "Mahasiswa"}
                size="small"
                color={isAdmin ? "primary" : "secondary"}
                sx={{ height: 20, fontSize: "0.65rem" }}
              />
            </Box>
            <Button
              variant="outlined"
              color="error"
              startIcon={<LogoutIcon />}
              onClick={logout}
              size="small"
              sx={{ fontSize: "0.75rem", px: 1.5 }}
            >
              Logout
            </Button>
          </Stack>

          {/* Mobile View - Menu Button */}
          <IconButton
            sx={{ display: { xs: "flex", sm: "none" } }}
            onClick={handleMenuOpen}
            size="small"
          >
            <MenuIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
          >
            <MenuItem disabled>
              <Stack spacing={0.5}>
                <Typography variant="body2" fontWeight={600}>
                  {user?.name}
                </Typography>
                <Chip
                  icon={
                    isAdmin ? (
                      <AdminPanelSettingsIcon sx={{ fontSize: 14 }} />
                    ) : (
                      <PersonIcon sx={{ fontSize: 14 }} />
                    )
                  }
                  label={isAdmin ? "Admin" : "Mahasiswa"}
                  size="small"
                  color={isAdmin ? "primary" : "secondary"}
                  sx={{ height: 20, width: "fit-content", fontSize: "0.65rem" }}
                />
              </Stack>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1, fontSize: 18 }} />
              <Typography variant="body2">Logout</Typography>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
