// MUI component overrides adapted from saas/uikit/react theme
export default function componentsOverride(theme) {
  return {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
        disableFocusRipple: true,
      },
      styleOverrides: {
        root: {
          fontSize: 14,
          fontWeight: 500,
          lineHeight: 1.429,
          letterSpacing: 0.1,
          borderRadius: 100,
          textTransform: "none",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none",
          },
        },
        sizeSmall: {
          padding: "10px 24px",
          fontSize: 13,
        },
        sizeMedium: {
          padding: "14px 24px",
          [theme.breakpoints.down("sm")]: {
            padding: "10px 24px",
          },
        },
        sizeLarge: {
          padding: "20px 24px",
          [theme.breakpoints.down("md")]: {
            padding: "14px 24px",
          },
          [theme.breakpoints.down("sm")]: {
            padding: "10px 24px",
          },
        },
        outlined: {
          borderWidth: 1,
          "&:hover": {
            borderWidth: 1,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 100,
          fontWeight: 500,
        },
        sizeSmall: {
          fontSize: "0.75rem",
          height: 24,
        },
        sizeMedium: {
          fontSize: "0.813rem",
          height: 28,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: theme.palette.grey[50],
          "& .MuiTableCell-head": {
            fontWeight: 600,
            color: theme.palette.text.primary,
            borderBottom: `1px solid ${theme.palette.divider}`,
          },
        },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          "& .MuiTableRow-root": {
            "&:hover": {
              backgroundColor: theme.palette.grey[50],
            },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: "16px",
          borderBottom: `1px solid ${theme.palette.grey[200]}`,
        },
        head: {
          fontSize: "0.875rem",
          fontWeight: 600,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        rounded: {
          borderRadius: 12,
        },
        outlined: {
          border: `1px solid ${theme.palette.divider}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "none",
          border: `1px solid ${theme.palette.grey[200]}`,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.grey[400],
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: 1,
            borderColor: theme.palette.primary.main,
          },
        },
        input: {
          padding: "14px 16px",
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          padding: "14px 16px",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiContainer: {
      styleOverrides: {
        root: {
          paddingLeft: 24,
          paddingRight: 24,
          [theme.breakpoints.down("sm")]: {
            paddingLeft: 16,
            paddingRight: 16,
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: "none",
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        },
      },
    },
    MuiPagination: {
      styleOverrides: {
        root: {
          "& .MuiPaginationItem-root": {
            borderRadius: 8,
            fontWeight: 500,
          },
        },
      },
    },
  };
}
