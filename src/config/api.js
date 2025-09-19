// Configuration de l'API Backend
export const API_CONFIG = {
  // URL de base du backend Spring Boot
  BASE_URL: 'http://localhost:8084/api',
  
  // Timeout pour les requêtes (en millisecondes)
  TIMEOUT: 10000,
  
  // Headers par défaut
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  
  // Configuration CORS
  CORS_CONFIG: {
    credentials: 'include',
    mode: 'cors'
  }
};

// Endpoints de l'API
export const API_ENDPOINTS = {
  // Classes
  CLASSES: {
    ALL: '/classes',
    BY_ID: (id) => `/classes/${id}`,
    BY_NIVEAU: (niveau) => `/classes/niveau/${niveau}`,
    SEARCH: (nom) => `/classes/search?nom=${encodeURIComponent(nom)}`
  },
  
  // Matières
  MATIERES: {
    ALL: '/matieres',
    BY_ID: (id) => `/matieres/${id}`,
    BY_NIVEAU: (niveau) => `/matieres/niveau/${encodeURIComponent(niveau)}`,
    BY_CLASSE: (classeId) => `/matieres/classe/${classeId}`,
    BY_NIVEAU_AND_CLASSE: (niveau, classeId) => `/matieres/niveau/${encodeURIComponent(niveau)}/classe/${classeId}`,
    BY_TYPE: (type) => `/matieres/type/${type}`,
    BY_PROFESSEUR: (professeur) => `/matieres/professeur/${encodeURIComponent(professeur)}`,
    SEARCH: (nom) => `/matieres/search/nom?nom=${encodeURIComponent(nom)}`
  },
  
  // Horaires
  HORAIRES: {
    ALL: '/horaires',
    BY_ID: (id) => `/horaires/${id}`
  },
  
  // Salles
  SALLES: {
    ALL: '/salles',
    BY_ID: (id) => `/salles/${id}`,
    BY_ETAGE: (etageId) => `/salles/etage/${etageId}`,
    BY_TYPE: (type) => `/salles/type/${type}`,
    AVAILABLE: '/salles/available'
  },
  
  // Affectations
  AFFECTATIONS: {
    ALL: '/affectations',
    BY_ID: (id) => `/affectations/${id}`,
    BY_CLASSE: (classeId) => `/affectations/classe/${classeId}`,
    BY_SALLE: (salleId) => `/affectations/salle/${salleId}`,
    BY_DATE: (date) => `/affectations/date/${date}`,
    CREATE: '/affectations',
    UPDATE: (id) => `/affectations/${id}`,
    DELETE: (id) => `/affectations/${id}`
  }
};

// Fonction utilitaire pour construire les URLs complètes
export const buildApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Fonction utilitaire pour les requêtes HTTP
export const apiRequest = async (url, options = {}) => {
  const config = {
    ...API_CONFIG.CORS_CONFIG,
    headers: {
      ...API_CONFIG.DEFAULT_HEADERS,
      ...options.headers
    },
    ...options
  };

  // Ajouter un timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);
  config.signal = controller.signal;

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      throw new Error('Timeout: La requête a pris trop de temps');
    }
    
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Erreur de connexion: Impossible de joindre le serveur');
    }
    
    throw error;
  }
};

// Fonction pour tester la connexion au backend
export const testBackendConnection = async () => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/classes`, {
      method: 'GET',
      headers: API_CONFIG.DEFAULT_HEADERS,
      ...API_CONFIG.CORS_CONFIG
    });
    
    return {
      success: response.ok,
      status: response.status,
      statusText: response.statusText
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

export default {
  API_CONFIG,
  API_ENDPOINTS,
  buildApiUrl,
  apiRequest,
  testBackendConnection
};
