const BASE_URL = 'http://localhost:8085/api';

// Classes Service
export const classesService = {
  getAll: async () => {
    try {
      const response = await fetch(`${BASE_URL}/classes?t=${Date.now()}` , {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache'
        }
      });
      if (!response.ok) throw new Error('Erreur lors de la récupération des classes');
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.getAll:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/classes/${id}`);
      if (!response.ok) throw new Error('Classe non trouvée');
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.getById:', error);
      throw error;
    }
  },

  create: async (classe) => {
    try {
      // Only send allowed fields to backend
      const payload = {
        nom: classe?.nom,
        niveau: classe?.niveau,
        nombreEtudiants: classe?.nombreEtudiants != null ? Number(classe.nombreEtudiants) : undefined
      };

      const response = await fetch(`${BASE_URL}/classes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la création de la classe';
        
        // Try to get detailed error message from backend
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.create:', error);
      throw error;
    }
  },

  update: async (id, classe) => {
    try {
      // Only send allowed fields to backend
      const payload = {
        nom: classe?.nom,
        niveau: classe?.niveau,
        nombreEtudiants: classe?.nombreEtudiants != null ? Number(classe.nombreEtudiants) : undefined
      };

      const response = await fetch(`${BASE_URL}/classes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Erreur lors de la mise à jour de la classe');
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.update:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/classes/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur lors de la suppression de la classe');
      return true;
    } catch (error) {
      console.error('Erreur classesService.delete:', error);
      throw error;
    }
  },

  getByNiveau: async (niveau) => {
    try {
      const response = await fetch(`${BASE_URL}/classes/niveau/${niveau}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des classes par niveau');
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.getByNiveau:', error);
      throw error;
    }
  },

  search: async (nom) => {
    try {
      const response = await fetch(`${BASE_URL}/classes/search?nom=${encodeURIComponent(nom)}`);
      if (!response.ok) throw new Error('Erreur lors de la recherche des classes');
      return await response.json();
    } catch (error) {
      console.error('Erreur classesService.search:', error);
      throw error;
    }
  }
};

// Matières Service
export const matieresService = {
  getAll: async () => {
    try {
      const response = await fetch(`${BASE_URL}/matieres`);
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la récupération des matières';
        try {
          const errorData = await response.json();
          if (errorData.message) errorMessage = errorData.message;
          else if (errorData.error) errorMessage = errorData.error;
          else if (errorData.details) errorMessage = errorData.details;
        } catch (_) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getAll:', error);
      throw error;
    }
  },

  getByNiveau: async (niveau) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/niveau/${encodeURIComponent(niveau)}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des matières par niveau');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getByNiveau:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/${id}`);
      if (!response.ok) throw new Error('Matière non trouvée');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getById:', error);
      throw error;
    }
  },

  create: async (matiere) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(matiere),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la création de la matière';
        
        // Try to get detailed error message from backend
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.create:', error);
      throw error;
    }
  },

  update: async (id, matiere) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(matiere),
      });
      if (!response.ok) throw new Error('Erreur lors de la mise à jour de la matière');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.update:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur lors de la suppression de la matière');
      return true;
    } catch (error) {
      console.error('Erreur matieresService.delete:', error);
      throw error;
    }
  },

  getByType: async (type) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/type/${type}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des matières par type');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getByType:', error);
      throw error;
    }
  },

  getByProfesseur: async (professeur) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/professeur/${encodeURIComponent(professeur)}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des matières par professeur');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getByProfesseur:', error);
      throw error;
    }
  },

  getByClasse: async (classeId) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/classe/${classeId}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des matières par classe');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getByClasse:', error);
      throw error;
    }
  },

  getByNiveauAndClasse: async (niveau, classeId) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/niveau/${encodeURIComponent(niveau)}/classe/${classeId}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des matières par niveau et classe');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.getByNiveauAndClasse:', error);
      throw error;
    }
  },

  search: async (nom) => {
    try {
      const response = await fetch(`${BASE_URL}/matieres/search/nom?nom=${encodeURIComponent(nom)}`);
      if (!response.ok) throw new Error('Erreur lors de la recherche des matières');
      return await response.json();
    } catch (error) {
      console.error('Erreur matieresService.search:', error);
      throw error;
    }
  }
};

