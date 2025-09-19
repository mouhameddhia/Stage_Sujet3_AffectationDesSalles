import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Tooltip,
  LinearProgress,
  Fade,
  Zoom,
  Slide
} from '@mui/material';
import {
  Schedule as ScheduleIcon,
  Group as GroupIcon,
  Book as BookIcon,
  Room as RoomIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';

const EmploiDuTempsVisualizer = ({ emploiDuTemps, selectedNiveau, onSlotClick, onClearSlot }) => {
  const timeSlots = [
    { id: '8h-10h', start: '08:00', end: '10:00', label: '8h-10h', color: '#e3f2fd' },
    { id: '10h-12h', start: '10:00', end: '12:00', label: '10h-12h', color: '#f3e5f5' },
    { id: '14h-16h', start: '14:00', end: '16:00', label: '14h-16h', color: '#e8f5e8' },
    { id: '16h-18h', start: '16:00', end: '18:00', label: '16h-18h', color: '#fff3e0' }
  ];

  const weekDays = [
    { id: 'monday', label: 'Lundi', short: 'Lun', color: '#1976d2' },
    { id: 'tuesday', label: 'Mardi', short: 'Mar', color: '#388e3c' },
    { id: 'wednesday', label: 'Mercredi', short: 'Mer', color: '#f57c00' },
    { id: 'thursday', label: 'Jeudi', short: 'Jeu', color: '#7b1fa2' },
    { id: 'friday', label: 'Vendredi', short: 'Ven', color: '#d32f2f' }
  ];

  // Calculate statistics
  const getStatistics = () => {
    let totalSlots = 0;
    let filledSlots = 0;
    let totalHours = 0;

    weekDays.forEach(day => {
      timeSlots.forEach(slot => {
        totalSlots++;
        if (emploiDuTemps[day.id]?.[slot.id]) {
          filledSlots++;
          totalHours += 2; // 2 hours per slot
        }
      });
    });

    return {
      totalSlots,
      filledSlots,
      totalHours,
      fillRate: Math.round((filledSlots / totalSlots) * 100)
    };
  };

  const stats = getStatistics();

  // Get slot status
  const getSlotStatus = (dayId, slotId) => {
    const matiere = emploiDuTemps[dayId]?.[slotId];
    if (!matiere) return 'empty';
    
    // Check for potential conflicts (same professor at same time)
    let hasConflict = false;
    weekDays.forEach(otherDay => {
      if (otherDay.id !== dayId) {
        if (emploiDuTemps[otherDay.id]?.[slotId]?.professeur === matiere.professeur) {
          hasConflict = true;
        }
      }
    });
    
    return hasConflict ? 'conflict' : 'filled';
  };

  return (
    <Box>
      {/* Statistics Header */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight="bold">
                {stats.fillRate}%
              </Typography>
              <Typography variant="body2">
                Taux de remplissage
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight="bold">
                {stats.filledSlots}/{stats.totalSlots}
              </Typography>
              <Typography variant="body2">
                Créneaux remplis
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h4" fontWeight="bold">
                {stats.totalHours}h
              </Typography>
              <Typography variant="body2">
                Total d'heures
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={3}>
            <Box sx={{ textAlign: 'center' }}>
              <LinearProgress 
                variant="determinate" 
                value={stats.fillRate} 
                sx={{ 
                  height: 8, 
                  borderRadius: 4,
                  bgcolor: 'rgba(255,255,255,0.3)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: 'white'
                  }
                }} 
              />
              <Typography variant="body2" sx={{ mt: 1 }}>
                Progression
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Emploi du Temps Grid */}
      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
        <Grid container spacing={2}>
          {/* Header row with time slots */}
          <Grid item xs={2}>
            <Box sx={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h6" fontWeight="bold" color="primary">
                Horaire
              </Typography>
            </Box>
          </Grid>
          {weekDays.map((day, index) => (
            <Grid item xs={2} key={day.id}>
              <Slide direction="down" in={true} timeout={300 + index * 100}>
                <Box sx={{ 
                  height: 60, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  bgcolor: day.color,
                  color: 'white',
                  borderRadius: 2,
                  fontWeight: 'bold',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
                }}>
                  {day.short}
                </Box>
              </Slide>
            </Grid>
          ))}
          
          {/* Time slots rows */}
          {timeSlots.map((slot, slotIndex) => (
            <React.Fragment key={slot.id}>
              <Grid item xs={2}>
                <Fade in={true} timeout={500 + slotIndex * 200}>
                  <Box sx={{ 
                    height: 120, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    bgcolor: slot.color,
                    borderRadius: 2,
                    fontWeight: 'bold',
                    border: '2px solid',
                    borderColor: 'primary.main'
                  }}>
                    {slot.label}
                  </Box>
                </Fade>
              </Grid>
              
              {weekDays.map((day, dayIndex) => (
                <Grid item xs={2} key={`${day.id}-${slot.id}`}>
                  <Zoom in={true} timeout={600 + slotIndex * 200 + dayIndex * 100}>
                    <Box
                      sx={{
                        height: 120,
                        p: 1,
                        cursor: 'pointer',
                        border: '2px dashed',
                        borderColor: 'grey.300',
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          borderColor: 'primary.main',
                          bgcolor: 'primary.50',
                          transform: 'scale(1.02)',
                          boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                        }
                      }}
                      onClick={() => onSlotClick(day.id, slot.id)}
                    >
                      {emploiDuTemps[day.id]?.[slot.id] ? (
                        <Card sx={{ 
                          width: '100%', 
                          height: '100%',
                          bgcolor: getSlotStatus(day.id, slot.id) === 'conflict' ? '#ffebee' : 'white',
                          border: getSlotStatus(day.id, slot.id) === 'conflict' ? '2px solid #f44336' : 'none'
                        }}>
                          <CardContent sx={{ p: 1, textAlign: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 0.5 }}>
                              {getSlotStatus(day.id, slot.id) === 'conflict' ? (
                                <WarningIcon color="error" sx={{ fontSize: 16, mr: 0.5 }} />
                              ) : (
                                <CheckIcon color="success" sx={{ fontSize: 16, mr: 0.5 }} />
                              )}
                              <Typography variant="body2" fontWeight="bold" noWrap>
                                {emploiDuTemps[day.id][slot.id].nom}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {emploiDuTemps[day.id][slot.id].professeur}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              <Chip 
                                label={`${emploiDuTemps[day.id][slot.id].dureeMinutes || 120} min`}
                                size="small"
                                color={getSlotStatus(day.id, slot.id) === 'conflict' ? 'error' : 'primary'}
                                variant="outlined"
                              />
                            </Box>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                onClearSlot(day.id, slot.id);
                              }}
                              sx={{ mt: 0.5 }}
                            >
                              <DeleteIcon fontSize="small" color="error" />
                            </IconButton>
                          </CardContent>
                        </Card>
                      ) : (
                        <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
                          <AddIcon sx={{ fontSize: 40, mb: 1, opacity: 0.6 }} />
                          <Typography variant="caption" display="block">
                            Cliquer pour ajouter
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Zoom>
                </Grid>
              ))}
            </React.Fragment>
          ))}
        </Grid>
      </Paper>

      {/* Legend */}
      <Paper sx={{ p: 2, mt: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckIcon color="success" />
              <Typography variant="body2">Créneau valide</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <WarningIcon color="error" />
              <Typography variant="body2">Conflit détecté</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 16, height: 16, bgcolor: 'grey.300', borderRadius: 1 }} />
              <Typography variant="body2">Créneau vide</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default EmploiDuTempsVisualizer;
