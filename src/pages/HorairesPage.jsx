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
import { horairesService } from '../services/sallesAffectationService';
import DataTable from '../components/salles/DataTable';
import FormModal from '../components/salles/FormModal';
import ConfirmDialog from '../components/common/ConfirmDialog';

const HorairesPage = () => {
  const [horaires, setHoraires] = useState([]);
  const [filteredHoraires, setFilteredHoraires] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHoraire, setEditingHoraire] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);
  
  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [horaireToDelete, setHoraireToDelete] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    jour: '',
    search: ''
  });

  // Form fields configuration
  const formFields = [
    {
      name: 'jourSemaine',
      label: 'Jour de la semaine',
      type: 'select',
      required: true,
      options: [
        { value: 'MONDAY', label: 'Lundi' },
        { value: 'TUESDAY', label: 'Mardi' },
        { value: 'WEDNESDAY', label: 'Mercredi' },
        { value: 'THURSDAY', label: 'Jeudi' },
        { value: 'FRIDAY', label: 'Vendredi' },
        { value: 'SATURDAY', label: 'Samedi' },
        { value: 'SUNDAY', label: 'Dimanche' }
      ]
    },
    {
      name: 'heureDebut',
      label: 'Heure de début',
      type: 'time',
      required: true
    },
    {
      name: 'heureFin',
      label: 'Heure de fin',
      type: 'time',
      required: true
    }
  ];

  // Table columns configuration
  const columns = [
    { field: 'id', header: 'ID', minWidth: 80 },
    { field: 'jourSemaine', header: 'Jour', minWidth: 120 },
    { field: 'heureDebut', header: 'Début', minWidth: 120, type: 'time' },
    { field: 'heureFin', header: 'Fin', minWidth: 120, type: 'time' }
  ];

  // Load horaires
  const loadHoraires = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await horairesService.getAll();
      setHoraires(data);
      setFilteredHoraires(data);
    } catch (err) {
      setError('Erreur lors du chargement des horaires: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...horaires];
    
    if (filters.jour) {
      filtered = filtered.filter(horaire => horaire.jourSemaine === filters.jour);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(horaire => 
        horaire.jourSemaine.toLowerCase().includes(searchLower) ||
        horaire.heureDebut.includes(searchLower) ||
        horaire.heureFin.includes(searchLower)
      );
    }
    
    setFilteredHoraires(filtered);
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
    setFilters({ jour: '', search: '' });
    setFilteredHoraires(horaires);
  };

  // Handle form submission
  const handleSubmit = async (formData) => {
    setModalLoading(true);
    setModalError(null);
    
    try {
      if (editingHoraire) {
        await horairesService.update(editingHoraire.id, formData);
        setSuccess('Horaire modifié avec succès');
      } else {
        await horairesService.create(formData);
        setSuccess('Horaire créé avec succès');
      }
      
      setModalOpen(false);
      setEditingHoraire(null);
      loadHoraires();
    } catch (err) {
      setModalError('Erreur: ' + err.message);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle edit
  const handleEdit = (horaire) => {
    setEditingHoraire(horaire);
    setModalOpen(true);
  };

  // Handle delete
  const handleDelete = (horaire) => {
    setHoraireToDelete(horaire);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!horaireToDelete) return;
    
    try {
      await horairesService.delete(horaireToDelete.id);
      setSuccess('Horaire supprimé avec succès');
      loadHoraires();
    } catch (err) {
      setError('Erreur lors de la suppression: ' + err.message);
    } finally {
      setDeleteDialogOpen(false);
      setHoraireToDelete(null);
    }
  };

  // Close modal
  const closeModal = () => {
    setModalOpen(false);
    setEditingHoraire(null);
    setModalError(null);
  };

  // Get day label
  const getDayLabel = (jourSemaine) => {
    const dayMap = {
      'MONDAY': 'Lundi',
      'TUESDAY': 'Mardi',
      'WEDNESDAY': 'Mercredi',
      'THURSDAY': 'Jeudi',
      'FRIDAY': 'Vendredi',
      'SATURDAY': 'Samedi',
      'SUNDAY': 'Dimanche'
    };
    return dayMap[jourSemaine] || jourSemaine;
  };

  // Load data on component mount
  useEffect(() => {
    loadHoraires();
  }, []);

  // Apply filters when filters change
  useEffect(() => {
    applyFilters();
  }, [filters, horaires, applyFilters]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          Gestion des Horaires
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setModalOpen(true)}
          sx={{ borderRadius: 2 }}
        >
          Nouvel Horaire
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
          placeholder="Rechercher par jour ou heure..."
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Jour</InputLabel>
          <Select
            value={filters.jour}
            label="Jour"
            onChange={(e) => handleFilterChange('jour', e.target.value)}
          >
            <MenuItem value="">Tous les jours</MenuItem>
            <MenuItem value="MONDAY">Lundi</MenuItem>
            <MenuItem value="TUESDAY">Mardi</MenuItem>
            <MenuItem value="WEDNESDAY">Mercredi</MenuItem>
            <MenuItem value="THURSDAY">Jeudi</MenuItem>
            <MenuItem value="FRIDAY">Vendredi</MenuItem>
            <MenuItem value="SATURDAY">Samedi</MenuItem>
            <MenuItem value="SUNDAY">Dimanche</MenuItem>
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
        data={filteredHoraires}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        loading={loading}
        emptyMessage="Aucun horaire trouvé"
      />

      {/* Form Modal */}
      <FormModal
        open={modalOpen}
        onClose={closeModal}
        title={editingHoraire ? 'Modifier l\'horaire' : 'Nouvel horaire'}
        fields={formFields}
        initialData={editingHoraire || {}}
        onSubmit={handleSubmit}
        loading={modalLoading}
        error={modalError}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer l'horaire du ${getDayLabel(horaireToDelete?.jourSemaine)} de ${horaireToDelete?.heureDebut} à ${horaireToDelete?.heureFin} ?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setHoraireToDelete(null);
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

export default HorairesPage;
