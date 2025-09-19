package com.aiservice.service;

import com.aiservice.model.Affectation;
import com.aiservice.model.Salle;
import com.aiservice.repository.AffectationRepository;
import com.aiservice.repository.SalleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;

@Service
public class AffectationServiceImpl implements AffectationService {

    @Autowired
    private AffectationRepository affectationRepository;

    @Autowired
    private SalleRepository salleRepository;

    @Override
    public List<Affectation> getAllAffectations() {
        return affectationRepository.findAll();
    }

    @Override
    public Optional<Affectation> getAffectationById(Long id) {
        return affectationRepository.findById(id);
    }

    @Override
    public List<Affectation> getAffectationsByClasse(Long classeId) {
        // Prefer fetch-join to ensure a.getMatiere().getNom() is available without extra queries
        return affectationRepository.findByClasseIdFetchMatiere(classeId);
    }

    @Override
    public List<Affectation> getAffectationsByMatiere(Long matiereId) {
        return affectationRepository.findByMatiereId(matiereId);
    }

    @Override
    public List<Affectation> getAffectationsByHoraire(Long horaireId) {
        return affectationRepository.findByHoraireId(horaireId);
    }

    @Override
    public List<Affectation> getAffectationsBySalle(Long salleId) {
        return affectationRepository.findBySalleId(salleId);
    }

    @Override
    public List<Affectation> getAffectationsByStatus(String status) {
        return affectationRepository.findByStatus(status);
    }

    @Override
    public List<Affectation> getAffectationsByDate(LocalDate date) {
        // Filter in memory since repository doesn't have this method
        return affectationRepository.findAll().stream()
                .filter(affectation -> date.equals(affectation.getDate()))
                .toList();
    }

    @Override
    public List<Affectation> getAffectationsByType(String typeAffectation) {
        // Filter in memory since repository doesn't have this method
        return affectationRepository.findAll().stream()
                .filter(affectation -> typeAffectation.equals(affectation.getTypeAffectation()))
                .toList();
    }

    @Override
    public List<Affectation> getReunionAffectations() {
        // Filter in memory since repository doesn't have this method
        return affectationRepository.findAll().stream()
                .filter(affectation -> Boolean.TRUE.equals(affectation.getEstReunion()))
                .toList();
    }

    @Override
    public List<Affectation> getCoursAffectations() {
        return getAffectationsByType("COURS");
    }

    @Override
    public List<Affectation> getExamenAffectations() {
        return getAffectationsByType("EXAMEN");
    }

