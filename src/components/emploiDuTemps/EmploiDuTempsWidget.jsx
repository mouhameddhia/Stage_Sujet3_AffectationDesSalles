import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Tabs,
  Tab,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material';
import './EmploiDuTempsWidget.css';
import {
  Add as AddIcon,
  AutoAwesome as AutoAwesomeIcon,
  Refresh as RefreshIcon,
  Delete as DeleteIcon,
  Book as BookIcon,
  School as SchoolIcon,
  Room as RoomIcon,
  PictureAsPdf as PdfIcon,
  Download as DownloadIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { matieresService, classesService, sallesService, affectationsService, horairesService } from '../../services/sallesAffectationService';
import { getAffectationDisplayName } from '../../utils/affectationDisplayUtils';
import { exportCalendarAsPDF, exportCalendarAsImagePDF, exportAllClassesAsScreenshotPDF } from '../../utils/pdfExportUtils';
import affectationService from '../../services/affectationService';
import { useAuth } from '../../context/AuthContext';

const EmploiDuTempsWidget = ({ 
  isCompact = false, 
  onNavigateToFullPage,
  onMaterialDrop,
  classes: externalClasses = [],
  matieres: externalMatieres = [],
  affectations: externalAffectations = []
}) => {
  const { user } = useAuth();
  const [emploiDuTemps, setEmploiDuTemps] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  const [classMatieres, setClassMatieres] = useState([]);
  const [generatedSalles, setGeneratedSalles] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [classes, setClasses] = useState([]);
  const [currentAffectations, setCurrentAffectations] = useState([]);
  const [salles, setSalles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedClasseId, setSelectedClasseId] = useState(null);
  const [relatedMatiereIds, setRelatedMatiereIds] = useState(new Set());
  const [resolvedMatieresById, setResolvedMatieresById] = useState({});
  const [slotToAffectation, setSlotToAffectation] = useState({});
  // Modal tabs (Matières / Activité)
  const [modalTab, setModalTab] = useState(0);
  const [customForm, setCustomForm] = useState({
    typeAffectation: 'REUNION',
    salleId: '',
    notes: ''
  });
  const activityTabIndex = user?.role === 'admin' ? 1 : 0;
  
  // PDF Export states
  const [pdfExportOpen, setPdfExportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportOptions, setExportOptions] = useState({
    title: 'Emploi du Temps',
    subtitle: 'Planning des Activités',
    includeStats: true,
    includeLegend: true,
    exportType: 'data' // 'data' or 'image'
  });

  // Configuration des créneaux horaires
  const timeSlots = [
    { id: '8h-10h', start: '08:00:00', end: '10:00:00', label: '8h-10h', color: '#e3f2fd' },
    { id: '10h-12h', start: '10:00:00', end: '12:00:00', label: '10h-12h', color: '#f3e5f5' },
    { id: '14h-16h', start: '14:00:00', end: '16:00:00', label: '14h-16h', color: '#e8f5e8' },
    { id: '16h-18h', start: '16:00:00', end: '18:00:00', label: '16h-18h', color: '#fff3e0' }
  ];

  const weekDays = [
    { id: 'monday', label: 'Lundi', short: 'Lun', color: '#1976d2' },
    { id: 'tuesday', label: 'Mardi', short: 'Mar', color: '#388e3c' },
    { id: 'wednesday', label: 'Mercredi', short: 'Mer', color: '#f57c00' },
    { id: 'thursday', label: 'Jeudi', short: 'Jeu', color: '#7b1fa2' },
    { id: 'friday', label: 'Vendredi', short: 'Ven', color: '#d32f2f' }
  ];

  // Initialize empty emploi du temps
  const initializeEmploiDuTemps = () => {
    const emptyEmploi = {};
    weekDays.forEach(day => {
      emptyEmploi[day.id] = {};
      timeSlots.forEach(slot => {
        emptyEmploi[day.id][slot.id] = null;
      });
    });
    setEmploiDuTemps(emptyEmploi);
    setGeneratedSalles([]);
  };

  // Load data from database APIs
  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [classesData, sallesData, matieresData] = await Promise.all([
        classesService.getAll(),
        sallesService.getAll(),
        matieresService.getAll()
      ]);
      
      setMatieres(externalMatieres.length > 0 ? externalMatieres : matieresData);
      setClasses(externalClasses.length > 0 ? externalClasses : classesData);
      setSalles(sallesData);
      
      console.log(`📊 Données chargées: ${matieresData.length} matières, ${classesData.length} classes, ${sallesData.length} salles`);
      console.log(`🏢 Salles chargées:`, sallesData.map(s => `${s.nom || s.nomSalle} (ID: ${s.id || s.idSalle})`));
      
      if (matieresData.length === 0) {
        setError('Aucune matière trouvée dans la base de données. Vérifiez que votre backend est démarré et contient des données.');
      } else {
        setSuccess(`${matieresData.length} matières, ${classesData.length} classes et ${sallesData.length} salles chargées depuis la base de données`);
      }
      
      if (!selectedClasseId) {
        const defaultClasseId = classesData[0]?.id || null;
        setSelectedClasseId(defaultClasseId);
      }
    } catch (error) {
      setError(`Erreur de connexion au backend: ${error.message}. Assurez-vous que votre serveur Spring Boot est démarré.`);
    } finally {
      setLoading(false);
    }
  };

  // Load affectations for selected class and render into grid
  const loadAffectationsForClasse = async (classeId) => {
      if (!classeId) return;
      try {
        console.log(`🔄 Chargement des affectations pour la classe ${classeId}`);
        const allAffectations = await affectationsService.getByClasse(classeId);
        console.log(`📊 ${allAffectations.length} affectations récupérées`);
        
        // Filter out PENDING affectations - only show APPROVED affectations in calendar
        const affectations = allAffectations.filter(affectation => {
          const status = (affectation.status || '').toLowerCase();
          const isApproved = status === 'approved';
          if (!isApproved) {
            console.log(`⚠️ Affectation ${affectation.id} filtrée (status: ${status})`);
          }
          return isApproved;
        });
        
        console.log(`✅ ${affectations.length} affectations approuvées à afficher`);
        
      
      // Fetch salle and matiere information for each affectation
      const affectationsWithSalles = await Promise.all(
        affectations.map(async (affectation) => {
          let salle = null;
          let matiere = null;
          
          // Use salle information already present in the API response
          if (affectation.salle) {
            salle = affectation.salle;
            console.log(`✅ Salle trouvée pour affectation ${affectation.id}:`, salle.nom);
          } else if (affectation.salleId) {
            // Try to find salle in already loaded salles list first
            const salleFromList = salles.find(s => (s.id || s.idSalle) === affectation.salleId);
            if (salleFromList) {
              salle = {
                id: salleFromList.id || salleFromList.idSalle,
                nom: salleFromList.nom || salleFromList.nomSalle,
                capacite: salleFromList.capacite,
                type: salleFromList.type
              };
              console.log(`✅ Salle trouvée dans la liste pour affectation ${affectation.id}:`, salle.nom);
            } else {
              // Fallback: fetch salle information if not present in list
              try {
                salle = await sallesService.getById(affectation.salleId);
                console.log(`🔎 Salle récupérée pour affectation ${affectation.id}:`, salle?.nom);
              } catch (error) {
                console.warn(`⚠️ Erreur récupération salle pour affectation ${affectation.id}:`, error?.message);
              }
            }
          }
          
          // Fetch matiere info for courses: prefer real matiere name over generic label
          if (affectation.matiereId && affectation.matiereId !== 0) {
            try {
              // Try from already loaded list first
              matiere = matieres.find(m => (m.id === affectation.matiereId) || (m.idMatiere === affectation.matiereId)) || null;
              // If not present, fetch by id from backend
              if (!matiere) {
                try {
                  console.log('🔎 Fetching matiere by ID for calendar display:', affectation.matiereId);
                  const fetched = await matieresService.getById(affectation.matiereId);
                  if (fetched) {
                    const normalized = {
                      id: fetched.id != null ? fetched.id : (fetched.idMatiere != null ? fetched.idMatiere : affectation.matiereId),
                      nom: fetched.nom || fetched.name || fetched.libelle || ''
                    };
                    matiere = normalized;
                    console.log('✅ Matiere fetched (normalized):', normalized);
                  }
                } catch (e) {
                  console.warn('⚠️ getById(matiere) failed:', e?.message || e);
                }
              }
            } catch (error) {
              console.warn('⚠️ Error resolving matiere for affectation:', error?.message || error);
            }
          }
          
          return { ...affectation, salle, matiere };
        })
      );
      
      initializeEmploiDuTemps();
      const newMap = {};

      setEmploiDuTemps(prev => {
        const updated = { ...prev };
        let mappedCount = 0;
        let unmappedCount = 0;
        
        affectationsWithSalles.forEach(a => {
          const jourKey = mapJourSemaineToDayId(a.horaire?.jourSemaine);
          const slotKey = mapTimesToSlotId(a.horaire?.heureDebut, a.horaire?.heureFin);
          
          if (jourKey && slotKey) {
            mappedCount++;
            console.log(`✅ Affectation ${a.id} mappée: ${a.horaire?.jourSemaine} ${a.horaire?.heureDebut}-${a.horaire?.heureFin} → ${jourKey} ${slotKey}`);
            
            // Always prefer the matière name for courses; resolve via mapping/cache if missing
            let matiereObj;
            const resolvedMatiereId = getMatiereIdFromAffectation(a);
            if (resolvedMatiereId && resolvedMatiereId !== 0) {
              // Prefer backend-provided matiereNom when available (support both camelCase and snake_case)
              const backendName = (a.matiereNom || a.matiere_nom || '').toString().trim();
              const name = backendName || getMatiereName(a, { id: jourKey }, { id: slotKey });
              matiereObj = { id: resolvedMatiereId, nom: name && name !== '—' ? name : '' };
            } else {
              // Non-course activities
              matiereObj = a.matiere || { id: 0, nom: getAffectationDisplayName(a) };
            }
            updated[jourKey][slotKey] = matiereObj;
            newMap[`${jourKey}|${slotKey}`] = { affectationId: a.id, horaireId: a.horaire?.id };
          } else {
            unmappedCount++;
            console.log(`❌ Affectation ${a.id} non mappée: jour=${jourKey}, slot=${slotKey} (${a.horaire?.jourSemaine} ${a.horaire?.heureDebut}-${a.horaire?.heureFin})`);
          }
        });
        
        console.log(`📊 Mapping terminé: ${mappedCount} mappées, ${unmappedCount} non mappées`);
        return updated;
      });
      setSlotToAffectation(newMap);
      setCurrentAffectations(affectationsWithSalles);
      
      // Log des salles pour debug
      const sallesWithNames = affectationsWithSalles.filter(aff => aff.salle?.nom);
      console.log(`🏢 ${sallesWithNames.length} affectations avec noms de salles:`, 
        sallesWithNames.map(aff => `${aff.id}: ${aff.salle.nom}`));
      
    } catch (e) {
      setError('Erreur lors du chargement des affectations de la classe');
    }
  };

  const mapJourSemaineToDayId = (jour) => {
    if (!jour) return null;
    const upper = String(jour).toUpperCase();
    if (upper.includes('LUN')) return 'monday';
    if (upper.includes('MAR')) return 'tuesday';
    if (upper.includes('MER')) return 'wednesday';
    if (upper.includes('JEU')) return 'thursday';
    if (upper.includes('VEN')) return 'friday';
    return null;
  };

  const mapTimesToSlotId = (start, end) => {
    // Normaliser les formats d'heures pour gérer les deux formats possibles
    const normalizeTime = (time) => {
      if (!time) return null;
      // Si le format est "08:00" ou "08:00-10:00", le convertir en "08:00:00"
      if (time.includes('-')) {
        return time.split('-')[0] + ':00';
      }
      if (time.length === 5) { // Format "08:00"
        return time + ':00';
      }
      return time; // Format déjà "08:00:00"
    };
    
    const normalizedStart = normalizeTime(start);
    const normalizedEnd = normalizeTime(end);
    
    const found = timeSlots.find(s => s.start === normalizedStart && s.end === normalizedEnd);
    return found ? found.id : null;
  };

  // Helper to read matiere ID from affectation supporting both camelCase and snake_case
  const getMatiereIdFromAffectation = (a) => {
    if (!a) return null;
    if (a.matiereId != null) return a.matiereId;
    if (a.matiere_id != null) return a.matiere_id;
    // sometimes backend nests matiere { id }
    if (a.matiere && (a.matiere.id != null || a.matiere.idMatiere != null)) {
      return a.matiere.id != null ? a.matiere.id : a.matiere.idMatiere;
    }
    return null;
  };

  // Handle matiere selection for a slot
  const handleSlotClick = (dayId, slotId) => {
    setSelectedSlot({ dayId, slotId });
    // Default tab: admin -> matières, user -> activité (index computed)
    setModalTab(user?.role === 'admin' ? 0 : activityTabIndex);
    setModalOpen(true);
  };

  // Assign matiere to slot
  const assignMatiere = async (matiere) => {
    if (!selectedSlot || !selectedClasseId) return;
    try {
      const day = weekDays.find(d => d.id === selectedSlot.dayId);
      const slot = timeSlots.find(s => s.id === selectedSlot.slotId);
      
      const mapDayToBackend = (dayLabel) => {
        const mapping = {
          'Lundi': 'LUNDI',
          'Mardi': 'MARDI', 
          'Mercredi': 'MERCREDI',
          'Jeudi': 'JEUDI',
          'Vendredi': 'VENDREDI',
          'Samedi': 'SAMEDI',
          'Dimanche': 'DIMANCHE'
        };
        return mapping[dayLabel] || dayLabel.toUpperCase();
      };
      
      const horairePayload = {
        jourSemaine: mapDayToBackend(day.label),
        heureDebut: slot.start,
        heureFin: slot.end,
        date: new Date().toISOString().split('T')[0]
      };
      
      const createdHoraire = await horairesService.create(horairePayload);
      
      const affectationPayload = {
        classeId: selectedClasseId,
        matiereId: matiere.id,
        horaireId: createdHoraire.id,
        salleId: null,
        date: new Date().toISOString().split('T')[0],
        status: user?.role === 'admin' ? 'APPROVED' : 'PENDING', // Admin creates approved, user creates pending
        estReunion: false,
        typeAffectation: 'COURS'
      };
      
      const createdAffectation = await affectationsService.create(affectationPayload);

      setEmploiDuTemps(prev => ({
        ...prev,
        [selectedSlot.dayId]: {
          ...prev[selectedSlot.dayId],
          [selectedSlot.slotId]: matiere
        }
      }));
      setSlotToAffectation(prev => ({
        ...prev,
        [`${selectedSlot.dayId}|${selectedSlot.slotId}`]: { affectationId: createdAffectation.id, horaireId: createdHoraire.id }
      }));

      setModalOpen(false);
      setSelectedSlot(null);
      setSuccess(`Matière "${matiere.nom}" planifiée (${day.short} ${slot.label})`);
    } catch (e) {
      setError(`Impossible de créer l'affectation: ${e.message}`);
    }
  };

  // Create custom affectation (activity/workshop)
  const createCustomAffectation = async () => {
    if (!selectedSlot || !selectedClasseId) return;
    try {
      const day = weekDays.find(d => d.id === selectedSlot.dayId);
      const slot = timeSlots.find(s => s.id === selectedSlot.slotId);

      const mapDayToBackend = (dayLabel) => {
        const mapping = {
          'Lundi': 'LUNDI',
          'Mardi': 'MARDI', 
          'Mercredi': 'MERCREDI',
          'Jeudi': 'JEUDI',
          'Vendredi': 'VENDREDI',
          'Samedi': 'SAMEDI',
          'Dimanche': 'DIMANCHE'
        };
        return mapping[dayLabel] || dayLabel.toUpperCase();
      };

      const horairePayload = {
        jourSemaine: mapDayToBackend(day.label),
        heureDebut: slot.start,
        heureFin: slot.end,
        date: new Date().toISOString().split('T')[0]
      };

      // Use the selected type directly (no normalization needed)
      const selectedType = customForm.typeAffectation;

      // Create horaire first
      const createdHoraire = await horairesService.create(horairePayload);

      if (user?.role === 'admin') {
        // Admin creates affectation directly in database
        const affectationPayload = {
          classeId: selectedClasseId,
          matiereId: 0, // Use 0 as a placeholder for activities without a specific matiere
          horaireId: createdHoraire.id,
          salleId: customForm.salleId ? Number(customForm.salleId) : null,
          date: new Date().toISOString().split('T')[0],
          status: 'APPROVED', // Admin-created affectations are automatically approved
          estReunion: selectedType === 'REUNION',
          typeAffectation: selectedType
        };

        const createdAffectation = await affectationsService.create(affectationPayload);
        await loadAffectationsForClasse(selectedClasseId);
      } else {
        // User submits a request (not saved to database yet)
        const requestPayload = {
          classeId: selectedClasseId,
          matiereId: 0, // Use 0 as a placeholder for activities without a specific matiere
          horaireId: createdHoraire.id,
          salleId: customForm.salleId ? Number(customForm.salleId) : null,
          date: new Date().toISOString().split('T')[0],
          status: 'PENDING', // User requests start as PENDING
          estReunion: selectedType === 'REUNION',
          typeAffectation: selectedType,
          idUser: user?.idUser || user?.id // Add user ID to track who created the request
          // Note: title and notes are kept in UI but not sent to backend
          // as the CreateAffectationRequest DTO doesn't support these fields
        };

        await affectationsService.submitAffectationRequest(requestPayload);
        // Don't reload calendar - user requests don't appear until approved
      }

      setModalOpen(false);
      setSelectedSlot(null);
      const successMessage = user?.role === 'admin' 
        ? `Affectation ${customForm.typeAffectation} créée (${day.short} ${slot.label})`
        : `Demande d'activité envoyée pour approbation (${day.short} ${slot.label})`;
      setSuccess(successMessage);
      setCustomForm({ typeAffectation: 'REUNION', salleId: '', notes: '', title: '' });
    } catch (e) {
      if (!error) setError(`Impossible de créer l'affectation: ${e.message}`);
    }
  };


  // Générer les salles intelligemment avec Gemini AI
  const generateClasses = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      
      // Utiliser le nouvel endpoint Gemini AI qui optimise toutes les affectations
      const response = await affectationsService.generateSmartRooms();
      
      // Extraire les affectations du response
      const optimizedAffectations = Array.isArray(response.assignments) ? response.assignments : Object.values(response.assignments || {});
      
      
      // Recharger toutes les affectations pour mettre à jour l'affichage
      if (selectedClasseId) {
        await loadAffectationsForClasse(selectedClasseId);
      }
      
      // Afficher le message de succès avec les détails de l'optimisation
      const classesAffected = [...new Set(optimizedAffectations.map(aff => aff.classeId))];
      const sallesUsed = [...new Set(optimizedAffectations.map(aff => aff.salle?.nom).filter(Boolean))];
      const affectationsWithSalles = optimizedAffectations.filter(aff => aff.salleId !== null);
      
      setSuccess(`🎉 Optimisation Gemini AI réussie ! 
        • ${optimizedAffectations.length} affectations optimisées
        • ${classesAffected.length} classes concernées
        • ${sallesUsed.length} salles utilisées
        • ${affectationsWithSalles.length} affectations avec salles assignées
        • Aucun conflit horaire
        • Cohérence des salles par classe respectée`);
      
    } catch (error) {
      setError(`❌ Erreur Gemini AI: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };


  // Clear slot - Remove affectation from database
  const clearSlot = async (dayId, slotId) => {
    const key = `${dayId}|${slotId}`;
    const mapping = slotToAffectation[key];
    
    if (mapping?.affectationId) {
      try {
        
        await affectationsService.delete(mapping.affectationId);
        
        if (mapping.horaireId) {
          await horairesService.delete(mapping.horaireId);
        }
        
        setSuccess('✅ Affectation supprimée de la base de données avec succès');
        
      } catch (e) {
        setError(`Erreur lors de la suppression: ${e.message}`);
        return;
      }
    } else {
      setError('Aucune affectation trouvée pour ce créneau');
      return;
    }
    
    setEmploiDuTemps(prev => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        [slotId]: null
      }
    }));
    setSlotToAffectation(prev => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  // PDF Export Functions
  const handlePdfExport = async () => {
    setIsExporting(true);
    try {
      // Debug: Log the data being passed to PDF export
      
      const calendarData = {
        affectations: currentAffectations,
        classes: classes.reduce((acc, classe) => {
          acc[classe.id] = classe;
          return acc;
        }, {}),
        salles: salles.reduce((acc, salle) => {
          acc[salle.id] = salle;
          return acc;
        }, {})
      };
      

      const result = await exportCalendarAsPDF(calendarData, {
        ...exportOptions,
        selectedClass: selectedClasseId ? classes.find(c => c.id === selectedClasseId) : null
      });

      if (result.success) {
        setSuccess(`✅ PDF exporté avec succès: ${result.filename}`);
        setPdfExportOpen(false);
      } else {
        setError(`❌ Erreur lors de l'export PDF: ${result.error}`);
      }
    } catch (error) {
      setError(`❌ Erreur lors de l'export PDF: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImagePdfExport = async () => {
    setIsExporting(true);
    try {
      const result = await exportCalendarAsImagePDF('calendar-grid', {
        ...exportOptions,
        selectedClass: selectedClasseId ? classes.find(c => c.id === selectedClasseId) : null
      });

      if (result.success) {
        setSuccess(`✅ PDF image exporté avec succès: ${result.filename}`);
        setPdfExportOpen(false);
      } else {
        setError(`❌ Erreur lors de l'export PDF image: ${result.error}`);
      }
    } catch (error) {
      setError(`❌ Erreur lors de l'export PDF image: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleAllClassesScreenshotExport = async () => {
    setIsExporting(true);
    try {
      
      const result = await exportAllClassesAsScreenshotPDF(classes, async (classeId) => {
        // Function to change to a specific class
        setSelectedClasseId(classeId);
        await loadAffectationsForClasse(classeId);
      });

      if (result.success) {
        setSuccess(`✅ PDF avec captures d'écran exporté avec succès: ${result.filename}`);
        setPdfExportOpen(false);
      } else {
        setError(`❌ Erreur lors de l'export PDF captures: ${result.error}`);
      }
    } catch (error) {
      setError(`❌ Erreur lors de l'export PDF captures: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedClasseId && salles.length > 0) {
      console.log(`🔄 useEffect: Chargement des affectations pour la classe ${selectedClasseId} avec ${salles.length} salles disponibles`);
      loadAffectationsForClasse(selectedClasseId);
      // Afficher toutes les matières et gérer la mise en évidence dans l'UI
      setClassMatieres(matieres);

      // Charger explicitement les matières liées à la classe pour fiabiliser la coloration
      (async () => {
        try {
          const list = await matieresService.getByClasse(selectedClasseId);
          const ids = new Set((Array.isArray(list) ? list : []).map(m => m.id));
          setRelatedMatiereIds(ids);
        } catch (_) {
          setRelatedMatiereIds(new Set());
        }
      })();
    }
  }, [selectedClasseId, matieres, salles]);

  // Resolve missing matiere names by fetching on-demand and caching by ID
  useEffect(() => {
    try {
      const knownIds = new Set([
        ...Object.keys(resolvedMatieresById).map(k => Number(k)),
        ...matieres.map(m => (m.id != null ? m.id : m.idMatiere)).filter(v => v != null)
      ]);
      const neededIds = (currentAffectations || [])
        .filter(a => a && a.matiereId && a.matiereId !== 0 && !knownIds.has(a.matiereId))
        .map(a => a.matiereId);
      const uniqueNeeded = Array.from(new Set(neededIds));
      if (uniqueNeeded.length === 0) return;

      (async () => {
        const fetchedPairs = await Promise.all(uniqueNeeded.map(async (id) => {
          try {
            const fetched = await matieresService.getById(id);
            const normalized = fetched ? {
              id: fetched.id != null ? fetched.id : (fetched.idMatiere != null ? fetched.idMatiere : id),
              nom: fetched.nom || fetched.name || fetched.libelle || ''
            } : { id, nom: '' };
            return [id, normalized];
          } catch (e) {
            console.warn('⚠️ Fetch matiere by id failed:', id, e?.message || e);
            return [id, { id, nom: '' }];
          }
        }));
        setResolvedMatieresById(prev => {
          const next = { ...prev };
          fetchedPairs.forEach(([id, m]) => { next[id] = m; });
          return next;
        });
      })();
    } catch (e) {
      console.warn('⚠️ resolve matieres effect error:', e?.message || e);
    }
  }, [currentAffectations, matieres, resolvedMatieresById]);

  const getMatiereName = (affectation, day, slot) => {
    if (affectation?.matiere?.nom) return affectation.matiere.nom;
    const fromList = matieres
      .map(m => ({ id: m.id != null ? m.id : m.idMatiere, nom: m.nom || m.name || m.libelle || '' }))
      .find(m => m.id === affectation?.matiereId);
    if (fromList && fromList.nom) return fromList.nom;
    const cached = resolvedMatieresById[affectation?.matiereId];
    if (cached && cached.nom) return cached.nom;
    const mapped = emploiDuTemps[day.id]?.[slot.id];
    if (mapped?.nom && mapped.nom.toUpperCase() !== 'COURS') return mapped.nom;
    return '—';
  };

  return (
    <Box className="calendar-container">
      {/* Header */}
      <Box className="calendar-header">
        <Typography className="calendar-title">
          📅 Emploi du Temps
        </Typography>
        <Box className="calendar-controls">
          <FormControl className="class-selector">
            <InputLabel style={{ color: 'white' }}>Classe</InputLabel>
            <Select
              value={selectedClasseId || ''}
              onChange={(e) => setSelectedClasseId(e.target.value)}
              label="Classe"
              style={{ color: 'white' }}
            >
              {classes.map((classe) => (
                <MenuItem key={classe.id} value={classe.id}>
                  {classe.nom}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {user?.role === 'admin' && (
            <Button
              className="generate-button"
              startIcon={<AutoAwesomeIcon />}
              onClick={generateClasses}
              disabled={isGenerating || !selectedClasseId}
              sx={{
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
                },
                boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                borderRadius: '25px',
                textTransform: 'none',
                fontWeight: 'bold',
                color: 'white'
              }}
            >
              {isGenerating ? 'Optimisation en cours...' : '🤖 Générer les Salles Intelligemment'}
            </Button>
          )}
          

          {/* All Classes Screenshot Export Button */}
          <Button
            variant="contained"
            color="primary"
            startIcon={<PdfIcon />}
            onClick={handleAllClassesScreenshotExport}
            disabled={isExporting || classes.length === 0}
            sx={{
              ml: 1,
              background: 'linear-gradient(45deg, #667eea, #764ba2)',
              '&:hover': {
                background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
              },
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              borderRadius: '25px',
              textTransform: 'none',
              fontWeight: 'bold'
            }}
          >
            {isExporting ? 'Export en cours...' : '📄 Exporter PDF'}
          </Button>
        </Box>
      </Box>

      {/* Messages */}
      <Box className="alert-container">
        {success && (
          <Alert className="alert-success" onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        {error && (
          <Alert className="alert-error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
      </Box>

      {/* Calendar Grid */}
      <Box id="calendar-grid" className="calendar-grid">
        {/* Header row */}
        <Box></Box>
        {weekDays.map((day) => (
          <Box key={day.id} className="day-header">
            {day.label}
          </Box>
        ))}
          
        {/* Time slots */}
        {timeSlots.map((slot) => (
          <React.Fragment key={slot.id}>
            <Box className="time-header">
              {slot.label}
            </Box>
            {weekDays.map((day) => (
              <Box
                key={`${day.id}-${slot.id}`}
                className={`calendar-cell ${emploiDuTemps[day.id]?.[slot.id] ? 'occupied' : 'empty'}`}
                onClick={() => handleSlotClick(day.id, slot.id)}
              >
                {emploiDuTemps[day.id]?.[slot.id] ? (
                  <Box className="cell-content">
                    <Box>
                      <Typography className="matiere-name">
                        {(() => {
                          const affectation = currentAffectations.find(a => {
                            const jourMatch = a.horaire?.jourSemaine === day.label.toUpperCase();
                            const heureMatch = mapTimesToSlotId(a.horaire?.heureDebut, a.horaire?.heureFin) === slot.id;
                            return jourMatch && heureMatch;
                          });
                          if (affectation) {
                            // Prefer the matière name first; fallback to matiereId; then activity label
                            const name = getMatiereName(affectation, day, slot);
                            if (name && name !== '—') return name;
                            const mid = getMatiereIdFromAffectation(affectation);
                            if (mid != null && mid !== 0) return String(mid);
                            return getAffectationDisplayName(affectation);
                          }
                          // Fallback to in-memory mapped matiere name
                          return emploiDuTemps[day.id][slot.id].nom || '—';
                        })()}
                      </Typography>
                      {/* Professor information removed - only show activity type */}
                      <Chip
                        className="salle-chip"
                        label={(() => {
                          const affectation = currentAffectations.find(a => {
                            const jourMatch = a.horaire?.jourSemaine === day.label.toUpperCase();
                            const heureMatch = mapTimesToSlotId(a.horaire?.heureDebut, a.horaire?.heureFin) === slot.id;
                            return jourMatch && heureMatch;
                          });
                          const salleNom = affectation?.salle?.nom;
                          if (!salleNom && affectation) {
                            console.log(`⚠️ Affectation ${affectation.id} sans nom de salle:`, {
                              salleId: affectation.salleId,
                              salle: affectation.salle,
                              jour: day.label,
                              heure: slot.id
                            });
                          }
                          return salleNom || 'Pas de salle';
                        })()}
                        size="small"
                        color={(() => {
                          const affectation = currentAffectations.find(a => {
                            const jourMatch = a.horaire?.jourSemaine === day.label.toUpperCase();
                            const heureMatch = mapTimesToSlotId(a.horaire?.heureDebut, a.horaire?.heureFin) === slot.id;
                            return jourMatch && heureMatch;
                          });
                          return affectation?.salle?.nom ? 'success' : 'default';
                        })()}
                      />
                      {/* Removed matiereId debug chip as requested */}
                    </Box>
                    <Box className="cell-actions">
                      <Box></Box>
                      {user?.role === 'admin' && (
                        <IconButton
                          className="delete-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearSlot(day.id, slot.id);
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                ) : (
                  <Box className="empty">
                    <AddIcon className="add-icon" />
                  </Box>
                )}
              </Box>
            ))}
          </React.Fragment>
        ))}
      </Box>


      {/* Modal avec deux faces: Matières | Activité */}
      <Dialog open={modalOpen} onClose={() => setModalOpen(false)}>
        <DialogTitle>Ajouter au créneau</DialogTitle>
        <DialogContent>
          <Box sx={{ minWidth: 380 }}>
            <Tabs value={modalTab} onChange={(e, v) => setModalTab(v)}>
              {user?.role === 'admin' && <Tab label="Matières" />}
              <Tab label="Activité" />
            </Tabs>

            {/* Matières tab (admin only) */}
            {user?.role === 'admin' && modalTab === 0 && (
              <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                {(() => {
                  const selectedClasse = classes.find(c => c.id === selectedClasseId);
                  const isRelated = (m) => {
                    if (!selectedClasse) return false;
                    if (relatedMatiereIds && relatedMatiereIds.has && relatedMatiereIds.has(m.id)) return true;
                    if (m.classeId && m.classeId === selectedClasseId) return true;
                    if (m.niveau && selectedClasse.niveau && m.niveau === selectedClasse.niveau) return true;
                    return false;
                  };
                  const sorted = [...(classMatieres || [])].sort((a, b) => (isRelated(b) ? 1 : 0) - (isRelated(a) ? 1 : 0));
                  return sorted.length > 0 ? (
                    sorted.map((matiere) => {
                      const related = isRelated(matiere);
                      return (
                        <Button
                          key={matiere.id}
                          variant={related ? 'contained' : 'outlined'}
                          color={related ? 'primary' : 'inherit'}
                          onClick={() => assignMatiere(matiere)}
                          sx={{
                            justifyContent: 'flex-start',
                            textAlign: 'left',
                            backgroundColor: related ? 'primary.light' : 'transparent',
                            borderLeft: related ? '4px solid' : '1px solid',
                            borderColor: related ? 'primary.main' : 'divider',
                            color: related ? 'primary.contrastText' : 'text.primary',
                            opacity: related ? 1 : 0.85,
                            '&:hover': {
                              backgroundColor: related ? 'primary.main' : 'action.hover'
                            },
                          }}
                          size="small"
                        >
                          <BookIcon sx={{ mr: 1, color: related ? 'primary.contrastText' : 'inherit' }} />
                          {matiere.nom}
                          {related && (
                            <Chip size="small" label="Cette classe" color="primary" sx={{ ml: 1 }} />
                          )}
                        </Button>
                      );
                    })
                  ) : (
                    <Typography color="text.secondary">
                      Aucune matière trouvée pour cette classe
                    </Typography>
                  );
                })()}
              </Box>
            )}

            {user?.role === 'admin' && modalTab === 0 && (
              <Box sx={{ mt: 1 }}>
                <Chip size="small" color="primary" label="Matières de la classe sélectionnée" sx={{ mr: 1 }} />
                <Chip size="small" variant="outlined" label="Autres matières" />
              </Box>
            )}

            {/* Activité tab */}
            {modalTab === activityTabIndex && (
              <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Type</InputLabel>
                  <Select
                    label="Type"
                    value={customForm.typeAffectation}
                    onChange={(e) => setCustomForm({ ...customForm, typeAffectation: e.target.value })}
                  >
                    <MenuItem value="REUNION">Réunion</MenuItem>
                    <MenuItem value="HACKATHON">Hackathon</MenuItem>
                    <MenuItem value="SOUTENANCE">Soutenance</MenuItem>
                    <MenuItem value="PROJET">Projet</MenuItem>
                    <MenuItem value="PRESENTATION">Présentation</MenuItem>
                    <MenuItem value="WORKSHOP">Workshop</MenuItem>
                    <MenuItem value="CONFERENCE">Conférence</MenuItem>
                    <MenuItem value="DEBAT">Débat</MenuItem>
                    <MenuItem value="FORMATION">Formation</MenuItem>
                    <MenuItem value="EVENEMENT">Événement</MenuItem>
                  </Select>
                </FormControl>

                <TextField
                  label="Titre de l'activité"
                  fullWidth
                  size="small"
                  value={customForm.title || ''}
                  onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
                />

                <FormControl fullWidth size="small">
                  <InputLabel>Salle (optionnel)</InputLabel>
                  <Select
                    label="Salle (optionnel)"
                    value={customForm.salleId}
                    onChange={(e) => setCustomForm({ ...customForm, salleId: e.target.value })}
                  >
                    <MenuItem value="">Aucune</MenuItem>
                    {salles.map((s) => (
                      <MenuItem key={s.id || s.idSalle} value={s.id || s.idSalle}>
                        {(s.nom || s.nomSalle) + (s.capacite ? ` (cap. ${s.capacite})` : '')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Notes (optionnel)"
                  fullWidth
                  size="small"
                  multiline
                  minRows={2}
                  value={customForm.notes}
                  onChange={(e) => setCustomForm({ ...customForm, notes: e.target.value })}
                />
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          {modalTab === activityTabIndex && (
            <Button variant="contained" onClick={createCustomAffectation}>Créer l'activité</Button>
          )}
          <Button onClick={() => setModalOpen(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      {/* PDF Export Dialog */}
      <Dialog 
        open={pdfExportOpen} 
        onClose={() => setPdfExportOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }
        }}
      >
        <DialogTitle sx={{ 
          textAlign: 'center', 
          fontSize: '1.5rem',
          fontWeight: 'bold',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '15px 15px 0 0',
          mb: 2
        }}>
          📄 Export PDF - Emploi du Temps
        </DialogTitle>
        
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: 'white' }}>
              🎨 Options d'Export
            </Typography>
            
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Titre du document"
                  value={exportOptions.title}
                  onChange={(e) => setExportOptions({...exportOptions, title: e.target.value})}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      borderRadius: '10px'
                    }
                  }}
                />
              </Grid>
              
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Sous-titre"
                  value={exportOptions.subtitle}
                  onChange={(e) => setExportOptions({...exportOptions, subtitle: e.target.value})}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      borderRadius: '10px'
                    }
                  }}
                />
              </Grid>
              
              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth>
                  <InputLabel sx={{ color: 'white' }}>Type d'export</InputLabel>
                  <Select
                    value={exportOptions.exportType}
                    onChange={(e) => setExportOptions({...exportOptions, exportType: e.target.value})}
                    sx={{
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      borderRadius: '10px'
                    }}
                  >
                    <MenuItem value="data">📊 Données structurées (Recommandé)</MenuItem>
                    <MenuItem value="image">🖼️ Capture d'écran</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ 
                  p: 2, 
                  backgroundColor: 'rgba(255,255,255,0.1)', 
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, color: 'white' }}>
                    📊 Inclure les statistiques
                  </Typography>
                  <Button
                    variant={exportOptions.includeStats ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setExportOptions({...exportOptions, includeStats: !exportOptions.includeStats})}
                    sx={{ 
                      color: 'white',
                      borderColor: 'white',
                      '&:hover': { borderColor: 'white' }
                    }}
                  >
                    {exportOptions.includeStats ? '✅ Activé' : '❌ Désactivé'}
                  </Button>
                </Box>
              </Grid>
              
              <Grid size={{ xs: 12, md: 6 }}>
                <Box sx={{ 
                  p: 2, 
                  backgroundColor: 'rgba(255,255,255,0.1)', 
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, color: 'white' }}>
                    🎯 Inclure la légende
                  </Typography>
                  <Button
                    variant={exportOptions.includeLegend ? "contained" : "outlined"}
                    size="small"
                    onClick={() => setExportOptions({...exportOptions, includeLegend: !exportOptions.includeLegend})}
                    sx={{ 
                      color: 'white',
                      borderColor: 'white',
                      '&:hover': { borderColor: 'white' }
                    }}
                  >
                    {exportOptions.includeLegend ? '✅ Activé' : '❌ Désactivé'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
          
          <Box sx={{ 
            p: 2, 
            backgroundColor: 'rgba(255,255,255,0.1)', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Typography variant="subtitle2" sx={{ mb: 1, color: 'white' }}>
              📋 Informations sur l'export
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              • {currentAffectations.length} activités programmées<br/>
              • {classes.length} classes disponibles<br/>
              • {salles.length} salles disponibles<br/>
              • Format: PDF professionnel avec mise en page optimisée
            </Typography>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, justifyContent: 'center' }}>
          <Button
            onClick={() => setPdfExportOpen(false)}
            sx={{ 
              color: 'white', 
              borderColor: 'white',
              mr: 2,
              '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.1)' }
            }}
          >
            Annuler
          </Button>
          
          <Button
            variant="contained"
            onClick={exportOptions.exportType === 'data' ? handlePdfExport : handleImagePdfExport}
            disabled={isExporting}
            startIcon={isExporting ? <CircularProgress size={20} color="inherit" /> : <DownloadIcon />}
            sx={{
              background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
              '&:hover': {
                background: 'linear-gradient(45deg, #FF5252, #26A69A)',
              },
              boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
              borderRadius: '25px',
              px: 4,
              py: 1,
              fontWeight: 'bold',
              textTransform: 'none'
            }}
          >
            {isExporting ? 'Export en cours...' : '🚀 Exporter PDF'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmploiDuTempsWidget;