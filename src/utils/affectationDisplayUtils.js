/**
 * Utilitaires pour l'affichage des affectations
 */

/**
 * Convertit le code technique en nom d'affichage convivial
 * @param {string} typeCode - Le code technique (REUNION, EXAMEN, etc.)
 * @returns {string} - Le nom d'affichage convivial
 */
export const getActivityDisplayName = (typeCode) => {
  const displayNames = {
    'REUNION': 'Réunion',
    'HACKATHON': 'Hackathon',
    'SOUTENANCE': 'Soutenance',
    'PROJET': 'Projet',
    'PRESENTATION': 'Présentation',
    'WORKSHOP': 'Workshop',
    'CONFERENCE': 'Conférence',
    'DEBAT': 'Débat',
    'FORMATION': 'Formation',
    'EVENEMENT': 'Événement'
  };
  
  return displayNames[typeCode] || typeCode || 'Activité';
};

/**
 * Obtient le nom d'affichage approprié pour une affectation
 * @param {Object} affectation - L'objet affectation
 * @returns {string} - Le nom d'affichage
 */
export const getAffectationDisplayName = (affectation) => {
  if (!affectation) return 'Activité';
  
  // Pour les activités utilisateur (matiereId = 0), utiliser typeAffectation avec nom convivial
  if (affectation.matiereId === 0) {
    const typeCode = affectation.typeAffectation || affectation.typeactivite;
    return getActivityDisplayName(typeCode);
  }
  
  // Pour les cours normaux, utiliser le nom de la matière
  if (affectation.matiere?.nom) {
    return affectation.matiere.nom;
  }
  
  // Fallback: utiliser typeAffectation avec nom convivial si disponible
  const typeCode = affectation.typeAffectation || affectation.typeactivite;
  return getActivityDisplayName(typeCode);
};

/**
 * Obtient le type d'activité pour l'affichage
 * @param {Object} affectation - L'objet affectation
 * @returns {string} - Le type d'activité avec nom convivial
 */
export const getAffectationType = (affectation) => {
  if (!affectation) return 'Activité';
  
  const typeCode = affectation.typeAffectation || affectation.typeactivite;
  return getActivityDisplayName(typeCode);
};

/**
 * Vérifie si une affectation est une activité utilisateur
 * @param {Object} affectation - L'objet affectation
 * @returns {boolean} - True si c'est une activité utilisateur
 */
export const isUserActivity = (affectation) => {
  return affectation && affectation.matiereId === 0;
};

/**
 * Obtient la couleur appropriée pour un type d'activité
 * @param {string} type - Le type d'activité
 * @returns {string} - La couleur hex
 */
export const getActivityColor = (type) => {
  const colors = {
    'REUNION': '#4CAF50',
    'HACKATHON': '#E91E63',
    'SOUTENANCE': '#FF5722',
    'PROJET': '#9C27B0',
    'PRESENTATION': '#2196F3',
    'WORKSHOP': '#FF9800',
    'CONFERENCE': '#795548',
    'DEBAT': '#607D8B',
    'FORMATION': '#00BCD4',
    'EVENEMENT': '#FFC107'
  };
  
  return colors[type] || '#607D8B';
};