    @Override
    public Affectation createAffectation(Affectation affectation) {
        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation updateAffectation(Long id, Affectation affectation) {
        if (affectationRepository.existsById(id)) {
            affectation.setId(id);
            return affectationRepository.save(affectation);
        }
        throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
    }

    @Override
    public void deleteAffectation(Long id) {
        if (affectationRepository.existsById(id)) {
            affectationRepository.deleteById(id);
        } else {
            throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
        }
    }

    @Override
    public Affectation approveAffectation(Long id) {
        Optional<Affectation> optional = affectationRepository.findById(id);
        if (optional.isPresent()) {
            Affectation affectation = optional.get();
            affectation.setStatus("APPROVED");
            return affectationRepository.save(affectation);
        }
        throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
    }

    @Override
    public Affectation approveAffectation(Long id, Long assignedSalleId) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + id));

        if (assignedSalleId != null) {
            var salle = salleRepository.findById(assignedSalleId)
                    .orElseThrow(() -> new RuntimeException("Salle non trouvée avec l'ID: " + assignedSalleId));

            // Vérifier conflit
            if (hasSalleDateHoraireConflict(assignedSalleId, affectation.getDate(), affectation.getHoraire())) {
                throw new RuntimeException("Conflit: salle déjà prise pour cette date et ce créneau");
            }

            affectation.setSalle(salle);
            affectation.setSalleId(assignedSalleId);
        } else if (affectation.getSalleId() == null) {
            throw new RuntimeException("Salle requise pour l'approbation");
        }

        affectation.setStatus("APPROVED");
        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation rejectAffectation(Long id) {
        Optional<Affectation> optional = affectationRepository.findById(id);
        if (optional.isPresent()) {
            Affectation affectation = optional.get();
            affectation.setStatus("REJECTED");
            return affectationRepository.save(affectation);
        }
        throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
    }

    @Override
    public Affectation requestChanges(Long id, String comments) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + id));
        affectation.setStatus("REVISION_REQUIRED");
        // comments could be persisted in audit table; omitted here
        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation cancelAffectation(Long id, String reason) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + id));
        affectation.setStatus("CANCELLED");
        return affectationRepository.save(affectation);
    }

    @Override
    public boolean hasOverlap(Affectation affectation) {
        List<Affectation> existingAffectations = affectationRepository.findAll();
        for (Affectation existing : existingAffectations) {
            if (affectation.chevauche(existing)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public List<Affectation> getConflictingAffectations(Long salleId, Long horaireId) {
        return affectationRepository.findAll().stream()
                .filter(affectation -> salleId.equals(affectation.getSalle().getId()) &&
                        horaireId.equals(affectation.getHoraire().getId()))
                .toList();
    }

    @Override
    public boolean hasSalleDateHoraireConflict(Long salleId, LocalDate date, com.aiservice.model.Horaire horaire) {
        var approvedSameDay = affectationRepository.findBySalleIdAndDateAndStatus(salleId, date, "APPROVED");
        for (Affectation a : approvedSameDay) {
            if (a.getHoraire() != null && horaire != null && a.getHoraire().chevauche(horaire)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public List<Affectation> getAvailableAffectations(LocalDate date) {
        return getAffectationsByDate(date);
    }

    @Override
    public List<Affectation> getAffectationsByClasseAndDate(Long classeId, LocalDate date) {
        return affectationRepository.findAll().stream()
                .filter(affectation -> classeId.equals(affectation.getClasse().getId()) &&
                        date.equals(affectation.getDate()))
                .toList();
    }

    @Override
    public List<Affectation> getAffectationsByMatiereAndDate(Long matiereId, LocalDate date) {
        return affectationRepository.findAll().stream()
                .filter(affectation -> matiereId.equals(affectation.getMatiere().getId()) &&
                        date.equals(affectation.getDate()))
                .toList();
    }

    @Override
    public Affectation updateSalle(Long id, Long salleId) {
        Optional<Affectation> optional = affectationRepository.findById(id);
        if (optional.isEmpty()) {
            throw new RuntimeException("Affectation non trouvée avec l'ID: " + id);
        }

        var affectation = optional.get();

        // Validate salle exists
        var salle = salleRepository.findById(salleId)
                .orElseThrow(() -> new RuntimeException("Salle non trouvée avec l'ID: " + salleId));

        // Optional: check conflicts here if needed
        affectation.setSalle(salle);

        return affectationRepository.save(affectation);
    }

    @Override
    public List<Affectation> bulkUpdateSalleByClasse(Long classeId, Long salleId) {
        // Vérification plus robuste de l'existence de la salle
        Optional<Salle> salleOpt = salleRepository.findById(salleId);
        if (salleOpt.isEmpty()) {
            throw new RuntimeException("Salle non trouvée avec l'ID: " + salleId);
        }

        Salle salle = salleOpt.get();
        System.out.println("✅ Salle trouvée: " + salle.getNom() + " (ID: " + salle.getId() + ")");

        // Vérifier les affectations
        List<Affectation> toUpdate = affectationRepository.findByClasseId(classeId);
        if (toUpdate.isEmpty()) {
            throw new RuntimeException("Aucune affectation trouvée pour la classe: " + classeId);
        }

        System.out.println("📋 Affectations à mettre à jour: " + toUpdate.size());

        // Mise à jour avec gestion d'erreur
        try {
        for (Affectation a : toUpdate) {
            a.setSalle(salle);
                a.setSalleId(salleId); // S'assurer que salleId est aussi mis à jour
            }
            List<Affectation> result = affectationRepository.saveAll(toUpdate);
            System.out.println("✅ Mise à jour réussie: " + result.size() + " affectations");
            return result;
        } catch (Exception e) {
            System.err.println("❌ Erreur lors de la sauvegarde: " + e.getMessage());
            throw new RuntimeException("Erreur de base de données: " + e.getMessage());
        }
    }

    @Override
    public List<Affectation> assignSallesIntelligemment(Long classeId) {
        System.out.println("🧠 ===== DÉBUT GÉNÉRATION INTELLIGENTE GLOBALE =====");
        System.out.println("🧠 Classe ID: " + classeId);
        
        // NOUVELLE APPROCHE: Assigner intelligemment TOUTES les classes en même temps
        return assignSallesIntelligemmentGlobal();
    }
    
    /**
     * NOUVELLE MÉTHODE: Assignation intelligente globale pour TOUTES les classes
     * Cette méthode évite vraiment les conflits en traitant toutes les classes ensemble
     * Version corrigée pour éviter les erreurs de compilation
     */
    public List<Affectation> assignSallesIntelligemmentGlobal() {
        System.out.println("🌍 ===== ASSIGNATION INTELLIGENTE GLOBALE (OPTIM PAR CRÉNEAU, ÉVITER B2) =====");

        try {
            // 1) Récupérer toutes les affectations et toutes les salles
            List<Affectation> toutesAffectations = affectationRepository.findAll();
            List<Salle> toutesSalles = salleRepository.findAll();

            if (toutesSalles.isEmpty()) {
                throw new RuntimeException("Aucune salle disponible dans le système");
            }

            // 2) Préparer un historique des salles déjà utilisées par classe (pour diversifier)
            Map<Long, Set<Long>> sallesUtiliseesParClasse = new java.util.HashMap<>();
            for (Affectation a : toutesAffectations) {
                if (a.getClasse() != null && a.getClasse().getId() != null && (a.getSalleId() != null || (a.getSalle() != null && a.getSalle().getId() != null))) {
                    Long classeId = a.getClasse().getId();
                    Long sid = a.getSalleId() != null ? a.getSalleId() : a.getSalle().getId();
                    sallesUtiliseesParClasse.computeIfAbsent(classeId, k -> new java.util.HashSet<>()).add(sid);
                }
            }

            // 3) Regrouper par créneau précis (date + heureDebut + heureFin)
            Map<String, List<Affectation>> parCreneau = toutesAffectations.stream()
                .filter(a -> a.getDate() != null && a.getHoraire() != null && a.getHoraire().getHeureDebut() != null && a.getHoraire().getHeureFin() != null)
                .collect(java.util.stream.Collectors.groupingBy(a -> a.getDate() + "_" + a.getHoraire().getHeureDebut() + "_" + a.getHoraire().getHeureFin()));

            System.out.println("📅 Créneaux à optimiser: " + parCreneau.size());

            List<Affectation> misesAJour = new java.util.ArrayList<>();

            for (Map.Entry<String, List<Affectation>> entry : parCreneau.entrySet()) {
                String creneau = entry.getKey();
                List<Affectation> slot = entry.getValue();
                System.out.println("   → Optimisation créneau " + creneau + " (" + slot.size() + " affectations)");

                // Trier classes par taille descendante
                slot.sort((x, y) -> {
                    int ex = x.getClasse() != null ? x.getClasse().getNombreEtudiants() : 0;
                    int ey = y.getClasse() != null ? y.getClasse().getNombreEtudiants() : 0;
                    return Integer.compare(ey, ex);
                });

                // Salles déjà attribuées dans ce créneau
                Set<Long> prisesDansCreneau = new java.util.HashSet<>();

                for (Affectation a : slot) {
                    Long classeId = a.getClasse() != null ? a.getClasse().getId() : null;
                    Set<Long> sallesAeviterPourClasse = (classeId != null) ? sallesUtiliseesParClasse.getOrDefault(classeId, java.util.Collections.emptySet()) : java.util.Collections.emptySet();

                    int effectif = a.getClasse() != null ? a.getClasse().getNombreEtudiants() : 0;

                    // Construire la liste triée des salles candidates (non prises), non-B2 d'abord, adaptées à la capacité
                    java.util.function.Predicate<Salle> estB2 = s -> {
                        String nom = s.getNom();
                        return nom != null && nom.trim().equalsIgnoreCase("B2");
                    };

                    java.util.List<Salle> libres = toutesSalles.stream()
                            .filter(s -> !prisesDansCreneau.contains(s.getId()))
                            .toList();

                    java.util.List<Salle> nonB2 = new java.util.ArrayList<>();
                    java.util.List<Salle> b2 = new java.util.ArrayList<>();
                    for (Salle s : libres) {
                        if (estB2.test(s)) b2.add(s); else nonB2.add(s);
                    }

                    java.util.Comparator<Salle> cmpCap = (s1, s2) -> {
                        int c1 = s1.getCapacite();
                        int c2 = s2.getCapacite();
                        boolean ok1 = c1 >= effectif;
                        boolean ok2 = c2 >= effectif;
                        if (ok1 && !ok2) return -1;
                        if (!ok1 && ok2) return 1;
                        int d1 = Math.abs(c1 - effectif);
                        int d2 = Math.abs(c2 - effectif);
                        return Integer.compare(d1, d2);
                    };

                    nonB2.sort(cmpCap);
                    b2.sort(cmpCap);

                    // Préférer nonB2, éviter salle déjà utilisée par la classe si possible
                    Salle choisi = null;

                    // Pass 1: nonB2 et pas déjà utilisée par la classe
                    for (Salle s : nonB2) {
                        if (classeId == null || !sallesAeviterPourClasse.contains(s.getId())) { choisi = s; break; }
                    }
                    // Pass 2: nonB2 quelconque
                    if (choisi == null && !nonB2.isEmpty()) {
                        choisi = nonB2.get(0);
                    }
                    // Pass 3: B2 évitée mais si aucune autre option
                    if (choisi == null && !b2.isEmpty()) {
                        // même stratégie sur B2
                        for (Salle s : b2) {
                            if (classeId == null || !sallesAeviterPourClasse.contains(s.getId())) { choisi = s; break; }
                        }
                        if (choisi == null) {
                            choisi = b2.get(0);
                        }
                    }

                    if (choisi != null) {
                        a.setSalle(choisi);
                        a.setSalleId(choisi.getId());
                        a.setStatus("PENDING");
                        prisesDansCreneau.add(choisi.getId());
                        if (classeId != null) {
                            sallesUtiliseesParClasse.computeIfAbsent(classeId, k -> new java.util.HashSet<>()).add(choisi.getId());
                        }
                        misesAJour.add(a);
                    }
                }
            }

            // 4) Sauvegarder
            System.out.println("💾 Sauvegarde des affectations ré-optimisées...");
            List<Affectation> resultat = affectationRepository.saveAll(misesAJour);
            System.out.println("✅ " + resultat.size() + " affectations sauvegardées");
            System.out.println("🌍 ===== FIN ASSIGNATION INTELLIGENTE GLOBALE =====");
            return resultat;
        } catch (Exception e) {
            System.err.println("❌ ERREUR dans assignSallesIntelligemmentGlobal: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Erreur lors de l'assignation des salles: " + e.getMessage());
        }
    }

    /**
     * Re-optimise un créneau (date + heureDebut + heureFin) pour TOUTES les affectations du créneau
     */
    private List<Affectation> reassignerCreneauSansConflit(List<Affectation> affectationsDuCreneau, List<Salle> toutesSalles, List<Affectation> toutesAffectations) {
        // Trier les affectations: plus grandes classes d'abord
        List<Affectation> triees = new java.util.ArrayList<>(affectationsDuCreneau);
        triees.sort((a1, a2) -> {
            int e1 = a1.getClasse() != null ? a1.getClasse().getNombreEtudiants() : 0;
            int e2 = a2.getClasse() != null ? a2.getClasse().getNombreEtudiants() : 0;
            return Integer.compare(e2, e1);
        });

        // Salles déjà prises dans ce créneau
        Set<Long> prises = new java.util.HashSet<>();

        List<Affectation> optim = new java.util.ArrayList<>();

        for (Affectation a : triees) {
            // Générer liste des salles candidates (exclure celles déjà prises dans le créneau)
            List<Salle> candidates = toutesSalles.stream()
                    .filter(s -> !prises.contains(s.getId()))
                .toList();
        
            Salle choisie = choisirMeilleureSalleSansConflit(a, candidates, prises, toutesAffectations);

            if (choisie != null) {
                a.setSalle(choisie);
                a.setSalleId(choisie.getId());
                a.setStatus("PENDING");
                optim.add(a);
                prises.add(choisie.getId());
            }
        }

        return optim;
    }
    
    /**
     * ALGORITHME SIMPLIFIÉ: Assignation directe sans conflits
     */
    private List<Affectation> assignerSallesSimple(List<Affectation> affectationsSansSalle, List<Salle> sallesDisponibles, List<Affectation> toutesAffectations) {
        System.out.println("🎯 Assignation SIMPLE sans conflits...");
        
        List<Affectation> affectationsMisesAJour = new java.util.ArrayList<>();
        Map<String, Set<Long>> sallesUtiliseesParCreneau = new java.util.HashMap<>();
        
        for (Affectation affectation : affectationsSansSalle) {
            if (affectation.getDate() == null || affectation.getHoraire() == null) {
                System.out.println("⚠️ Affectation " + affectation.getId() + " ignorée (pas de date/horaire)");
                continue;
            }
            
            // Créer la clé de créneau précis
            String creneau = affectation.getDate().toString() + "_" + 
                           affectation.getHoraire().getHeureDebut().toString() + "_" + 
                           affectation.getHoraire().getHeureFin().toString();
            
            System.out.println("🎯 Traitement affectation " + affectation.getId() + " (créneau: " + creneau + ")");
            
            // Obtenir les salles déjà utilisées pour ce créneau
            Set<Long> sallesUtilisees = sallesUtiliseesParCreneau.computeIfAbsent(creneau, k -> new java.util.HashSet<>());
            
            // Trouver une salle disponible pour ce créneau
            Salle salleDisponible = null;
        for (Salle salle : sallesDisponibles) {
                if (!sallesUtilisees.contains(salle.getId())) {
                    // Vérifier qu'il n'y a pas de conflit avec les affectations existantes
                    if (!hasConflitPrecis(salle.getId(), affectation.getDate(), 
                                        affectation.getHoraire().getHeureDebut(), 
                                        affectation.getHoraire().getHeureFin(), 
                                        toutesAffectations)) {
                        salleDisponible = salle;
                        break;
                    }
                }
            }
            
            if (salleDisponible != null) {
                affectation.setSalle(salleDisponible);
                affectation.setSalleId(salleDisponible.getId());
                affectation.setStatus("PENDING");
                affectationsMisesAJour.add(affectation);
                sallesUtilisees.add(salleDisponible.getId());
                
                System.out.println("✅ Affectation " + affectation.getId() + " assignée à la salle " + salleDisponible.getNom() + " (ID: " + salleDisponible.getId() + ")");
            } else {
                System.out.println("❌ Aucune salle disponible pour l'affectation " + affectation.getId() + " au créneau " + creneau);
            }
        }
        
        return affectationsMisesAJour;
    }
    
    /**
     * Crée une matrice de disponibilité des salles par créneau horaire PRÉCIS
     * Utilise date + heureDebut + heureFin pour une détection de conflit précise
     */
    private Map<String, List<Salle>> creerMatriceDisponibilitePrecise(List<Affectation> affectationsSansSalle, List<Salle> salles, List<Affectation> toutesAffectations) {
        System.out.println("📊 Création de la matrice de disponibilité PRÉCISE...");
        
        Map<String, List<Salle>> disponibilite = new java.util.HashMap<>();
        
        // Grouper les affectations par créneau précis (date + heureDebut + heureFin)
        Map<String, List<Affectation>> affectationsParCreneau = affectationsSansSalle.stream()
                .filter(affectation -> affectation.getDate() != null && affectation.getHoraire() != null)
                .collect(java.util.stream.Collectors.groupingBy(affectation -> {
                    String date = affectation.getDate().toString();
                    String heureDebut = affectation.getHoraire().getHeureDebut() != null ? affectation.getHoraire().getHeureDebut().toString() : "null";
                    String heureFin = affectation.getHoraire().getHeureFin() != null ? affectation.getHoraire().getHeureFin().toString() : "null";
                    return date + "_" + heureDebut + "_" + heureFin;
                }));
        
        System.out.println("📅 Créneaux précis identifiés: " + affectationsParCreneau.size());
        
        for (Map.Entry<String, List<Affectation>> entry : affectationsParCreneau.entrySet()) {
            String creneau = entry.getKey();
            List<Affectation> affectationsCreneau = entry.getValue();
            
            System.out.println("   - Créneau " + creneau + ": " + affectationsCreneau.size() + " affectations");
            
            // Pour chaque créneau, trouver les salles disponibles en vérifiant les conflits précis
            List<Salle> sallesLibres = salles.stream()
                    .filter(salle -> !hasConflitPrecis(salle.getId(), 
                            affectationsCreneau.get(0).getDate(), 
                            affectationsCreneau.get(0).getHoraire().getHeureDebut(),
                            affectationsCreneau.get(0).getHoraire().getHeureFin(),
                            toutesAffectations))
                    .toList();
            
            disponibilite.put(creneau, sallesLibres);
            System.out.println("     Salles libres: " + sallesLibres.size());
        }
        
        return disponibilite;
    }
    
    /**
     * Assignation des salles avec un algorithme de matching optimal
     */
    private List<Affectation> assignerSallesSansConflits(List<Affectation> affectationsSansSalle, List<Salle> salles, Map<String, List<Salle>> disponibilite, List<Affectation> toutesAffectations) {
        System.out.println("🎯 Assignation avec algorithme de matching optimal...");
        
        List<Affectation> affectationsMisesAJour = new java.util.ArrayList<>();
        
        // Trier les affectations par priorité (classe avec plus d'étudiants en premier)
        affectationsSansSalle.sort((a1, a2) -> {
            int effectif1 = a1.getClasse() != null ? a1.getClasse().getNombreEtudiants() : 0;
            int effectif2 = a2.getClasse() != null ? a2.getClasse().getNombreEtudiants() : 0;
            return Integer.compare(effectif2, effectif1); // Plus grande classe en premier
        });
        
        // Créer un tracker des salles utilisées par créneau
        Map<String, Set<Long>> sallesUtiliseesParCreneau = new java.util.HashMap<>();
        
        for (Affectation affectation : affectationsSansSalle) {
            if (affectation.getDate() == null || affectation.getHoraire() == null) {
                System.out.println("⚠️ Affectation " + affectation.getId() + " ignorée (pas de date/horaire)");
                continue;
            }
            
            // Créer la clé de créneau précise avec date + heureDebut + heureFin
            String creneau = affectation.getDate().toString() + "_" + 
                           affectation.getHoraire().getHeureDebut().toString() + "_" + 
                           affectation.getHoraire().getHeureFin().toString();
            
            System.out.println("🎯 Assignation pour affectation " + affectation.getId() + " (créneau: " + creneau + ")");
            
            List<Salle> sallesDisponibles = disponibilite.get(creneau);
            
            if (sallesDisponibles == null || sallesDisponibles.isEmpty()) {
                System.out.println("⚠️ Aucune salle disponible pour l'affectation " + affectation.getId() + " au créneau " + creneau);
                continue;
            }
            
            // Obtenir les salles déjà utilisées pour ce créneau précis
            Set<Long> sallesUtilisees = sallesUtiliseesParCreneau.computeIfAbsent(creneau, k -> new java.util.HashSet<>());
            
            // Trouver la meilleure salle disponible SANS CONFLIT
            Salle meilleureSalle = choisirMeilleureSalleSansConflit(affectation, sallesDisponibles, sallesUtilisees, toutesAffectations);
            
            if (meilleureSalle != null) {
                affectation.setSalle(meilleureSalle);
                affectation.setSalleId(meilleureSalle.getId());
                affectation.setStatus("PENDING");
            affectationsMisesAJour.add(affectation);
                sallesUtilisees.add(meilleureSalle.getId());
                
                System.out.println("✅ Affectation " + affectation.getId() + " assignée à la salle " + meilleureSalle.getNom() + " (ID: " + meilleureSalle.getId() + ") pour le créneau " + creneau);
            } else {
                System.out.println("❌ Aucune salle disponible pour l'affectation " + affectation.getId() + " au créneau " + creneau);
            }
        }
        
        return affectationsMisesAJour;
    }
    
    /**
     * Choisit la meilleure salle pour une classe donnée
     */
    private Salle choisirMeilleureSallePourClasse(Affectation affectation, List<Salle> sallesDisponibles) {
        int effectifClasse = affectation.getClasse() != null ? affectation.getClasse().getNombreEtudiants() : 30;
        
        // Trier les salles par adéquation avec la classe
        sallesDisponibles.sort((s1, s2) -> {
            int score1 = calculerScoreSallePourClasse(s1, effectifClasse);
            int score2 = calculerScoreSallePourClasse(s2, effectifClasse);
            return Integer.compare(score2, score1); // Meilleur score en premier
        });
        
        return sallesDisponibles.isEmpty() ? null : sallesDisponibles.get(0);
    }
    
    /**
     * Calcule un score pour une salle basé sur l'effectif de la classe
     */
    private int calculerScoreSallePourClasse(Salle salle, int effectifClasse) {
        int capaciteSalle = salle.getCapacite();
        
        if (capaciteSalle >= effectifClasse) {
            // Bonus si la salle peut accueillir la classe
            int score = 100;
            
            // Bonus supplémentaire si la salle est bien dimensionnée
            if (capaciteSalle <= effectifClasse * 1.2) { // 20% de marge
                score += 50;
            }
            
            return score;
        } else {
            // Pénalité si la salle est trop petite
            return -200;
        }
    }
    
    /**
     * Vérifie qu'il n'y a pas de conflits dans les affectations
     */
    private void verifierAbsenceConflits(List<Affectation> affectations) {
        System.out.println("🔍 Vérification de l'absence de conflits...");
        
        Map<String, List<Affectation>> affectationsParCreneau = affectations.stream()
                .collect(java.util.stream.Collectors.groupingBy(affectation -> 
                    affectation.getDate() + "_" + (affectation.getHoraire() != null ? affectation.getHoraire().getId() : "null")
                ));
        
        int conflitsDetectes = 0;
        
        for (Map.Entry<String, List<Affectation>> entry : affectationsParCreneau.entrySet()) {
            String creneau = entry.getKey();
            List<Affectation> affectationsCreneau = entry.getValue();
            
            // Vérifier s'il y a des doublons de salles dans le même créneau
            Set<Long> sallesUtilisees = new java.util.HashSet<>();
            for (Affectation affectation : affectationsCreneau) {
                if (affectation.getSalleId() != null) {
                    if (sallesUtilisees.contains(affectation.getSalleId())) {
                        conflitsDetectes++;
                        System.err.println("❌ CONFLIT DÉTECTÉ: Salle " + affectation.getSalle().getNom() + " utilisée plusieurs fois dans le créneau " + creneau);
                    } else {
                        sallesUtilisees.add(affectation.getSalleId());
                    }
                }
            }
        }
        
        if (conflitsDetectes == 0) {
            System.out.println("✅ Aucun conflit détecté - Assignation réussie !");
        } else {
            System.err.println("❌ " + conflitsDetectes + " conflits détectés !");
        }
    }
    
    /**
     * Trouve une salle disponible pour une affectation donnée sans conflit de temps
     * Utilise un algorithme intelligent qui privilégie les salles les mieux adaptées
     */
    private Salle trouverSalleDisponible(Affectation affectation, List<Salle> sallesDisponibles, List<Affectation> affectationsDejaAssignees) {
        System.out.println("🔍 Recherche intelligente d'une salle disponible pour l'affectation " + affectation.getId());
        
        // 1. Filtrer les salles disponibles (sans conflit avec la base ET avec les affectations en cours d'assignation)
        List<Salle> sallesLibres = sallesDisponibles.stream()
                .filter(salle -> {
                    // Vérifier conflit avec la base de données
                    boolean conflitBDD = hasSalleDateHoraireConflict(salle.getId(), affectation.getDate(), affectation.getHoraire());
                    
                    // Vérifier conflit avec les affectations déjà assignées dans cette session
                    boolean conflitSession = hasConflitAvecAffectationsSession(salle.getId(), affectation.getDate(), affectation.getHoraire(), affectationsDejaAssignees);
                    
                    boolean conflit = conflitBDD || conflitSession;
                    
                    if (conflit) {
                        if (conflitBDD) {
                            System.out.println("   ❌ Salle " + salle.getNom() + " occupée (conflit BDD détecté)");
                        } else {
                            System.out.println("   ❌ Salle " + salle.getNom() + " occupée (conflit session détecté)");
                        }
                    } else {
                        System.out.println("   ✅ Salle " + salle.getNom() + " libre");
                    }
                    return !conflit;
                })
                .toList();
        
        if (sallesLibres.isEmpty()) {
            System.out.println("❌ Aucune salle libre trouvée");
            return null;
        }
        
        System.out.println("📋 Salles libres trouvées: " + sallesLibres.size());
        
        // 2. Algorithme intelligent de sélection
        Salle salleChoisie = choisirMeilleureSalle(affectation, sallesLibres);
        
        if (salleChoisie != null) {
            System.out.println("🎯 Salle choisie intelligemment: " + salleChoisie.getNom() + 
                             " (ID: " + salleChoisie.getId() + ", Capacité: " + salleChoisie.getCapacite() + ")");
        }
        
        return salleChoisie;
    }
    
    /**
     * Vérifie s'il y a un conflit avec les affectations déjà assignées dans la session courante
     */
    private boolean hasConflitAvecAffectationsSession(Long salleId, LocalDate date, com.aiservice.model.Horaire horaire, List<Affectation> affectationsSession) {
        for (Affectation affectationSession : affectationsSession) {
            if (affectationSession.getSalleId() != null && affectationSession.getSalleId().equals(salleId)) {
                if (affectationSession.getDate() != null && affectationSession.getDate().equals(date)) {
                    if (affectationSession.getHoraire() != null && horaire != null && 
                        affectationSession.getHoraire().chevauche(horaire)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    /**
     * Choisit la meilleure salle selon des critères intelligents
     */
    private Salle choisirMeilleureSalle(Affectation affectation, List<Salle> sallesLibres) {
        System.out.println("🧠 Sélection intelligente de la meilleure salle...");
        
        // Critères de sélection :
        // 1. Éviter les salles déjà utilisées par d'autres classes le même jour
        // 2. Privilégier les salles avec une capacité adaptée
        // 3. Équilibrer l'utilisation des salles
        
        // Calculer le score pour chaque salle
        Salle meilleureSalle = null;
        int meilleurScore = Integer.MIN_VALUE;
        
        for (Salle salle : sallesLibres) {
            int score = calculerScoreSalle(salle, affectation);
            System.out.println("   - Salle " + salle.getNom() + ": score = " + score);
            
            if (score > meilleurScore) {
                meilleurScore = score;
                meilleureSalle = salle;
            }
        }
        
        return meilleureSalle;
    }
    
    /**
     * Calcule un score pour une salle basé sur plusieurs critères
     */
    private int calculerScoreSalle(Salle salle, Affectation affectation) {
        int score = 0;
        
        // 1. Score basé sur la capacité (privilégier les salles adaptées)
        int capaciteSalle = salle.getCapacite();
        int capaciteClasse = affectation.getClasse() != null ? affectation.getClasse().getNombreEtudiants() : 30; // valeur par défaut
        
        if (capaciteSalle >= capaciteClasse) {
            // Bonus si la salle peut accueillir la classe
            score += 100;
            
            // Bonus supplémentaire si la salle est bien dimensionnée (pas trop grande)
            if (capaciteSalle <= capaciteClasse * 1.2) { // 20% de marge
                score += 50;
            }
        } else {
            // Pénalité si la salle est trop petite
            score -= 200;
        }
        
        // 2. Score basé sur l'utilisation actuelle (éviter la sur-utilisation)
        int utilisationActuelle = compterUtilisationSalle(salle.getId(), affectation.getDate());
        score -= utilisationActuelle * 10; // Pénalité pour chaque utilisation
        
        // 3. Bonus pour les salles spécialisées si approprié
        if (salle.getType() != null) {
            String typeSalle = salle.getType().toLowerCase();
            String nomMatiere = affectation.getMatiere() != null ? affectation.getMatiere().getNom().toLowerCase() : "";
            
            if (typeSalle.contains("informatique") && nomMatiere.contains("info")) {
                score += 30;
            } else if (typeSalle.contains("laboratoire") && nomMatiere.contains("lab")) {
                score += 30;
            } else if (typeSalle.contains("amphithéâtre") && capaciteClasse > 50) {
                score += 20;
            }
        }
        
        System.out.println("     - Capacité: " + capaciteSalle + " vs " + capaciteClasse + " (classe)");
        System.out.println("     - Utilisation actuelle: " + utilisationActuelle);
        System.out.println("     - Type: " + salle.getType());
        System.out.println("     - Score final: " + score);
        
        return score;
    }
    
    /**
     * Compte combien de fois une salle est utilisée le même jour
     */
    private int compterUtilisationSalle(Long salleId, LocalDate date) {
        List<Affectation> affectationsMemeJour = affectationRepository.findBySalleIdAndDate(salleId, date);
        return affectationsMemeJour.size();
    }

    @Override
    public Affectation updateStatus(Long id, String status, Long approverId, String reason) {
        Affectation affectation = affectationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Affectation non trouvée avec l'ID: " + id));

        affectation.setStatus(status);
        if (approverId != null) {
            affectation.setApproverId(approverId);
        }

        if ("APPROVED".equals(status)) {
            affectation.setApprovedAt(java.time.LocalDateTime.now());
        } else if ("REJECTED".equals(status)) {
            affectation.setRejectedAt(java.time.LocalDateTime.now());
            if (reason != null) {
                affectation.setRejectionReason(reason);
            }
        }

        return affectationRepository.save(affectation);
    }

    @Override
    public List<Affectation> getAffectationsByIdUser(Long idUser) {
        return affectationRepository.findByIdUser(idUser);
    }

    /**
     * Vérifie s'il y a un conflit précis en utilisant date + heureDebut + heureFin
     */
    private boolean hasConflitPrecis(Long salleId, LocalDate date, LocalTime heureDebut, LocalTime heureFin, List<Affectation> toutesAffectations) {
        return toutesAffectations.stream()
                .filter(aff -> aff.getSalle() != null && aff.getSalle().getId().equals(salleId))
                .filter(aff -> aff.getDate() != null && aff.getDate().equals(date))
                .filter(aff -> aff.getHoraire() != null && 
                              aff.getHoraire().getHeureDebut() != null && 
                              aff.getHoraire().getHeureFin() != null)
                .anyMatch(aff -> {
                    LocalTime affHeureDebut = aff.getHoraire().getHeureDebut();
                    LocalTime affHeureFin = aff.getHoraire().getHeureFin();
                    
                    // Vérifier si les créneaux se chevauchent
                    return (heureDebut.isBefore(affHeureFin) && heureFin.isAfter(affHeureDebut));
                });
    }

    /**
     * Choisit la meilleure salle sans conflit pour une affectation
     */
    private Salle choisirMeilleureSalleSansConflit(Affectation affectation, List<Salle> sallesDisponibles, Set<Long> sallesUtilisees, List<Affectation> toutesAffectations) {
        // 1) Filtrer les salles déjà utilisées dans ce créneau
        List<Salle> sallesLibres = sallesDisponibles.stream()
                .filter(salle -> !sallesUtilisees.contains(salle.getId()))
                .toList();

        if (sallesLibres.isEmpty()) {
            return null;
        }

        // 2) Préparer contraintes: éviter de réutiliser la même salle pour la même classe si possible
        Long classeId = affectation.getClasse() != null ? affectation.getClasse().getId() : null;
        java.util.Set<Long> sallesDejaUtiliseesParClasse = new java.util.HashSet<>();
        if (classeId != null) {
            for (Affectation a : toutesAffectations) {
                if (a.getClasse() != null && classeId.equals(a.getClasse().getId()) && a.getSalleId() != null) {
                    sallesDejaUtiliseesParClasse.add(a.getSalleId());
                }
            }
        }

        // 3) Déprioriser la salle nommée "B2" (demande utilisateur)
        java.util.function.Predicate<Salle> estB2 = s -> {
            String nom = s.getNom();
            return nom != null && nom.trim().equalsIgnoreCase("B2");
        };

        // 4) Trier par adéquation de capacité (différence minimale, suffisante d'abord),
        //    mais appliquer un offset de rotation basé sur la classe pour répartir
        int capaciteClasse = affectation.getClasse() != null ? affectation.getClasse().getNombreEtudiants() : 30;

        List<Salle> sallesTrieesParScore = new java.util.ArrayList<>(sallesLibres);
        sallesTrieesParScore.sort((s1, s2) -> {
            int score1 = calculerScoreSallePourClasse(s1, capaciteClasse);
            int score2 = calculerScoreSallePourClasse(s2, capaciteClasse);
            return Integer.compare(score1, score2);
        });

        // 5) Construire une liste de préférence:
        //    a) Salles non-B2 et non déjà utilisées par la classe
        //    b) Salles non-B2
        //    c) Salles restantes
        List<Salle> preference = new java.util.ArrayList<>();
        for (Salle s : sallesTrieesParScore) {
            if (!estB2.test(s) && (sallesDejaUtiliseesParClasse.isEmpty() || !sallesDejaUtiliseesParClasse.contains(s.getId()))) {
                preference.add(s);
            }
        }
        for (Salle s : sallesTrieesParScore) {
            if (!estB2.test(s) && !preference.contains(s)) {
                preference.add(s);
            }
        }
        for (Salle s : sallesTrieesParScore) {
            if (!preference.contains(s)) {
                preference.add(s);
            }
        }

        // 6) Rotation par classe pour éviter qu'une classe prenne toujours la même salle
        int startIndex = 0;
        if (classeId != null && !preference.isEmpty()) {
            startIndex = Math.floorMod(classeId.intValue(), preference.size());
        }

        // 7) Sélection finale: parcourir en anneau à partir de startIndex et choisir la première qui ne crée pas de conflit global précis
        java.time.LocalDate date = affectation.getDate();
        java.time.LocalTime hd = affectation.getHoraire() != null ? affectation.getHoraire().getHeureDebut() : null;
        java.time.LocalTime hf = affectation.getHoraire() != null ? affectation.getHoraire().getHeureFin() : null;

        for (int i = 0; i < preference.size(); i++) {
            int idx = (startIndex + i) % preference.size();
            Salle candidate = preference.get(idx);
            if (!hasConflitPrecis(candidate.getId(), date, hd, hf, toutesAffectations)) {
                return candidate;
            }
        }

        // En dernier recours, retourner la meilleure par score
        return preference.get(0);
    }


    /**
     * Vérifie l'absence de conflits précis dans les affectations
     */
    private void verifierAbsenceConflitsPrecise(List<Affectation> affectations) {
        System.out.println("🔍 Vérification de l'absence de conflits précis...");
        
        Map<String, List<Affectation>> affectationsParCreneau = affectations.stream()
                .filter(aff -> aff.getDate() != null && aff.getHoraire() != null && aff.getSalle() != null)
                .collect(java.util.stream.Collectors.groupingBy(aff -> {
                    String date = aff.getDate().toString();
                    String heureDebut = aff.getHoraire().getHeureDebut() != null ? aff.getHoraire().getHeureDebut().toString() : "null";
                    String heureFin = aff.getHoraire().getHeureFin() != null ? aff.getHoraire().getHeureFin().toString() : "null";
                    return date + "_" + heureDebut + "_" + heureFin;
                }));
        
        int conflitsDetectes = 0;
        
        for (Map.Entry<String, List<Affectation>> entry : affectationsParCreneau.entrySet()) {
            String creneau = entry.getKey();
            List<Affectation> affectationsCreneau = entry.getValue();
            
            // Vérifier s'il y a des salles dupliquées dans le même créneau
            Set<Long> sallesUtilisees = new java.util.HashSet<>();
            for (Affectation aff : affectationsCreneau) {
                if (sallesUtilisees.contains(aff.getSalle().getId())) {
                    System.err.println("❌ CONFLIT DÉTECTÉ: Salle " + aff.getSalle().getNom() + " utilisée plusieurs fois au créneau " + creneau);
                    conflitsDetectes++;
                } else {
                    sallesUtilisees.add(aff.getSalle().getId());
                }
            }
        }
        
        if (conflitsDetectes == 0) {
            System.out.println("✅ Aucun conflit détecté ! Toutes les affectations sont correctement assignées.");
        } else {
            System.err.println("❌ " + conflitsDetectes + " conflits détectés !");
        }
    }
}
