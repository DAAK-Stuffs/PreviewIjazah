import React, { useState } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Typography,
  Box,
  Chip,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";

const MahasiswaList = ({ data, onPreview }) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Paper elevation={0} sx={{ overflowX: "auto" }}>
      <TableContainer>
        <Table
          sx={{
            tableLayout: { xs: "auto", md: "fixed" },
            width: "100%",
            minWidth: { xs: "700px", md: "100%" },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "60px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                No
              </TableCell>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "120px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                NIM
              </TableCell>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "180px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Nama
              </TableCell>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "200px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Email
              </TableCell>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "140px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Ponsel
              </TableCell>
              <TableCell
                sx={{
                  width: { xs: "auto", md: "140px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Status
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  width: { xs: "auto", md: "100px" },
                  fontSize: { xs: "0.813rem", sm: "0.875rem" },
                }}
              >
                Aksi
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    Tidak ada data yang ditemukan
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              data
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((mahasiswa, index) => (
                  <TableRow key={mahasiswa.nim || index} hover>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      {page * rowsPerPage + index + 1}
                    </TableCell>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      <Typography variant="subtitle2" fontWeight={600}>
                        {mahasiswa.nim || "-"}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      {mahasiswa.nama || "-"}
                    </TableCell>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {mahasiswa.email || "-"}
                      </Typography>
                    </TableCell>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      {mahasiswa.ponsel || "-"}
                    </TableCell>
                    <TableCell
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      {mahasiswa.statusDAAK ? (
                        <Chip
                          label={mahasiswa.statusDAAK}
                          size="small"
                          color={
                            mahasiswa.statusDAAK
                              ?.toLowerCase()
                              .includes("selesai")
                              ? "success"
                              : mahasiswa.statusDAAK
                                  ?.toLowerCase()
                                  .includes("revisi")
                              ? "error"
                              : "warning"
                          }
                          sx={{ fontWeight: 600 }}
                        />
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ whiteSpace: "normal", wordWrap: "break-word" }}
                    >
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<VisibilityIcon />}
                        onClick={() => onPreview(mahasiswa)}
                      >
                        Preview
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={data.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Baris per halaman:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} dari ${count}`
        }
      />
    </Paper>
  );
};

export default MahasiswaList;
