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
  Tooltip,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Backdrop
} from '@mui/material';
import {
  Add as AddIcon,
  Clear as ClearIcon,
  ExpandMore as ExpandMoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  School as SchoolIcon,
  Book as BookIcon,
  Group as GroupIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  ViewModule as ViewModuleIcon,
  TableChart as TableChartIcon,
  Refresh as RefreshIcon,
  Error as ErrorIcon
} from '@mui/icons-material';
import { classesService, matieresService } from '../services/sallesAffectationService';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { ClassesMatieresTable, ClassesMatieresStats } from '../components/classesMatieres';
import BackendConnectionTest from '../components/common/BackendConnectionTest';
import '../utils/testBackendConnection'; // Import pour les outils de test console
import '../utils/quickTest'; // Import pour les tests rapides
import '../utils/diagnosticBackend'; // Import pour le diagnostic complet
import '../utils/validateBackendFix'; // Import pour la validation des corrections

const GestionClassesMatieresPage = () => {
  const [classes, setClasses] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'
  const [connectionError, setConnectionError] = useState(false);
  
  // Class modal states
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classModalLoading, setClassModalLoading] = useState(false);
  const [classModalError, setClassModalError] = useState(null);
  
  // Matiere modal states
  const [matiereModalOpen, setMatiereModalOpen] = useState(false);
  const [editingMatiere, setEditingMatiere] = useState(null);
  const [matiereModalLoading, setMatiereModalLoading] = useState(false);
  const [matiereModalError, setMatiereModalError] = useState(null);
  const [selectedClassForMatiere, setSelectedClassForMatiere] = useState(null);
  
  // Delete confirmation
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  
  // Filters
  const [filters, setFilters] = useState({
    niveau: '',
    search: ''
  });

  // Class form fields
  const classFormFields = [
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
    },
    {
      name: 'blocPrefere',
      label: 'Bloc préféré',
      type: 'text',
      required: false,
      placeholder: 'Ex: Bloc A'
    },
    {
      name: 'accessibiliteRequise',
      label: 'Accessibilité requise',
      type: 'text',
      required: false,
      placeholder: 'Ex: Ascenseur, rampe'
    }
  ];

  // Matiere form fields
  const matiereFormFields = [
    {
      name: 'nom',
      label: 'Nom de la matière',
      type: 'text',
      required: true,
      placeholder: 'Ex: Algorithmes et structures de données'
    },
    {
      name: 'code',
      label: 'Code de la matière',
      type: 'text',
      required: true,
      placeholder: 'Ex: INF101'
    },
    {
      name: 'dureeMinutes',
      label: 'Durée (minutes)',
      type: 'number',
      required: true,
      inputProps: { min: 30, max: 480, step: 30 }
    },
    {
      name: 'type',
      label: 'Type',
      type: 'select',
      required: true,
      options: [
        { value: 'COURS', label: 'Cours' },
        { value: 'TD', label: 'Travaux Dirigés' },
        { value: 'TP', label: 'Travaux Pratiques' },
        { value: 'EXAMEN', label: 'Examen' }
      ]
    },
    {
      name: 'capacite',
      label: 'Capacité',
      type: 'number',
      required: true,
      inputProps: { min: 1, max: 200 }
    },
    {
      name: 'professeur',
      label: 'Professeur',
      type: 'text',
      required: true,
      placeholder: 'Ex: Dr. Martin Dupont'
    },
    {
      name: 'typeSalleRequise',
      label: 'Type de salle requis',
      type: 'select',
      required: true,
      options: [
        { value: 'AMPHI', label: 'Amphithéâtre' },
        { value: 'SALLE', label: 'Salle de cours' },
        { value: 'LABO', label: 'Laboratoire' },
        { value: 'INFO', label: 'Salle informatique' }
      ]
    },
    {
      name: 'capaciteMinimale',
      label: 'Capacité minimale',
      type: 'number',
      required: true,
      inputProps: { min: 1, max: 200 }
    },
    {
      name: 'heureDebutMin',
      label: 'Heure de début min',
      type: 'text',
      required: false,
      placeholder: 'Ex: 08:00'
    },
    {
      name: 'heureFinMax',
      label: 'Heure de fin max',
      type: 'text',
      required: false,
      placeholder: 'Ex: 18:00'
    },
    {
      name: 'priorite',
      label: 'Priorité',
      type: 'select',
      required: true,
      options: [
        { value: 'HAUTE', label: 'Haute' },
        { value: 'MOYENNE', label: 'Moyenne' },
        { value: 'BASSE', label: 'Basse' }
      ]
    }
  ];

  // Load data with better error handling
  const loadData = async () => {
    setLoading(true);
    setError(null);
    setConnectionError(false);
    
    try {
      console.log('🔄 Chargement des données depuis le backend...');
      console.log('📍 URL du backend: http://localhost:8084/api');
      
      const [classesData, matieresData] = await Promise.all([
        classesService.getAll(),
        matieresService.getAll()
      ]);
      
      console.log('✅ Classes chargées:', classesData.length);
      console.log('✅ Matières chargées:', matieresData.length);
      
      setClasses(classesData);
      setMatieres(matieresData);
      setSuccess('Données chargées avec succès');
    } catch (err) {
      console.error('❌ Erreur lors du chargement:', err);
      
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setConnectionError(true);
        setError('Erreur de connexion au backend: Assurez-vous que votre serveur Spring Boot est démarré sur le port 8084.');
      } else {
        setError('Erreur lors du chargement des données: ' + err.message);
      }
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
    
    return filtered;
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
  };

  // Get matieres for a specific class
  const getMatieresForClass = (classeId) => {
    return matieres.filter(m => m.classeId === classeId || m.niveau === classes.find(c => c.id === classeId)?.niveau);
  };

  // Handle class form submission
  const handleClassSubmit = async (formData) => {
    setClassModalLoading(true);
    setClassModalError(null);
    
    try {
      console.log('📝 Création/Modification de classe:', formData);
      
      if (editingClass) {
        await classesService.update(editingClass.id, formData);
        setSuccess('Classe modifiée avec succès');
      } else {
        await classesService.create(formData);
        setSuccess('Classe créée avec succès');
      }
      
      setClassModalOpen(false);
      setEditingClass(null);
      loadData(); // Reload data to get updated list
    } catch (err) {
      console.error('❌ Erreur lors de la soumission de classe:', err);
      setClassModalError('Erreur: ' + err.message);
    } finally {
      setClassModalLoading(false);
    }
  };

  // Handle matiere form submission
  const handleMatiereSubmit = async (formData) => {
    setMatiereModalLoading(true);
    setMatiereModalError(null);
    
    try {
      // Add the selected class ID to the matiere
      const matiereData = {
        ...formData,
        classeId: selectedClassForMatiere?.id,
        niveau: selectedClassForMatiere?.niveau
      };

      console.log('📝 Création/Modification de matière:', matiereData);
      
      if (editingMatiere) {
        await matieresService.update(editingMatiere.id, matiereData);
        setSuccess('Matière modifiée avec succès');
      } else {
        await matieresService.create(matiereData);
        setSuccess('Matière créée avec succès');
      }
      
      setMatiereModalOpen(false);
      setEditingMatiere(null);
      setSelectedClassForMatiere(null);
      loadData(); // Reload data to get updated list
    } catch (err) {
      console.error('❌ Erreur lors de la soumission de matière:', err);
      setMatiereModalError('Erreur: ' + err.message);
    } finally {
      setMatiereModalLoading(false);
    }
  };

  // Handle edit class
  const handleEditClass = (classe) => {
    setEditingClass(classe);
    setClassModalOpen(true);
  };

  // Handle edit matiere
  const handleEditMatiere = (matiere) => {
    setEditingMatiere(matiere);
    setSelectedClassForMatiere(classes.find(c => c.id === matiere.classeId) || classes.find(c => c.niveau === matiere.niveau));
    setMatiereModalOpen(true);
  };

  // Handle delete
  const handleDelete = (item, type) => {
    setItemToDelete(item);
    setDeleteType(type);
    setDeleteDialogOpen(true);
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!itemToDelete || !deleteType) return;
    
    try {
      if (deleteType === 'class') {
        await classesService.delete(itemToDelete.id);
        setSuccess('Classe supprimée avec succès');
      } else if (deleteType === 'matiere') {
        await matieresService.delete(itemToDelete.id);
        setSuccess('Matière supprimée avec succès');
      }
      loadData(); // Reload data to get updated list
    } catch (err) {
      console.error('❌ Erreur lors de la suppression:', err);
      setError('Erreur lors de la suppression: ' + err.message);
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
      setDeleteType(null);
    }
  };

  // Open matiere modal for a specific class
  const openMatiereModalForClass = (classe) => {
    setSelectedClassForMatiere(classe);
    setEditingMatiere(null);
    setMatiereModalOpen(true);
  };

  // Close modals
  const closeClassModal = () => {
    setClassModalOpen(false);
    setEditingClass(null);
    setClassModalError(null);
  };

  const closeMatiereModal = () => {
    setMatiereModalOpen(false);
    setEditingMatiere(null);
    setSelectedClassForMatiere(null);
    setMatiereModalError(null);
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const filteredClasses = applyFilters();

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          🏫 Gestion des Classes et Matières
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadData}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Actualiser
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setClassModalOpen(true)}
            sx={{ borderRadius: 2 }}
          >
            Nouvelle Classe
          </Button>
        </Box>
      </Box>

             {/* Connection Error Alert */}
       {connectionError && (
         <Alert 
           severity="error" 
           sx={{ mb: 3 }}
           action={
             <Button color="inherit" size="small" onClick={loadData}>
               Réessayer
             </Button>
           }
         >
           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
             <ErrorIcon />
             <Typography variant="body2">
               Impossible de se connecter au backend sur le port 8084. 
               Vérifiez que votre serveur Spring Boot est démarré.
             </Typography>
           </Box>
         </Alert>
       )}

       {/* Error 400 Alert */}
       {error && error.includes('400') && (
         <Alert 
           severity="warning" 
           sx={{ mb: 3 }}
           action={
             <Button color="inherit" size="small" onClick={() => {
               console.log('🔧 Lancement du diagnostic automatique...');
               if (window.BACKEND_DIAGNOSTIC) {
                 window.BACKEND_DIAGNOSTIC.runFullDiagnostic();
               }
             }}>
               Diagnostiquer
             </Button>
           }
         >
           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
             <ErrorIcon />
             <Typography variant="body2">
               <strong>Erreur 400 détectée :</strong> Problème de configuration du backend Spring Boot. 
               Cliquez sur "Diagnostiquer" pour analyser automatiquement le problème.
             </Typography>
           </Box>
         </Alert>
       )}

      {/* Backend Connection Test */}
      <BackendConnectionTest />

      {/* Filters and View Toggle */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              label="Rechercher"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              size="small"
              sx={{ minWidth: 200 }}
              placeholder="Nom de la classe..."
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

          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newMode) => newMode && setViewMode(newMode)}
            size="small"
          >
            <ToggleButton value="cards" aria-label="Vue cartes">
              <ViewModuleIcon />
            </ToggleButton>
            <ToggleButton value="table" aria-label="Vue tableau">
              <TableChartIcon />
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Paper>

      {/* Statistics */}
      <ClassesMatieresStats classes={classes} matieres={matieres} />

      {/* Content based on view mode */}
      {viewMode === 'table' ? (
        <ClassesMatieresTable
          classes={filteredClasses}
          matieres={matieres}
          onEditClass={handleEditClass}
          onDeleteClass={(classe) => handleDelete(classe, 'class')}
          onEditMatiere={handleEditMatiere}
          onDeleteMatiere={(matiere) => handleDelete(matiere, 'matiere')}
          onAddMatiere={openMatiereModalForClass}
        />
      ) : (
        /* Cards View */
        <Grid container spacing={3}>
          {filteredClasses.map((classe) => (
            <Grid item xs={12} key={classe.id}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                        <SchoolIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        {classe.nom}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Chip 
                          label={classe.niveau} 
                          color="primary" 
                          variant="outlined"
                          icon={<GroupIcon />}
                        />
                        <Chip 
                          label={`${classe.nombreEtudiants} étudiants`} 
                          color="secondary" 
                          variant="outlined"
                        />
                        {classe.blocPrefere && (
                          <Chip 
                            label={`Bloc: ${classe.blocPrefere}`} 
                            color="info" 
                            variant="outlined"
                          />
                        )}
                        {classe.accessibiliteRequise && (
                          <Chip 
                            label={`Accessibilité: ${classe.accessibiliteRequise}`} 
                            color="warning" 
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => openMatiereModalForClass(classe)}
                        sx={{ borderRadius: 2 }}
                      >
                        Ajouter Matière
                      </Button>
                      <IconButton
                        size="small"
                        onClick={() => handleEditClass(classe)}
                        color="primary"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(classe, 'class')}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Matieres for this class */}
                  <Accordion defaultExpanded sx={{ mt: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="h6" sx={{ fontWeight: 500 }}>
                        <BookIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                        Matières ({getMatieresForClass(classe.id).length})
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      {getMatieresForClass(classe.id).length === 0 ? (
                        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                          Aucune matière assignée à cette classe
                        </Typography>
                      ) : (
                        <Grid container spacing={2}>
                          {getMatieresForClass(classe.id).map((matiere) => (
                            <Grid item xs={12} sm={6} md={4} key={matiere.id}>
                              <Card variant="outlined" sx={{ borderRadius: 2 }}>
                                <CardContent sx={{ p: 2 }}>
                                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                                    {matiere.nom}
                                  </Typography>
                                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                                    <Chip 
                                      label={matiere.code} 
                                      size="small" 
                                      color="primary" 
                                      icon={<CodeIcon />}
                                    />
                                    <Chip 
                                      label={matiere.type} 
                                      size="small" 
                                      color="secondary"
                                    />
                                    <Chip 
                                      label={`${matiere.dureeMinutes} min`} 
                                      size="small" 
                                      color="info"
                                      icon={<ScheduleIcon />}
                                    />
                                  </Box>
                                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                    <PersonIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                                    {matiere.professeur}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    Capacité: {matiere.capacite} étudiants
                                  </Typography>
                                </CardContent>
                                <CardActions sx={{ p: 1, pt: 0 }}>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleEditMatiere(matiere)}
                                    color="primary"
                                  >
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    onClick={() => handleDelete(matiere, 'matiere')}
                                    color="error"
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </CardActions>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Loading State */}
      {loading && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography>Chargement des données...</Typography>
        </Box>
      )}

      {/* Empty State */}
      {!loading && !connectionError && filteredClasses.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
            Aucune classe trouvée
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setClassModalOpen(true)}
            sx={{ borderRadius: 2 }}
          >
            Créer la première classe
          </Button>
        </Box>
      )}

      {/* Class Form Modal */}
      <Dialog 
        open={classModalOpen} 
        onClose={closeClassModal} 
        maxWidth="md" 
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          {editingClass ? 'Modifier la classe' : 'Nouvelle classe'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormRenderer
              fields={classFormFields}
              initialData={editingClass || {}}
              onSubmit={handleClassSubmit}
              loading={classModalLoading}
              error={classModalError}
              onCancel={closeClassModal}
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Matiere Form Modal */}
      <Dialog 
        open={matiereModalOpen} 
        onClose={closeMatiereModal} 
        maxWidth="md" 
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle>
          {editingMatiere ? 'Modifier la matière' : 'Nouvelle matière'}
          {selectedClassForMatiere && (
            <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
              Pour la classe: {selectedClassForMatiere.nom} ({selectedClassForMatiere.niveau})
            </Typography>
          )}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormRenderer
              fields={matiereFormFields}
              initialData={editingMatiere || {}}
              onSubmit={handleMatiereSubmit}
              loading={matiereModalLoading}
              error={matiereModalError}
              onCancel={closeMatiereModal}
            />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer ${deleteType === 'class' ? 'la classe' : 'la matière'} "${itemToDelete?.nom}" ?`}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setItemToDelete(null);
          setDeleteType(null);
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

      {/* Loading Backdrop */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </Box>
  );
};

// Form Renderer Component
const FormRenderer = ({ fields, initialData, onSubmit, loading, error, onCancel }) => {
  const [formData, setFormData] = useState(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const renderField = (field) => {
    const value = formData[field.name] || '';
    
    switch (field.type) {
      case 'select':
        return (
          <FormControl fullWidth key={field.name} sx={{ mb: 2 }}>
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={value}
              label={field.label}
              onChange={(e) => handleChange(field.name, e.target.value)}
              required={field.required}
            >
              {field.options.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      
      case 'number':
        return (
          <TextField
            key={field.name}
            fullWidth
            label={field.label}
            type="number"
            value={value}
            onChange={(e) => handleChange(field.name, e.target.value)}
            required={field.required}
            placeholder={field.placeholder}
            inputProps={field.inputProps}
            sx={{ mb: 2 }}
          />
        );
      
      default:
        return (
          <TextField
            key={field.name}
            fullWidth
            label={field.label}
            value={value}
            onChange={(e) => handleChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            sx={{ mb: 2 }}
          />
        );
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {fields.map(renderField)}
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
        <Button onClick={onCancel} disabled={loading}>
          Annuler
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </Box>
    </Box>
  );
};

export default GestionClassesMatieresPage;