// Horaires Service
export const horairesService = {
  getAll: async () => {
    try {
      const response = await fetch(`${BASE_URL}/horaires`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des horaires');
      return await response.json();
    } catch (error) {
      console.error('Erreur horairesService.getAll:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/horaires/${id}`);
      if (!response.ok) throw new Error('Horaire non trouvé');
      return await response.json();
    } catch (error) {
      console.error('Erreur horairesService.getById:', error);
      throw error;
    }
  },

  create: async (horaire) => {
    try {
      const response = await fetch(`${BASE_URL}/horaires`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(horaire),
      });
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la création de l\'horaire';
        
        // Try to get detailed error message from backend
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      console.error('Erreur horairesService.create:', error);
      throw error;
    }
  },

  update: async (id, horaire) => {
    try {
      const response = await fetch(`${BASE_URL}/horaires/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(horaire),
      });
      if (!response.ok) throw new Error('Erreur lors de la mise à jour de l\'horaire');
      return await response.json();
    } catch (error) {
      console.error('Erreur horairesService.update:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/horaires/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur lors de la suppression de l\'horaire');
      return true;
    } catch (error) {
      console.error('Erreur horairesService.delete:', error);
      throw error;
    }
  }
};

// Affectations Service
export const affectationsService = {
  getAll: async () => {
    try {
      const response = await fetch(`${BASE_URL}/affectations`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des affectations');
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.getAll:', error);
      throw error;
    }
  },

  getByClasse: async (classeId) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/classe/${classeId}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des affectations de la classe');
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.getByClasse:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${id}`);
      if (!response.ok) throw new Error('Affectation non trouvée');
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.getById:', error);
      throw error;
    }
  },

  create: async (affectation) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(affectation),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la création de l\'affectation';
        try {
          const text = await response.text();
          try {
            const errorData = JSON.parse(text);
            errorMessage = errorData.message || errorData.error || errorData.details || text;
          } catch (_) {
            errorMessage = text || `Erreur ${response.status}: ${response.statusText}`;
          }
        } catch (_) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        console.error('📦 Payload envoyé affectations.create:', affectation);
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.create:', error);
      throw error;
    }
  },

  update: async (id, affectation) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(affectation),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la mise à jour de l\'affectation';
        
        // Try to get detailed error message from backend
        try {
          const errorData = await response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.error) {
            errorMessage = errorData.error;
          } else if (errorData.details) {
            errorMessage = errorData.details;
          }
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        
        throw new Error(errorMessage);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.update:', error);
      throw error;
    }
  },

  // Update salleId for a single affectation
  updateSalle: async (affectationId, salleId) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${affectationId}/salle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ salleId }),
      });
      if (!response.ok) {
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorData.details || errorMessage;
        } catch (_) {}
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.updateSalle:', error);
      throw error;
    }
  },

  // Bulk: update salleId for all affectations of a class
  updateSalleForClasse: async (classeId, salleId) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/classe/${classeId}/salle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ salleId }),
      });
      if (!response.ok) {
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorData.details || errorMessage;
        } catch (_) {}
        throw new Error(errorMessage);
      }
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.updateSalleForClasse:', error);
      throw error;
    }
  },

  // Intelligent salle assignment for a class (old method)
  assignSallesIntelligemment: async (classeId) => {
    try {
      console.log(`🧠 Appel de l'endpoint intelligent pour la classe ${classeId}`);
      const response = await fetch(`${BASE_URL}/affectations/${classeId}/assign-salles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorData.details || errorMessage;
        } catch (_) {}
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log(`✅ Affectations mises à jour:`, result);
      return result;
    } catch (error) {
      console.error('Erreur affectationsService.assignSallesIntelligemment:', error);
      throw error;
    }
  },

  // Smart room assignment with Gemini AI (new method)
  generateSmartRooms: async () => {
    try {
      console.log(`🤖 Appel de l'endpoint Gemini AI pour la génération intelligente des salles`);
      const response = await fetch(`${BASE_URL}/affectations/generate-smart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorData.details || errorMessage;
        } catch (_) {}
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log(`✅ Affectations optimisées par Gemini AI:`, result);
      return result;
    } catch (error) {
      console.error('Erreur affectationsService.generateSmartRooms:', error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Erreur lors de la suppression de l\'affectation');
      return true;
    } catch (error) {
      console.error('Erreur affectationsService.delete:', error);
      throw error;
    }
  },

  approve: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${id}/approve`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Erreur lors de l\'approbation de l\'affectation');
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.approve:', error);
      throw error;
    }
  },

  // Approve affectation (alias for approve with approverId support)
  approveAffectation: async (id, options = {}) => {
    try {
      console.log('🔄 Approbation de l\'affectation:', { id, options });
      
      const response = await fetch(`${BASE_URL}/affectations/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de l\'approbation de l\'affectation';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('✅ Approbation réussie:', result);
      return result;
    } catch (error) {
      console.error('❌ Erreur affectationsService.approveAffectation:', error);
      throw error;
    }
  },

  reject: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/affectations/${id}/reject`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Erreur lors du rejet de l\'affectation');
      return await response.json();
    } catch (error) {
      console.error('Erreur affectationsService.reject:', error);
      throw error;
    }
  },

  // Reject affectation with reason
  rejectAffectation: async (id, reason) => {
    try {
      console.log('🔄 Rejet de l\'affectation:', { id, reason });
      
      const response = await fetch(`${BASE_URL}/affectations/${id}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors du rejet de l\'affectation';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('✅ Rejet réussi:', result);
      return result;
    } catch (error) {
      console.error('❌ Erreur affectationsService.rejectAffectation:', error);
      throw error;
    }
  },

  // Approve affectation with additional details (salle assignment, notes)
  approveAffectationWithDetails: async (id, details) => {
    try {
      console.log('🔄 Approbation avec détails:', { id, details });
      
      const response = await fetch(`${BASE_URL}/affectations/${id}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(details),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de l\'approbation avec détails';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('✅ Approbation avec détails réussie:', result);
      return result;
    } catch (error) {
      console.error('❌ Erreur affectationsService.approveAffectationWithDetails:', error);
      throw error;
    }
  },

  // Submit affectation request (for users - creates PENDING affectation in DB)
  submitAffectationRequest: async (requestData) => {
    try {
      console.log('📝 AffectationService: Soumission d\'une demande d\'affectation (création PENDING en DB)...');
      
      // Ensure the request payload always contains a stable user identifier and a PENDING status
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const meId = currentUser.idUser != null ? currentUser.idUser : (currentUser.id != null ? currentUser.id : null);
      const meEmail = currentUser.email || currentUser.username || null;

      // Only include fields that backend DTO supports.
      // Known-safe additions: idUser and status only.
      const enriched = {
        ...requestData,
        idUser: requestData?.idUser != null ? requestData.idUser : meId,
        status: String(requestData?.status || 'PENDING').toUpperCase()
      };

      // Remove any accidental unsupported fields that may be present
      delete enriched.userId;
      delete enriched.requesterId;
      delete enriched.createdById;
      delete enriched.creatorId;
      delete enriched.ownerId;
      delete enriched.userEmail;
      delete enriched.requesterEmail;
      delete enriched.createdByEmail;

      // Use the standard affectations endpoint with PENDING status
      const response = await fetch(`${BASE_URL}/affectations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enriched),
      });
      
      if (!response.ok) {
        let errorMessage = 'Erreur lors de la soumission de la demande';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.message;
        } catch (e) {
          errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log('✅ AffectationService: Demande soumise (PENDING en DB):', result);
      return result;
    } catch (error) {
      console.error('❌ AffectationService: Erreur lors de la soumission de la demande:', error);
      throw error;
    }
  },

  // Get all pending affectation requests (for admin)
  getPendingAffectations: async () => {
    try {
      console.log('🔄 AffectationService: Récupération des affectations en attente (admin)...');
      
      // Since the backend endpoint /api/affectations/pending doesn't exist yet,
      // we'll use a fallback approach: get all affectations and filter for PENDING status
      try {
        const response = await fetch(`${BASE_URL}/affectations`);
        if (!response.ok) throw new Error('Erreur lors de la récupération des affectations');
        const allAffectations = await response.json();
        const arr = Array.isArray(allAffectations) ? allAffectations : [];
        
        // Filter for PENDING affectations
        const pendingAffectations = arr.filter(a => {
          const isPending = (a.status || '').toUpperCase() === 'PENDING';
          if (isPending) {
            console.log('✅ Found pending affectation for admin:', a);
          }
          return isPending;
        });
        
        console.log('✅ AffectationService: Affectations en attente récupérées (admin):', pendingAffectations);
        console.log('🔍 Debug - Total affectations:', arr.length);
        console.log('🔍 Debug - PENDING affectations:', pendingAffectations.length);
        
        return pendingAffectations;
        
      } catch (fetchError) {
        console.error('❌ Erreur lors de la récupération des affectations:', fetchError);
        return [];
      }
    } catch (error) {
      console.error('❌ AffectationService: Erreur lors de la récupération des affectations en attente:', error);
      return [];
    }
  },

  // Get user's all affectations (pending, approved, rejected)
  getMyAffectations: async () => {
    try {
      console.log('🔄 AffectationService: Récupération de toutes mes affectations...');
      
      // Get current user ID from localStorage
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = currentUser.idUser || currentUser.id;
      const currentUserEmail = currentUser.email || currentUser.username || '';
      const normalize = (v) => v == null ? null : String(v);
      const isMine = (aff) => {
        // Collect possible identifiers that backend may use
        const ids = [
          aff.idUser,
          aff.userId,
          aff.requesterId,
          aff.createdById,
          aff.creatorId,
          aff.ownerId,
          aff.demandeurId,
          aff.demandeur_id,
          aff.requester_id
        ].map(normalize).filter(Boolean);
        const emails = [aff.createdByEmail, aff.requesterEmail, aff.ownerEmail, aff.userEmail]
          .map(normalize).filter(Boolean);
        if (normalize(currentUserId) && ids.includes(normalize(currentUserId))) return true;
        if (normalize(currentUserEmail) && emails.includes(normalize(currentUserEmail))) return true;
        return false;
      };
      
      console.log('🔍 Current user object:', currentUser);
      console.log('🔍 Current user ID:', currentUserId);
      
      // Try to get all user affectations (all statuses)
      try {
        const possibleEndpoints = [
          `/api/affectations/user/${currentUserId}`,
          `/api/affectations/my-requests?requesterId=${currentUserId}`,
          `/api/affectations/requester/${currentUserId}`,
          `/api/affectations/requests?userId=${currentUserId}`
        ];
        
        for (const endpoint of possibleEndpoints) {
          try {
            console.log(`🔍 Trying endpoint: ${endpoint}`);
            const response = await fetch(`${BASE_URL}${endpoint}`);
            
            if (response.ok) {
              const data = await response.json();
              console.log(`✅ Success with endpoint ${endpoint}:`, data);
              
              // Filter by user (ID or email) and return all statuses
              const userAffectations = (Array.isArray(data) ? data : []).filter(isMine);
              
              console.log(`✅ Found ${userAffectations.length} affectations for user ${currentUserId}`);
              if (userAffectations.length > 0) return userAffectations;
              // If empty, try heuristic fallback on the same payload
              const heuristic = (Array.isArray(data) ? data : []).filter(a => {
                const status = (a.status || '').toUpperCase();
                const isRequestLike = !a.matiereId || a.matiereId === 0 || a.typeAffectation === 'REUNION' || a.typeAffectation === 'HACKATHON';
                const createdAt = new Date(a.createdAt || a.date || 0);
                const within30d = Date.now() - createdAt.getTime() < 30 * 24 * 60 * 60 * 1000;
                const emailMatch = currentUserEmail && [a.createdByEmail, a.requesterEmail, a.ownerEmail, a.userEmail].some(e => (e||'').toLowerCase() === currentUserEmail.toLowerCase());
                return within30d && (emailMatch || isRequestLike) && ['PENDING','APPROVED','REJECTED'].includes(status);
              });
              if (heuristic.length > 0) return heuristic;
              return [];
            }
          } catch (endpointError) {
            console.log(`❌ Endpoint ${endpoint} failed:`, endpointError);
            continue;
          }
        }
        
        // Fallback: get all affectations and filter by user
        console.log('🔄 Fallback: Getting all affectations and filtering by user...');
        const allAffectations = await affectationsService.getAll();
        const arrAll = Array.isArray(allAffectations) ? allAffectations : [];
        let userAffectations = arrAll.filter(isMine);
        if (userAffectations.length === 0) {
          // Heuristic fallback when backend doesn't stamp user id/email
          userAffectations = arrAll.filter(a => {
            const status = (a.status || '').toUpperCase();
            const isRequestLike = !a.matiereId || a.matiereId === 0 || a.typeAffectation === 'REUNION' || a.typeAffectation === 'HACKATHON';
            const createdAt = new Date(a.createdAt || a.date || 0);
            const within30d = Date.now() - createdAt.getTime() < 30 * 24 * 60 * 60 * 1000;
            const emailMatch = currentUserEmail && [a.createdByEmail, a.requesterEmail, a.ownerEmail, a.userEmail].some(e => (e||'').toLowerCase() === currentUserEmail.toLowerCase());
            return within30d && (emailMatch || isRequestLike) && ['PENDING','APPROVED','REJECTED'].includes(status);
          });
        }
        
        console.log(`✅ Fallback found ${userAffectations.length} affectations for user ${currentUserId}`);
        return userAffectations;
        
      } catch (error) {
        console.error('❌ Error fetching user affectations:', error);
        return [];
      }
      
    } catch (error) {
      console.error('❌ Error in getMyAffectations:', error);
      return [];
    }
  },

  // Get user's affectation requests (primarily PENDING, but endpoint differences tolerated)
  getMyPendingAffectations: async () => {
    try {
      console.log('🔄 AffectationService: Récupération de mes affectations...');
      
      // Get current user ID from localStorage
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = currentUser.idUser || currentUser.id;
      const currentUserEmail = currentUser.email || currentUser.username || '';
      const normalize = (v) => v == null ? null : String(v);
      const isMine = (a) => {
        const ids = [a.idUser, a.userId, a.requesterId, a.createdById, a.creatorId, a.ownerId, a.demandeurId, a.demandeur_id, a.requester_id]
          .map(normalize).filter(Boolean);
        const emails = [a.createdByEmail, a.requesterEmail, a.ownerEmail, a.userEmail]
          .map(normalize).filter(Boolean);
        if (normalize(currentUserId) && ids.includes(normalize(currentUserId))) return true;
        if (normalize(currentUserEmail) && emails.includes(normalize(currentUserEmail))) return true;
        return false;
      };
      
      console.log('🔍 Current user object:', currentUser);
      console.log('🔍 Current user ID:', currentUserId);
      
      // Try to get user-specific requests first
      try {
        // Try different possible endpoints for user requests
        const possibleEndpoints = [
          `/api/affectations/my-requests?requesterId=${currentUserId}`,
          `/api/affectations/requester/${currentUserId}`,
          `/api/affectations/user/${currentUserId}`,
          `/api/affectations/requests?userId=${currentUserId}`
        ];
        
        for (const endpoint of possibleEndpoints) {
          try {
            console.log(`🔍 Trying endpoint: ${endpoint}`);
            const response = await fetch(`${BASE_URL}${endpoint}`);
            if (response.ok) {
              const userRequests = await response.json();
              console.log(`✅ Found user requests via ${endpoint}:`, userRequests);
              console.log(`🔍 Response type:`, typeof userRequests);
              console.log(`🔍 Is array:`, Array.isArray(userRequests));
              console.log(`🔍 Length:`, userRequests?.length);
              const arr = Array.isArray(userRequests) ? userRequests : [];
              // If endpoint returns all statuses, keep only mine; if empty use heuristic
              let mine = arr.filter(isMine);
              if (mine.length === 0) {
                mine = arr.filter(a => {
                  const status = (a.status || '').toUpperCase();
                  const isRequestLike = !a.matiereId || a.matiereId === 0 || a.typeAffectation === 'REUNION' || a.typeAffectation === 'HACKATHON';
                  const createdAt = new Date(a.createdAt || a.date || 0);
                  const within30d = Date.now() - createdAt.getTime() < 30 * 24 * 60 * 60 * 1000;
                  const emailMatch = currentUserEmail && [a.createdByEmail, a.requesterEmail, a.ownerEmail, a.userEmail].some(e => (e||'').toLowerCase() === currentUserEmail.toLowerCase());
                  return within30d && (emailMatch || isRequestLike) && ['PENDING','APPROVED','REJECTED'].includes(status);
                });
              }
              return mine;
            } else {
              console.log(`❌ Endpoint ${endpoint} returned status:`, response.status);
            }
          } catch (e) {
            console.log(`❌ Endpoint ${endpoint} failed:`, e.message);
          }
        }
        
        console.log('⚠️ No specific user endpoint found, falling back to general filtering...');
        
      } catch (endpointError) {
        console.log('⚠️ Error trying user-specific endpoints:', endpointError);
      }
      
      // Fallback: get all affectations and filter by user activities
      try {
        const response = await fetch(`${BASE_URL}/affectations`);
        if (!response.ok) throw new Error('Erreur lors de la récupération des affectations');
        const allAffectations = await response.json();
        const arr = Array.isArray(allAffectations) ? allAffectations : [];
        
        // Keep only mine; by default show PENDING first but keep others for badges
        let mineAll = arr.filter(isMine);
        if (mineAll.length === 0) {
          mineAll = arr.filter(a => {
            const status = (a.status || '').toUpperCase();
            const isRequestLike = !a.matiereId || a.matiereId === 0 || a.typeAffectation === 'REUNION' || a.typeAffectation === 'HACKATHON';
            const createdAt = new Date(a.createdAt || a.date || 0);
            const within30d = Date.now() - createdAt.getTime() < 30 * 24 * 60 * 60 * 1000;
            const emailMatch = currentUserEmail && [a.createdByEmail, a.requesterEmail, a.ownerEmail, a.userEmail].some(e => (e||'').toLowerCase() === currentUserEmail.toLowerCase());
            return within30d && (emailMatch || isRequestLike) && ['PENDING','APPROVED','REJECTED'].includes(status);
          });
        }
        const pending = mineAll.filter(a => (a.status || '').toUpperCase() === 'PENDING');
        const result = pending.length ? pending : mineAll;
        
        console.log('✅ AffectationService: Mes affectations récupérées (mine):', result);
        console.log('🔍 Debug - Total affectations:', arr.length);
        console.log('🔍 Debug - Affectations avec idUser:', arr.filter(a => a.idUser).length);
        console.log('🔍 Debug - Mes affectations PENDING trouvées:', result.filter(a => (a.status||'').toUpperCase()==='PENDING').length);
        console.log('🔍 Debug - User ID recherché:', currentUserId);
        console.log('🔍 Debug - APPROVED:', result.filter(a => (a.status || '').toUpperCase() === 'APPROVED').length);
        console.log('🔍 Debug - REJECTED:', result.filter(a => (a.status || '').toUpperCase() === 'REJECTED').length);
        
        return result;
        
      } catch (fetchError) {
        console.error('❌ Erreur lors de la récupération des affectations:', fetchError);
        return [];
      }
    } catch (error) {
      console.error('❌ AffectationService: Erreur lors de la récupération des affectations:', error);
      return [];
    }
  }
};

// Salles Service
export const sallesService = {
  getAll: async () => {
    try {
      const response = await fetch(`${BASE_URL}/salles`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des salles');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.getAll:', error);
      throw error;
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${BASE_URL}/salles/${id}`);
      if (!response.ok) throw new Error('Salle non trouvée');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.getById:', error);
      throw error;
    }
  },

  getByType: async (type) => {
    try {
      const response = await fetch(`${BASE_URL}/salles/type/${type}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des salles par type');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.getByType:', error);
      throw error;
    }
  },

  getByCapacite: async (capaciteMinimale) => {
    try {
      const response = await fetch(`${BASE_URL}/salles/capacite/${capaciteMinimale}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des salles par capacité');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.getByCapacite:', error);
      throw error;
    }
  },

  getDisponibles: async (capaciteRequise) => {
    try {
      const response = await fetch(`${BASE_URL}/salles/disponibles?capaciteRequise=${capaciteRequise}`);
      if (!response.ok) throw new Error('Erreur lors de la récupération des salles disponibles');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.getDisponibles:', error);
      throw error;
    }
  },

  search: async (nom) => {
    try {
      const response = await fetch(`${BASE_URL}/salles/search?nom=${encodeURIComponent(nom)}`);
      if (!response.ok) throw new Error('Erreur lors de la recherche des salles');
      return await response.json();
    } catch (error) {
      console.error('Erreur sallesService.search:', error);
      throw error;
    }
  }
};

// Optimisation Service
export const optimisationService = {
  optimize: async (constraints) => {
    try {
      const response = await fetch(`${BASE_URL}/optimisation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(constraints),
      });
      if (!response.ok) throw new Error('Erreur lors de l\'optimisation');
      return await response.json();
    } catch (error) {
      console.error('Erreur optimisationService.optimize:', error);
      throw error;
    }
  },

  getOptimizationHistory: async () => {
    try {
      const response = await fetch(`${BASE_URL}/optimisation/history`);
      if (!response.ok) throw new Error('Erreur lors de la récupération de l\'historique d\'optimisation');
      return await response.json();
    } catch (error) {
      console.error('Erreur optimisationService.getOptimizationHistory:', error);
      throw error;
    }
  }
};

// Service principal pour l'export
export const sallesAffectationService = {
  classes: classesService,
  matieres: matieresService,
  horaires: horairesService,
  affectations: affectationsService,
  optimisation: optimisationService
};
