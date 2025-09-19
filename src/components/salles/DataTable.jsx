import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  IconButton,
  Chip,
  Box,
  Typography,
  Tooltip
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon
} from '@mui/icons-material';

const DataTable = ({ 
  data, 
  columns, 
  onEdit, 
  onDelete, 
  onView, 
  onApprove, 
  onReject,
  loading = false,
  emptyMessage = "Aucune donnée disponible"
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
      case 'APPROUVÉ':
        return 'success';
      case 'PENDING':
      case 'EN_ATTENTE':
        return 'warning';
      case 'REJECTED':
      case 'REJETÉ':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
      case 'APPROUVÉ':
        return 'Approuvé';
      case 'PENDING':
      case 'EN_ATTENTE':
        return 'En attente';
      case 'REJECTED':
      case 'REJETÉ':
        return 'Rejeté';
      default:
        return status;
    }
  };

  const renderCell = (row, column) => {
    const value = row[column.field];

    // Rendu spécial pour les statuts
    if (column.field === 'status') {
      return (
        <Chip
          label={getStatusLabel(value)}
          color={getStatusColor(value)}
          size="small"
          variant="outlined"
        />
      );
    }

    // Rendu spécial pour les objets imbriqués
    if (column.field.includes('.')) {
      const fields = column.field.split('.');
      let nestedValue = row;
      for (const field of fields) {
        nestedValue = nestedValue?.[field];
      }
      return nestedValue || '-';
    }

    // Rendu spécial pour les dates
    if (column.type === 'date' && value) {
      return new Date(value).toLocaleDateString('fr-FR');
    }

    // Rendu spécial pour les heures
    if (column.type === 'time' && value) {
      return value.substring(0, 5); // Afficher seulement HH:MM
    }

    // Rendu par défaut
    return value || '-';
  };

  const renderActions = (row) => {
    return (
      <Box sx={{ display: 'flex', gap: 1 }}>
        {onView && (
          <Tooltip title="Voir">
            <IconButton
              size="small"
              onClick={() => onView(row)}
              color="primary"
            >
              <ViewIcon />
            </IconButton>
          </Tooltip>
        )}
        
        {onEdit && (
          <Tooltip title="Modifier">
            <IconButton
              size="small"
              onClick={() => onEdit(row)}
              color="primary"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
        )}
        
        {onApprove && row.status?.toUpperCase() === 'PENDING' && (
          <Tooltip title="Approuver">
            <IconButton
              size="small"
              onClick={() => onApprove(row)}
              color="success"
            >
              <ApproveIcon />
            </IconButton>
          </Tooltip>
        )}
        
        {onReject && row.status?.toUpperCase() === 'PENDING' && (
          <Tooltip title="Rejeter">
            <IconButton
              size="small"
              onClick={() => onReject(row)}
              color="error"
            >
              <RejectIcon />
            </IconButton>
          </Tooltip>
        )}
        
        {onDelete && (
          <Tooltip title="Supprimer">
            <IconButton
              size="small"
              onClick={() => onDelete(row)}
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    );
  };

  const paginatedData = data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <Typography>Chargement...</Typography>
      </Box>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <Typography color="text.secondary">{emptyMessage}</Typography>
      </Box>
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  align={column.numeric ? 'right' : 'left'}
                  style={{ 
                    minWidth: column.minWidth,
                    fontWeight: 600,
                    backgroundColor: '#f5f5f5'
                  }}
                >
                  {column.header}
                </TableCell>
              ))}
              {(onEdit || onDelete || onView || onApprove || onReject) && (
                <TableCell
                  align="center"
                  style={{ 
                    minWidth: 120,
                    fontWeight: 600,
                    backgroundColor: '#f5f5f5'
                  }}
                >
                  Actions
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, index) => (
              <TableRow
                hover
                key={row.id || index}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.field}
                    align={column.numeric ? 'right' : 'left'}
                  >
                    {renderCell(row, column)}
                  </TableCell>
                ))}
                {(onEdit || onDelete || onView || onApprove || onReject) && (
                  <TableCell align="center">
                    {renderActions(row)}
                  </TableCell>
                )}
              </TableRow>
            ))}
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
        labelRowsPerPage="Lignes par page:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
        }
      />
    </Paper>
  );
};

export default DataTable;
