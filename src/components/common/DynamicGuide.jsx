import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Fade,
  Zoom,
  Popper,
  ClickAwayListener,
  Card,
  CardContent,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  ArrowForward as ArrowIcon,
  Close as CloseIcon,
  CheckCircle as CheckIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  SkipNext as SkipIcon,
  AutoAwesome as AutoAwesomeIcon,
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  Room as RoomIcon,
  PictureAsPdf as PdfIcon,
  Assignment as AssignmentIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';

const DynamicGuide = ({ 
  isActive, 
  onClose, 
  currentPage = 'home',
  targetElements = [],
  onStepComplete 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [highlightedElement, setHighlightedElement] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [overlayStyle, setOverlayStyle] = useState({});
  const overlayRef = useRef(null);

  // Guide steps configuration for each page
  const guideSteps = {
    home: [
      {
        id: 'welcome',
        title: '🎉 Bienvenue !',
        description: 'Découvrez votre tableau de bord principal',
        target: '.dashboard-header',
        position: 'bottom',
        content: 'Voici votre tableau de bord principal où vous pouvez accéder à toutes les fonctionnalités du système.',
        action: 'Commencer la visite',
        icon: <SchoolIcon />,
        nextPage: 'calendar'
      },
      {
        id: 'features',
        title: '✨ Fonctionnalités Principales',
        description: 'Explorez les fonctionnalités disponibles',
        target: '.features-grid',
        position: 'top',
        content: 'Ces cartes vous donnent accès aux principales fonctionnalités : emploi du temps, gestion des salles, et plus encore.',
        action: 'Voir les détails',
        icon: <AutoAwesomeIcon />
      },
      {
        id: 'navigation',
        title: '🧭 Navigation',
        description: 'Utilisez le menu de navigation',
        target: '.main-navigation',
        position: 'right',
        content: 'Le menu de navigation vous permet de naviguer facilement entre les différentes sections.',
        action: 'Explorer le menu',
        icon: <SettingsIcon />
      }
    ],
    affectations: [
      {
        id: 'view-selector',
        title: 'Sélection de Vue',
        description: 'Basculez entre Calendrier et Emploi du Temps (tableau).',
        target: '[data-testid="view-selector"]',
        position: 'bottom',
        content: 'Utilisez ce sélecteur pour afficher les affectations en calendrier ou en tableau structuré.',
        action: 'Changer la vue',
        icon: <CalendarIcon />
      },
      {
        id: 'timetable-table',
        title: 'Emploi du Temps (Tableau)',
        description: 'Visualisez les affectations en grille par salle et créneau horaire.',
        target: '.emploi-du-temps-table-container',
        position: 'top',
        content: 'Le tableau est mis en lumière comme les cartes de classe. Chaque cellule correspond à une salle et un créneau, avec matière et salle affichées.',
        action: 'Parcourir le tableau',
        icon: <AssignmentIcon />
      }
    ],
    calendar: [
      {
        id: 'class-selector',
        title: '🏫 Sélection de Classe',
        description: 'Choisissez une classe pour commencer',
        target: '.class-selector',
        position: 'bottom',
        content: 'Sélectionnez d\'abord une classe pour voir et gérer son emploi du temps.',
        action: 'Sélectionner une classe',
        icon: <SchoolIcon />
      },
      {
        id: 'calendar-grid',
        title: '📅 Grille du Calendrier',
        description: 'Voici votre emploi du temps',
        target: null, // Pas de cible - pas de surbrillance
        position: 'top',
        content: 'Cette grille représente votre emploi du temps. Cliquez sur un créneau pour ajouter une activité.',
        action: 'Cliquer sur un créneau',
        icon: <CalendarIcon />
      },
      {
        id: 'add-activity',
        title: '➕ Ajouter une Activité',
        description: 'Cliquez sur un créneau vide',
        target: null, // Pas de cible - pas de surbrillance
        position: 'center',
        content: 'Cliquez sur n\'importe quel créneau vide pour ajouter une nouvelle activité.',
        action: 'Ajouter une activité',
        icon: <AssignmentIcon />
      },
      {
        id: 'pdf-export',
        title: '📄 Export PDF',
        description: 'Exportez votre emploi du temps',
        target: '[data-pdf-export]',
        position: 'left',
        content: 'Utilisez ce bouton pour exporter votre emploi du temps en PDF avec un design professionnel.',
        action: 'Exporter en PDF',
        icon: <PdfIcon />,
        nextPage: 'rooms'
      }
    ],
    rooms: [
      {
        id: 'room-list',
        title: '🏫 Liste des Salles',
        description: 'Consultez toutes les salles disponibles',
        target: '.room-list',
        position: 'top',
        content: 'Voici la liste de toutes les salles avec leurs capacités et équipements.',
        action: 'Voir les détails',
        icon: <RoomIcon />
      },
      {
        id: 'add-room',
        title: '➕ Ajouter une Salle',
        description: 'Créez une nouvelle salle',
        target: '.add-room-button',
        position: 'bottom',
        content: 'Cliquez ici pour ajouter une nouvelle salle au système.',
        action: 'Créer une salle',
        icon: <AssignmentIcon />,
        nextPage: 'home'
      }
    ]
  };

  // Get current guide steps
  const steps = guideSteps[currentPage] || guideSteps.home;
  const currentStepData = steps[currentStep];

  // Highlight target element
  useEffect(() => {
    if (isActive && currentStepData) {
      if (currentStepData.target) {
        const element = document.querySelector(currentStepData.target);
        if (element) {
          highlightElement(element);
        }
      } else {
        // Pas de cible - pas de surbrillance, juste afficher le tooltip
        // Nettoyer d'abord les éléments précédemment mis en surbrillance
        if (highlightedElement) {
          highlightedElement.classList.remove('guide-highlighted');
        }
        setHighlightedElement(null);
        setShowTooltip(true);
        // Positionner le tooltip au centre de l'écran
        setTooltipPosition({
          top: window.innerHeight / 2 - 100,
          left: window.innerWidth / 2 - 175
        });
      }
    }
  }, [isActive, currentStep, currentStepData]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (!isActive) return;

      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          nextStep();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          prevStep();
          break;
        case 'Escape':
          event.preventDefault();
          handleClose();
          break;
        case ' ':
          event.preventDefault();
          togglePause();
          break;
      }
    };

    if (isActive) {
      document.addEventListener('keydown', handleKeyPress);
      return () => {
        document.removeEventListener('keydown', handleKeyPress);
      };
    }
  }, [isActive, currentStep, currentStepData]);

  // Highlight element with overlay
  const highlightElement = (element) => {
    const rect = element.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    setHighlightedElement(element);
    setOverlayStyle({
      position: 'absolute',
      top: rect.top + scrollTop,
      left: rect.left + scrollLeft,
      width: rect.width,
      height: rect.height,
      zIndex: 99999,
      pointerEvents: 'none'
    });

    // Add highlight class to element
    element.classList.add('guide-highlighted');
    
    // Position tooltip
    positionTooltip(rect, currentStepData.position);
    setShowTooltip(true);
  };

  // Position tooltip based on position preference
  const positionTooltip = (rect, position) => {
    const tooltipWidth = 350;
    const tooltipHeight = 200;
    const margin = 20;

    let top, left;

    switch (position) {
      case 'top':
        top = rect.top - tooltipHeight - margin;
        left = rect.left + (rect.width - tooltipWidth) / 2;
        break;
      case 'bottom':
        top = rect.bottom + margin;
        left = rect.left + (rect.width - tooltipWidth) / 2;
        break;
      case 'left':
        top = rect.top + (rect.height - tooltipHeight) / 2;
        left = rect.left - tooltipWidth - margin;
        break;
      case 'right':
        top = rect.top + (rect.height - tooltipHeight) / 2;
        left = rect.right + margin;
        break;
      case 'center':
        top = rect.top + (rect.height - tooltipHeight) / 2;
        left = rect.left + (rect.width - tooltipWidth) / 2;
        break;
      default:
        top = rect.bottom + margin;
        left = rect.left + (rect.width - tooltipWidth) / 2;
    }

    // Ensure tooltip stays within viewport
    if (left < 0) left = margin;
    if (left + tooltipWidth > window.innerWidth) left = window.innerWidth - tooltipWidth - margin;
    if (top < 0) top = margin;
    if (top + tooltipHeight > window.innerHeight) top = window.innerHeight - tooltipHeight - margin;

    setTooltipPosition({ top, left });
  };

  // Next step
  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Check if current step has nextPage
      if (currentStepData && currentStepData.nextPage) {
        navigateToPage(currentStepData.nextPage);
      } else {
        completeGuide();
      }
    }
  };

  // Navigate to different page
  const navigateToPage = (pageName) => {
    // Close current guide
    cleanup();
    
    // Navigate to the page (this would be handled by the parent component)
    if (onStepComplete) {
      onStepComplete({ action: 'navigate', page: pageName });
    }
    
    // Reset step for new page
    setCurrentStep(0);
  };

  // Previous step
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  // Complete guide
  const completeGuide = () => {
    cleanup();
    onStepComplete && onStepComplete();
    onClose();
  };

  // Pause/Resume guide
  const togglePause = () => {
    setIsPaused(!isPaused);
    if (!isPaused) {
      setShowTooltip(false);
    } else {
      setShowTooltip(true);
    }
  };

  // Cleanup
  const cleanup = () => {
    if (highlightedElement) {
      highlightedElement.classList.remove('guide-highlighted');
    }
    setHighlightedElement(null);
    setShowTooltip(false);
  };

  // Close guide
  const handleClose = () => {
    cleanup();
    onClose();
  };

  if (!isActive || !currentStepData) return null;

  return (
    <>
      {/* Overlay */}
      <Box
        ref={overlayRef}
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 99999,
          pointerEvents: 'none'
        }}
      />

      {/* Highlighted Element Overlay */}
      {overlayStyle && (
        <Box
          sx={{
            ...overlayStyle,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            border: '3px solid #4CAF50',
            borderRadius: '8px',
            boxShadow: '0 0 0 4px rgba(76, 175, 80, 0.3)',
            animation: 'pulse 2s infinite',
            zIndex: 100000
          }}
        />
      )}

      {/* Tooltip */}
      <Fade in={showTooltip && !isPaused}>
        <Paper
          sx={{
            position: 'fixed',
            top: tooltipPosition.top,
            left: tooltipPosition.left,
            width: 350,
            maxWidth: '90vw',
            zIndex: 100001,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            overflow: 'hidden'
          }}
        >
          <CardContent sx={{ p: 3 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              {currentStepData.icon}
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {currentStepData.title}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  {currentStepData.description}
                </Typography>
              </Box>
              <IconButton
                onClick={handleClose}
                sx={{ color: 'white', opacity: 0.7 }}
                size="small"
              >
                <CloseIcon />
              </IconButton>
            </Box>

            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.2)', mb: 2 }} />

            {/* Content */}
            <Typography variant="body2" sx={{ mb: 3, lineHeight: 1.6 }}>
              {currentStepData.content}
            </Typography>

            {/* Progress */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  {currentPage === 'home' && '🏠 Page d\'accueil'}
                  {currentPage === 'calendar' && '📅 Emploi du temps'}
                  {currentPage === 'rooms' && '🏫 Gestion des salles'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  Étape {currentStep + 1}/{steps.length}
                </Typography>
              </Box>
              <Box
                sx={{
                  height: 4,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  borderRadius: 2,
                  overflow: 'hidden'
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: `${((currentStep + 1) / steps.length) * 100}%`,
                    backgroundColor: '#4CAF50',
                    transition: 'width 0.3s ease'
                  }}
                />
              </Box>
            </Box>

            {/* Keyboard Shortcuts */}
            <Box sx={{ mb: 2, p: 1, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }}>
              <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
                ⌨️ Raccourcis clavier :
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  ← → Navigation
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  ⏸️ Espace Pause
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  ❌ Échap Fermer
                </Typography>
              </Box>
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  onClick={prevStep}
                  disabled={currentStep === 0}
                  sx={{
                    color: 'white',
                    opacity: currentStep === 0 ? 0.3 : 0.7,
                    '&:hover': { opacity: 1 }
                  }}
                >
                  <ArrowIcon sx={{ transform: 'rotate(180deg)' }} />
                </IconButton>
                <IconButton
                  onClick={togglePause}
                  sx={{ color: 'white', opacity: 0.7, '&:hover': { opacity: 1 } }}
                >
                  {isPaused ? <PlayIcon /> : <PauseIcon />}
                </IconButton>
              </Box>

              <Box sx={{ display: 'flex', gap: 1 }}>
                {currentStep < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={nextStep}
                    endIcon={<ArrowIcon />}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                      borderRadius: '25px',
                      textTransform: 'none'
                    }}
                  >
                    Suivant
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={completeGuide}
                    endIcon={<CheckIcon />}
                    sx={{
                      bgcolor: '#4CAF50',
                      '&:hover': { bgcolor: '#45a049' },
                      borderRadius: '25px',
                      textTransform: 'none'
                    }}
                  >
                    Terminer
                  </Button>
                )}
              </Box>
            </Box>
          </CardContent>
        </Paper>
      </Fade>

      {/* CSS for highlighted elements */}
      <style>{`
        .guide-highlighted {
          position: relative !important;
          z-index: 100002 !important;
          animation: guide-pulse 2s infinite !important;
        }
        
        @keyframes guide-pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(76, 175, 80, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(76, 175, 80, 0);
          }
        }
        
        @keyframes pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.02);
          }
          100% {
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
};

export default DynamicGuide;
