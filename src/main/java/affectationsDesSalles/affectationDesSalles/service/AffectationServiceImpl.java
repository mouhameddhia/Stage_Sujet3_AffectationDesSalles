package com.assignmentservice.service;

import com.assignmentservice.model.Affectation;
import com.assignmentservice.exception.BadRequestException;
import com.assignmentservice.repository.AffectationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AffectationServiceImpl implements AffectationService {
    private final AffectationRepository affectationRepository;

    public AffectationServiceImpl(AffectationRepository affectationRepository) {
        this.affectationRepository = affectationRepository;
    }

    @Override
    public List<Affectation> findAll() {
        return affectationRepository.findAll();
    }

    @Override
    public Optional<Affectation> findById(Integer id) {
        return affectationRepository.findById(id);
    }

    @Override
    public Affectation save(Affectation affectation) {
        if (affectation.getSalleId() == null) {
            throw new BadRequestException("L'ID de la salle est requis");
        }

        if (affectation.getDate() == null || affectation.getHeuredebut() == null || affectation.getHeurefin() == null) {
            throw new BadRequestException("La date, l'heure de début et l'heure de fin sont requis");
        }

        if (!affectation.getHeurefin().isAfter(affectation.getHeuredebut())) {
            throw new BadRequestException("L'heure de fin doit être postérieure à l'heure de début");
        }

        boolean conflictExists = !affectationRepository.findConflictingAffectations(
            affectation.getSalleId(),
            affectation.getDate(),
            affectation.getHeuredebut(),
            affectation.getHeurefin(),
            null
        ).isEmpty();

        if (conflictExists) {
            throw new BadRequestException("Conflit horaire détecté. La salle est déjà réservée pour ce créneau.");
        }

        return affectationRepository.save(affectation);
    }

    @Override
    public Affectation update(Integer id, Affectation affectation) {
        return affectationRepository.findById(id)
            .map(existing -> {
                existing.setDate(affectation.getDate());
                existing.setHeuredebut(affectation.getHeuredebut());
                existing.setHeurefin(affectation.getHeurefin());
                existing.setTypeactivite(affectation.getTypeactivite());
                
                if (affectation.getSalleId() != null) {
                    existing.setSalleId(affectation.getSalleId());
                }
                
                return affectationRepository.save(existing);
            }).orElseThrow(() -> new RuntimeException("Affectation not found"));
    }

    @Override
    public void delete(Integer id) {
        affectationRepository.deleteById(id);
    }
} 