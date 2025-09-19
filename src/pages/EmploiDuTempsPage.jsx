import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  School as SchoolIcon,
  Book as BookIcon,
  Schedule as ScheduleIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
  CalendarToday as CalendarIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import EmploiDuTempsWidget from '../components/emploiDuTemps/EmploiDuTempsWidget';
import { classesService, matieresService, affectationsService, horairesService } from '../services/sallesAffectationService';
import GuideFloatingButton from '../components/common/GuideFloatingButton';
import '../utils/testBackendConnection'; // Import pour les tests backend

const EmploiDuTempsPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [classes, setClasses] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [affectations, setAffectations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  
  // Class management
  const [selectedClass, setSelectedClass] = useState(null);
  const [classMatieres, setClassMatieres] = useState([]);
  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classFormData, setClassFormData] = useState({
    nom: '',
    niveau: '',
    nombreEtudiants: '',
    blocPrefere: '',
    accessibiliteRequise: null
  });

  // Material management
  const [matiereModalOpen, setMatiereModalOpen] = useState(false);
  const [editingMatiere, setEditingMatiere] = useState(null);
  const [matiereFormData, setMatiereFormData] = useState({
    nom: '',
    code: '',
    dureeMinutes: '',
    type: 'CM',
    capacite: '',
    professeur: '',
    classeId: null
  });

  // Quick forms
  const [showClassForm, setShowClassForm] = useState(false);
  const [showMatiereForm, setShowMatiereForm] = useState(false);
  const [simpleClassForm, setSimpleClassForm] = useState({
    nom: '',
    niveau: '',
    nombreEtudiants: ''
  });
  const [simpleMatiereForm, setSimpleMatiereForm] = useState({
    nom: '',
    code: '',
    dureeMinutes: '',
    type: 'CM',
    professeur: ''
  });

  // Load data
  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const classesData = await classesService.getAll();
      setClasses(classesData);
      
      const matieresData = await matieresService.getAll();
      setMatieres(matieresData);
      
      const affectationsData = await affectationsService.getAll();
      setAffectations(affectationsData);
      
      setLoading(false);
      setSuccess('Données chargées');
    } catch (err) {
      console.error('Erreur lors du chargement:', err);
      setError('Erreur lors du chargement: ' + err.message);
      setLoading(false);
    }
  };

  // Load materials for a specific class
  const loadClassMatieres = async (classeId) => {
    try {
      const matieresData = await matieresService.getByClasse(classeId);
      setClassMatieres(matieresData);
    } catch (err) {
      console.error('Erreur lors du chargement des matières de la classe:', err);
      setError('Erreur lors du chargement des matières: ' + err.message);
    }
  };

  // Handle class selection
  const handleClassSelect = (classe) => {
    setSelectedClass(classe);
    loadClassMatieres(classe.id);
  };

  // Handle material drop on calendar
  const handleMaterialDrop = async (matiere, timeSlot, day) => {
    try {
      // Create a new Horaire
      const horaireData = {
        jourSemaine: day,
        heureDebut: timeSlot.start,
        heureFin: timeSlot.end,
        date: new Date().toISOString().split('T')[0]
      };
      
      const horaire = await horairesService.create(horaireData);
      
      // Create a new Affectation
      const affectationData = {
        classeId: matiere.classeId,
        matiereId: matiere.id,
        horaireId: horaire.id,
        salleId: null, // Will be assigned later
        date: new Date().toISOString().split('T')[0],
        status: 'PENDING',
        estReunion: false,
        typeAffectation: 'COURS'
      };
      
      const affectation = await affectationsService.create(affectationData);
      
      setSuccess(`Matière "${matiere.nom}" programmée avec succès!`);
      loadData(); // Refresh data
    } catch (err) {
      setError('Erreur lors de la programmation: ' + err.message);
    }
  };

  // Quick class creation
  const handleSimpleClassSubmit = async () => {
    try {
      // basic validation
      const nom = (simpleClassForm.nom || '').trim();
      const niveau = (simpleClassForm.niveau || '').trim();
      const nb = Number(simpleClassForm.nombreEtudiants);
      if (!nom) throw new Error('Le nom est requis');
      if (!niveau) throw new Error('Le niveau est requis');
      if (!Number.isInteger(nb) || nb <= 0) throw new Error('Le nombre d\'étudiants doit être un entier positif');

      const payload = { nom, niveau, nombreEtudiants: nb };

      const newClass = await classesService.create(payload);
      setClasses([...classes, newClass]);
      setSimpleClassForm({ nom: '', niveau: '', nombreEtudiants: '' });
      setShowClassForm(false);
      setSuccess('Classe créée avec succès!');
    } catch (err) {
      setError('Erreur lors de la création: ' + err.message);
    }
  };

  // Quick material creation
  const handleSimpleMatiereSubmit = async () => {
    if (!selectedClass) {
      setError('Veuillez d\'abord sélectionner une classe');
      return;
    }
    
    try {
      const newMatiere = await matieresService.create({
        ...simpleMatiereForm,
        classeId: selectedClass.id,
        capacite: selectedClass.nombreEtudiants || 30
      });
      
      setMatieres([...matieres, newMatiere]);
      setClassMatieres([...classMatieres, newMatiere]);
      setSimpleMatiereForm({ nom: '', code: '', dureeMinutes: '', type: 'CM', professeur: '' });
      setShowMatiereForm(false);
      setSuccess('Matière créée avec succès!');
    } catch (err) {
      setError('Erreur lors de la création: ' + err.message);
    }
  };

  // Full class creation
  const handleClassSubmit = async () => {
    try {
      // validation
      const nom = (classFormData.nom || '').trim();
      const niveau = (classFormData.niveau || '').trim();
      const nb = Number(classFormData.nombreEtudiants);
      if (!nom) throw new Error('Le nom est requis');
      if (!niveau) throw new Error('Le niveau est requis');
      if (!Number.isInteger(nb) || nb <= 0) throw new Error('Le nombre d\'étudiants doit être un entier positif');

      const payload = { nom, niveau, nombreEtudiants: nb };

      if (editingClass) {
        const updatedClass = await classesService.update(editingClass.id, payload);
        setClasses(classes.map(c => c.id === editingClass.id ? updatedClass : c));
        setSuccess('Classe mise à jour avec succès!');
      } else {
        const newClass = await classesService.create(payload);
        setClasses([...classes, newClass]);
        setSuccess('Classe créée avec succès!');
      }
      
      setClassModalOpen(false);
      setEditingClass(null);
      setClassFormData({ nom: '', niveau: '', nombreEtudiants: '', blocPrefere: '', accessibiliteRequise: null });
    } catch (err) {
      setError('Erreur lors de la sauvegarde: ' + err.message);
    }
  };

  // Full material creation
  const handleMatiereSubmit = async () => {
    try {
      if (editingMatiere) {
        const updatedMatiere = await matieresService.update(editingMatiere.id, matiereFormData);
        setMatieres(matieres.map(m => m.id === editingMatiere.id ? updatedMatiere : m));
        setSuccess('Matière mise à jour avec succès!');
      } else {
        const newMatiere = await matieresService.create(matiereFormData);
        setMatieres([...matieres, newMatiere]);
        if (matiereFormData.classeId === selectedClass?.id) {
          setClassMatieres([...classMatieres, newMatiere]);
        }
        setSuccess('Matière créée avec succès!');
      }
      
      setMatiereModalOpen(false);
      setEditingMatiere(null);
      setMatiereFormData({ nom: '', code: '', dureeMinutes: '', type: 'CM', capacite: '', professeur: '', classeId: null });
    } catch (err) {
      setError('Erreur lors de la sauvegarde: ' + err.message);
    }
  };

  // Delete operations
  const handleDeleteClass = async (classeId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette classe ?')) {
      try {
        await classesService.delete(classeId);
        setClasses(classes.filter(c => c.id !== classeId));
        if (selectedClass?.id === classeId) {
          setSelectedClass(null);
          setClassMatieres([]);
        }
        setSuccess('Classe supprimée avec succès!');
      } catch (err) {
        setError('Erreur lors de la suppression: ' + err.message);
      }
    }
  };

  const handleDeleteMatiere = async (matiereId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette matière ?')) {
      try {
        await matieresService.delete(matiereId);
        setMatieres(matieres.filter(m => m.id !== matiereId));
        setClassMatieres(classMatieres.filter(m => m.id !== matiereId));
        setSuccess('Matière supprimée avec succès!');
      } catch (err) {
        setError('Erreur lors de la suppression: ' + err.message);
      }
    }
  };

  // Close snackbars
  const handleCloseSnackbar = () => {
    setSuccess(null);
    setError(null);
  };

  // Initialize
  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      loadClassMatieres(selectedClass.id);
    }
  }, [selectedClass]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600, color: 'primary.main' }}>
        🗓️ Emploi du Temps & Gestion des Classes
        </Typography>

      <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
        <Tab label="📅 Emploi du Temps" />
        <Tab label="🏫 Gestion des Classes" />
        <Tab label="📚 Gestion des Matières" />
        <Tab label="🎯 Gestion par Classe" />
      </Tabs>

      {/* Tab 0: Emploi du Temps */}
      {activeTab === 0 && (
        <Box>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
            📅 Calendrier et Programmation
        </Typography>
          <EmploiDuTempsWidget 
            onMaterialDrop={handleMaterialDrop}
            classes={classes}
            matieres={matieres}
            affectations={affectations}
          />
      </Box>
      )}

      {/* Tab 1: Gestion des Classes */}
      {activeTab === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Gestion des Classes
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setClassModalOpen(true)}
            >
              Nouvelle Classe
            </Button>
          </Box>

          <Grid container spacing={3}>
            {classes.map((classe) => (
              <Grid item xs={12} sm={6} md={4} key={classe.id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                          {classe.nom}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Étudiants: {classe.nombreEtudiants || 'Non spécifié'}
                        </Typography>
                        {classe.blocPrefere && (
                          <Typography variant="body2" color="text.secondary">
                            Bloc préféré: {classe.blocPrefere}
                          </Typography>
                        )}
                      </Box>
                      <Box>
                        <IconButton
                          size="small"
              onClick={() => {
                            setEditingClass(classe);
                            setClassFormData({
                              nom: classe.nom,
                              niveau: classe.niveau || '',
                              nombreEtudiants: classe.nombreEtudiants || '',
                              blocPrefere: classe.blocPrefere || '',
                              accessibiliteRequise: classe.accessibiliteRequise
                            });
                            setClassModalOpen(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClass(classe.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
            </Box>
                    </Box>
                  </CardContent>
                </Card>
          </Grid>
            ))}
        </Grid>
        </Box>
      )}

      {/* Tab 2: Gestion des Matières */}
      {activeTab === 2 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Gestion des Matières
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setMatiereModalOpen(true)}
            >
              Nouvelle Matière
            </Button>
          </Box>

          <Grid container spacing={3}>
            {matieres.map((matiere) => (
              <Grid item xs={12} sm={6} md={4} key={matiere.id}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                          {matiere.nom}
                        </Typography>
          <Typography variant="body2" color="text.secondary">
                          Code: {matiere.code}
          </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Durée: {matiere.dureeMinutes} min
        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Type: {matiere.type || 'Non spécifié'}
                </Typography>
                        {matiere.classeId && (
                          <Typography variant="body2" color="text.secondary">
                            Classe: {classes.find(c => c.id === matiere.classeId)?.nom || 'Inconnue'}
                          </Typography>
                        )}
              </Box>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setEditingMatiere(matiere);
                            setMatiereFormData({
                              nom: matiere.nom,
                              code: matiere.code,
                              dureeMinutes: matiere.dureeMinutes,
                              type: matiere.type,
                              capacite: matiere.capacite,
                              professeur: matiere.professeur,
                              classeId: matiere.classeId
                            });
                            setMatiereModalOpen(true);
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteMatiere(matiere.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
                </Box>
      )}

      {/* Tab 3: Gestion par Classe */}
      {activeTab === 3 && (
        <Box>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
            🎯 Gestion par Classe
          </Typography>

          {/* Class Selection */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Sélectionner une Classe
            </Typography>
            
            <Grid container spacing={2}>
              {classes.map((classe) => (
                <Grid item xs={12} sm={6} md={4} key={classe.id}>
                  <Card 
                    sx={{
                      cursor: 'pointer',
                      border: selectedClass?.id === classe.id ? 2 : 1,
                      borderColor: selectedClass?.id === classe.id ? 'primary.main' : 'divider',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                    onClick={() => handleClassSelect(classe)}
                  >
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                        {classe.nom}
                          </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Étudiants: {classe.nombreEtudiants || 'Non spécifié'}
                          </Typography>
                      {selectedClass?.id === classe.id && (
                            <Chip 
                          label="Sélectionnée" 
                              color="primary"
                            size="small"
                          sx={{ mt: 1 }}
                        />
                      )}
                        </CardContent>
                      </Card>
                </Grid>
              ))}
            </Grid>

            {/* Quick Class Creation */}
            <Box sx={{ mt: 3 }}>
            <Button
              variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => setShowClassForm(!showClassForm)}
                sx={{ mb: 2 }}
            >
                {showClassForm ? 'Annuler' : 'Créer une nouvelle classe'}
            </Button>
              
              {showClassForm && (
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                    Créer une nouvelle classe
                      </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Nom de la classe"
                        value={simpleClassForm.nom}
                        onChange={(e) => setSimpleClassForm({...simpleClassForm, nom: e.target.value})}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Niveau</InputLabel>
                        <Select
                          value={simpleClassForm.niveau}
                          label="Niveau"
                          onChange={(e) => setSimpleClassForm({...simpleClassForm, niveau: e.target.value})}
                        >
                          <MenuItem value="L1">L1</MenuItem>
                          <MenuItem value="L2">L2</MenuItem>
                          <MenuItem value="L3">L3</MenuItem>
                          <MenuItem value="M1">M1</MenuItem>
                          <MenuItem value="M2">M2</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Nombre d'étudiants"
                        type="number"
                        value={simpleClassForm.nombreEtudiants}
                        onChange={(e) => setSimpleClassForm({...simpleClassForm, nombreEtudiants: e.target.value})}
                        size="small"
                      />
                    </Grid>
                  </Grid>
                  <Button
                    variant="contained"
                    onClick={handleSimpleClassSubmit}
                    sx={{ mt: 2 }}
                    disabled={!simpleClassForm.nom || !simpleClassForm.niveau || !simpleClassForm.nombreEtudiants}
                  >
                    Créer la classe
                  </Button>
        </Paper>
      )}
            </Box>
          </Paper>

          {/* Class Materials Management */}
          {selectedClass && (
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Matières de la classe: {selectedClass.nom}
        </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowMatiereForm(!showMatiereForm)}
                >
                  {showMatiereForm ? 'Annuler' : 'Ajouter une matière'}
                </Button>
          </Box>

              {/* Quick Matiere Creation */}
              {showMatiereForm && (
                <Paper sx={{ p: 2, bgcolor: 'grey.50', mb: 3 }}>
                  <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                    Créer une nouvelle matière pour {selectedClass.nom}
            </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Nom de la matière"
                        value={simpleMatiereForm.nom}
                        onChange={(e) => setSimpleMatiereForm({...simpleMatiereForm, nom: e.target.value})}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Code"
                        value={simpleMatiereForm.code}
                        onChange={(e) => setSimpleMatiereForm({...simpleMatiereForm, code: e.target.value})}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        label="Durée (minutes)"
                        type="number"
                        value={simpleMatiereForm.dureeMinutes}
                        onChange={(e) => setSimpleMatiereForm({...simpleMatiereForm, dureeMinutes: e.target.value})}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Type</InputLabel>
                        <Select
                          value={simpleMatiereForm.type}
                          label="Type"
                          onChange={(e) => setSimpleMatiereForm({...simpleMatiereForm, type: e.target.value})}
                        >
                          <MenuItem value="CM">CM</MenuItem>
                          <MenuItem value="TD">TD</MenuItem>
                          <MenuItem value="TP">TP</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        label="Professeur"
                        value={simpleMatiereForm.professeur}
                        onChange={(e) => setSimpleMatiereForm({...simpleMatiereForm, professeur: e.target.value})}
                        size="small"
                      />
                    </Grid>
                    <Grid item xs={12}>
            <Button 
                        variant="contained"
                        onClick={handleSimpleMatiereSubmit}
                        sx={{ mt: 1 }}
                        disabled={!simpleMatiereForm.nom || !simpleMatiereForm.code || !simpleMatiereForm.dureeMinutes || !simpleMatiereForm.professeur}
                        fullWidth
                      >
                        Créer la matière
            </Button>
                    </Grid>
                  </Grid>
                </Paper>
              )}

              {/* Materials List */}
          <Grid container spacing={2}>
                {classMatieres.map((matiere) => (
                  <Grid item xs={12} sm={6} md={4} key={matiere.id}>
                <Card 
                  sx={{ 
                    cursor: 'grab',
                        '&:active': { cursor: 'grabbing' },
                        border: '2px dashed',
                        borderColor: 'primary.main',
                        bgcolor: 'primary.50'
                  }}
                  draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/json', JSON.stringify(matiere));
                  }}
                >
                  <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <DragIcon sx={{ mr: 1, color: 'primary.main' }} />
                          <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {matiere.nom}
                    </Typography>
                    </Box>
                        <Typography variant="body2" color="text.secondary">
                          Code: {matiere.code}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Durée: {matiere.dureeMinutes} min
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Type: {matiere.type}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Professeur: {matiere.professeur}
                        </Typography>
                        <Alert severity="info" sx={{ mt: 1, fontSize: '0.75rem' }}>
                          💡 Glissez cette matière vers le calendrier pour la programmer
                        </Alert>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

              {classMatieres.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Aucune matière créée pour cette classe. Créez-en une pour commencer !
                </Alert>
        )}
      </Paper>
          )}

          {!selectedClass && (
            <Alert severity="info">
              Sélectionnez une classe pour gérer ses matières et les programmer dans le calendrier.
            </Alert>
          )}
          </Box>
      )}


      {/* Class Modal */}
      <Dialog open={classModalOpen} onClose={() => setClassModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingClass ? 'Modifier la Classe' : 'Nouvelle Classe'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nom de la classe"
                value={classFormData.nom}
                onChange={(e) => setClassFormData({...classFormData, nom: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Niveau</InputLabel>
                <Select
                  value={classFormData.niveau}
                  label="Niveau"
                  onChange={(e) => setClassFormData({...classFormData, niveau: e.target.value})}
                >
                  <MenuItem value="L1">L1</MenuItem>
                  <MenuItem value="L2">L2</MenuItem>
                  <MenuItem value="L3">L3</MenuItem>
                  <MenuItem value="M1">M1</MenuItem>
                  <MenuItem value="M2">M2</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nombre d'étudiants"
                type="number"
                value={classFormData.nombreEtudiants}
                onChange={(e) => setClassFormData({...classFormData, nombreEtudiants: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bloc préféré"
                value={classFormData.blocPrefere}
                onChange={(e) => setClassFormData({...classFormData, blocPrefere: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Accessibilité requise</InputLabel>
                <Select
                  value={classFormData.accessibiliteRequise}
                  label="Accessibilité requise"
                  onChange={(e) => setClassFormData({...classFormData, accessibiliteRequise: e.target.value})}
                >
                  <MenuItem value={null}>Aucune</MenuItem>
                  <MenuItem value={true}>Oui</MenuItem>
                  <MenuItem value={false}>Non</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClassModalOpen(false)}>Annuler</Button>
          <Button onClick={handleClassSubmit} variant="contained">
            {editingClass ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Matiere Modal */}
      <Dialog open={matiereModalOpen} onClose={() => setMatiereModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingMatiere ? 'Modifier la Matière' : 'Nouvelle Matière'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nom de la matière"
                value={matiereFormData.nom}
                onChange={(e) => setMatiereFormData({...matiereFormData, nom: e.target.value})}
              />
              </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Code"
                value={matiereFormData.code}
                onChange={(e) => setMatiereFormData({...matiereFormData, code: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Durée (minutes)"
                type="number"
                value={matiereFormData.dureeMinutes}
                onChange={(e) => setMatiereFormData({...matiereFormData, dureeMinutes: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={matiereFormData.type}
                  label="Type"
                  onChange={(e) => setMatiereFormData({...matiereFormData, type: e.target.value})}
                >
                  <MenuItem value="CM">CM</MenuItem>
                  <MenuItem value="TD">TD</MenuItem>
                  <MenuItem value="TP">TP</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Capacité"
                type="number"
                value={matiereFormData.capacite}
                onChange={(e) => setMatiereFormData({...matiereFormData, capacite: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Professeur"
                value={matiereFormData.professeur}
                onChange={(e) => setMatiereFormData({...matiereFormData, professeur: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Classe</InputLabel>
                <Select
                  value={matiereFormData.classeId || ''}
                  label="Classe"
                  onChange={(e) => setMatiereFormData({...matiereFormData, classeId: e.target.value})}
                >
                  <MenuItem value="">Aucune classe</MenuItem>
                  {classes.map(classe => (
                    <MenuItem key={classe.id} value={classe.id}>
                      {classe.nom}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMatiereModalOpen(false)}>Annuler</Button>
          <Button onClick={handleMatiereSubmit} variant="contained">
            {editingMatiere ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success/Error Snackbars */}
      <Snackbar open={!!success} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {success}
        </Alert>
      </Snackbar>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {loading && (
        <Box sx={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          bgcolor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <Box sx={{ textAlign: 'center', bgcolor: 'white', p: 3, borderRadius: 2 }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography>Chargement en cours...</Typography>
          </Box>
        </Box>
      )}

      {/* Interactive Guide Components */}
      <GuideFloatingButton 
        currentPage="calendar"
        userRole="user"
        hasNotifications={true}
        onStepComplete={(step) => {
          console.log('Calendar guide step completed:', step);
          
          // Handle navigation from guide
          if (step && step.action === 'navigate') {
            // Navigate to the specified page
            if (step.page === 'rooms') {
              window.location.href = '/gestion-salles';
            } else if (step.page === 'home') {
              window.location.href = '/';
            }
          }
        }}
      />
    </Box>
  );
};

export default EmploiDuTempsPage;
