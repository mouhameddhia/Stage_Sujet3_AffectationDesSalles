import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Clear as ClearIcon
} from '@mui/icons-material';
import { classesService } from '../services/sallesAffectationService';
import DataTable from '../components/salles/DataTable';
import FormModal from '../components/salles/FormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';

const ClassesPage = () => {
  const [classes, setClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  
  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [classToDelete, setClassToDelete] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    niveau: '',
    search: ''
  });

  // Form fields configuration
  const formFields = [
    {
      name: 'nom',
      label: 'Nom de la classe',
      type: 'text',
      required: true,
      placeholder: 'Ex: L1 Informatique'
    },
    {
      name: 'niveau',
      label: 'Niveau',
      type: 'select',
      required: true,
      options: [
        { value: 'L1', label: 'L1 - Licence 1ère année' },
        { value: 'L2', label: 'L2 - Licence 2ème année' },
        { value: 'L3', label: 'L3 - Licence 3ème année' },
        { value: 'M1', label: 'M1 - Master 1ère année' },
        { value: 'M2', label: 'M2 - Master 2ème année' }
      ]
    },
    {
      name: 'nombreEtudiants',
      label: 'Nombre d\'étudiants',
      type: 'number',
      required: true,
      inputProps: { min: 1, max: 200 }
    }
  ];

  // Table columns configuration
  const columns = [
    { field: 'id', header: 'ID', minWidth: 80 },
    { field: 'nom', header: 'Nom', minWidth: 200 },
    { field: 'niveau', header: 'Niveau', minWidth: 120 },
    { field: 'nombreEtudiants', header: 'Étudiants', minWidth: 120, numeric: true }
  ];

  // Load classes
  const loadClasses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await classesService.getAll();
      setClasses(data);
      setFilteredClasses(data);
    } catch (err) {
      setError('Erreur lors du chargement des classes: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...classes];
    
    if (filters.niveau) {
      filtered = filtered.filter(classe => classe.niveau === filters.niveau);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(classe => 
        classe.nom.toLowerCase().includes(searchLower) ||
        classe.niveau.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredClasses(filtered);
  };

  // Handle filter changes
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({ niveau: '', search: '' });
    setFilteredClasses(classes);
  };

  // Handle form submission
  const handleSubmit = async (formData) => {
    setModalLoading(true);
    setModalError(null);
    
    try {
      if (editingClass) {
        await classesService.update(editingClass.id, formData);
        setSuccess('Classe modifiée avec succès');
      } else {
        await classesService.create(formData);
        setSuccess('Classe créée avec succès');
      }
      
      setModalOpen(false);
      setEditingClass(null);
      loadClasses();
    } catch (err) {
      setModalError('Erreur: ' + err.message);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (classe) => {
    setEditingClass(classe);
    setModalOpen(true);
  };

  // Handle delete
  const handleDelete = (classe) => {
    setClassToDelete(classe);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!classToDelete) return;
    
    try {
      await classesService.delete(classToDelete.id);
      setSuccess('Classe supprimée avec succès');
      loadClasses();
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message);
    } finally {
      setDeleteDialogOpen(false);
      setClassToDelete(null);
    }
  };

  // Close modal
  const closeModal = () => {
    setModalOpen(false);
    setEditingClass(null);
    setModalError(null);
  };

  // Load data on component mount
  useEffect(() => {
    loadClasses();
  }, []);

  // Apply filters when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, classes, applyFilters]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Gestion des Classes
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
          sx={{ borderRadius: 2 }}
        >
          Nouvelle Classe
        </Button>
      </Box>

      {/* Filters */}
      <Box sx={{ 
        display: 'flex', 
        gap: 2, 
        mb: 3, 
        p: 2, 
        bgcolor: 'background.paper', 
        borderRadius: 2,
        boxShadow: 1
      }}>
        <TextField
          label="Rechercher"
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          size="small"
          sx={{ minWidth: 200 }}
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Niveau</InputLabel>
          <Select
            value={filters.niveau}
            label="Niveau"
            onChange={(e) => handleFilterChange('niveau', e.target.value)}
          >
            <MenuItem value="">Tous</MenuItem>
            <MenuItem value="L1">L1</MenuItem>
            <MenuItem value="L2">L2</MenuItem>
            <MenuItem value="L3">L3</MenuItem>
            <MenuItem value="M1">M1</MenuItem>
            <MenuItem value="M2">M2</MenuItem>
          </Select>
        </FormControl>
        
        <Tooltip title="Effacer les filtres">
          <IconButton onClick={clearFilters} color="primary">
            <ClearIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Data Table */}
      <DataTable
        data={filteredClasses}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="Aucune classe trouvée"
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editingClass ? 'Modifier la classe' : 'Nouvelle classe'}
        fields={formFields}
        initialData={editingClass || {}}
        onSubmit={handleSubmit}
        loading={modalLoading}
        error={modalError}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la classe "${classToDelete?.nom}" ?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setClassToDelete(null);
        }}
      />

      {/* Success/Error Snackbars */}
      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={() => setSuccess(null)}
      >
        <Alert onClose={() => setSuccess(null)} severity="success">
          {success}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      >
        <Alert onClose={() => setError(null)} severity="error">
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ClassesPage;
