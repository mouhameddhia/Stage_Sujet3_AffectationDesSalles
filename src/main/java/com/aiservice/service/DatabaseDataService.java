package com.aiservice.service;

import com.aiservice.model.Classe;
import com.aiservice.model.Matiere;
import com.aiservice.model.Affectation;
import com.aiservice.repository.ClasseRepository;
import com.aiservice.repository.MatiereRepository;
import com.aiservice.repository.AffectationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class DatabaseDataService {

    @Autowired
    private ClasseRepository classeRepository;

    @Autowired
    private MatiereRepository matiereRepository;

    @Autowired
    private AffectationRepository affectationRepository;

    // === BASIC CRUD FOR CLASSES ===

    /**
     * Get all classes
     */
    public List<Classe> getAllClasses() {
        return classeRepository.findAll();
    }

    /**
     * Get class by ID
     */
    public Optional<Classe> getClasseById(Long id) {
        return classeRepository.findById(id);
    }

    /**
     * Save class
     */
    public Classe saveClasse(Classe classe) {
        return classeRepository.save(classe);
    }

    /**
     * Delete class
     */
    public void deleteClasse(Long id) {
        classeRepository.deleteById(id);
    }

    // === BASIC CRUD FOR MATIERES ===

    /**
     * Get all matieres
     */
    public List<Matiere> getAllMatieres() {
        return matiereRepository.findAll();
    }

    /**
     * Get matiere by ID
     */
    public Optional<Matiere> getMatiereById(Long id) {
        return matiereRepository.findById(id);
    }

    /**
     * Save matiere
     */
    public Matiere saveMatiere(Matiere matiere) {
        return matiereRepository.save(matiere);
    }

    /**
     * Delete matiere
     */
    public void deleteMatiere(Long id) {
        matiereRepository.deleteById(id);
    }

    // === BASIC CRUD FOR AFFECTATIONS ===

    /**
     * Get all affectations
     */
    public List<Affectation> getAllAffectations() {
        return affectationRepository.findAll();
    }

    /**
     * Get affectation by ID
     */
    public Optional<Affectation> getAffectationById(Long id) {
        return affectationRepository.findById(id);
    }

    /**
     * Save affectation
     */
    public Affectation saveAffectation(Affectation affectation) {
        return affectationRepository.save(affectation);
    }

    /**
     * Delete affectation
     */
    public void deleteAffectation(Long id) {
        affectationRepository.deleteById(id);
    }

    // === SIMPLE UTILITY METHODS ===

    /**
     * Get classes by niveau (filter in memory)
     */
    public List<Classe> getClassesByNiveau(String niveau) {
        return classeRepository.findAll().stream()
            .filter(classe -> niveau.equals(classe.getNiveau()))
            .toList();
    }

    /**
     * Get matieres by professeur (filter in memory)
     */
    public List<Matiere> getMatieresByProfesseur(String professeur) {
        return matiereRepository.findAll().stream()
            .filter(matiere -> professeur.equals(matiere.getProfesseur()))
            .toList();
    }

    /**
     * Get affectations by status (filter in memory)
     */
    public List<Affectation> getAffectationsByStatus(String status) {
        return affectationRepository.findAll().stream()
            .filter(affectation -> status.equals(affectation.getStatus()))
            .toList();
    }

    /**
     * Get affectations by classe (filter in memory)
     */
    public List<Affectation> getAffectationsByClasse(Long classeId) {
        return affectationRepository.findAll().stream()
            .filter(affectation -> classeId.equals(affectation.getClasse().getId()))
            .toList();
    }

    /**
     * Get affectations by matiere (filter in memory)
     */
    public List<Affectation> getAffectationsByMatiere(Long matiereId) {
        return affectationRepository.findAll().stream()
            .filter(affectation -> matiereId.equals(affectation.getMatiere().getId()))
            .toList();
    }

    /**
     * Approve affectation
     */
    public Affectation approveAffectation(Long id) {
        Optional<Affectation> optional = affectationRepository.findById(id);
        if (optional.isPresent()) {
            Affectation affectation = optional.get();
            affectation.setStatus("APPROVED");
            return affectationRepository.save(affectation);
        }
        return null;
    }

    /**
     * Reject affectation
     */
    public Affectation rejectAffectation(Long id) {
        Optional<Affectation> optional = affectationRepository.findById(id);
        if (optional.isPresent()) {
            Affectation affectation = optional.get();
            affectation.setStatus("REJECTED");
            return affectationRepository.save(affectation);
        }
        return null;
    }
}
