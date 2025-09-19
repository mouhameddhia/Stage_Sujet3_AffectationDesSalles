package com.aiservice.service;

import com.aiservice.model.Salle;
import com.aiservice.repository.SalleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SalleServiceImpl implements SalleService {

    @Autowired
    private SalleRepository salleRepository;
    
    @Override
    public List<Salle> getAllSalles() {
        return salleRepository.findAll();
    }

    @Override
    public Optional<Salle> getSalleById(Long id) {
        return salleRepository.findById(id);
    }

    @Override
    public Optional<Salle> getSalleByNom(String nom) {
        return Optional.ofNullable(salleRepository.findByNom(nom));
    }

    @Override
    public List<Salle> getSallesByType(String type) {
        return salleRepository.findByType(type);
    }

    @Override
    public List<Salle> getSallesByCapaciteMinimale(Integer capaciteMinimale) {
        return salleRepository.findByCapaciteGreaterThanEqual(capaciteMinimale);
    }

    @Override
    public List<Salle> getSallesByBloc(String blocNom) {
        // For now, return all salles since we don't have bloc information
        // You can implement this based on your needs
        return salleRepository.findAll();
    }

    @Override
    public List<Salle> getSallesByEtage(String etageNumero) {
        try {
            Long idEtage = Long.parseLong(etageNumero);
            return salleRepository.findByIdetage(idEtage);
        } catch (NumberFormatException e) {
            return List.of();
        }
    }

    @Override
    public List<Salle> searchSallesByNom(String nom) {
        return salleRepository.findByNomContainingIgnoreCase(nom);
    }

    @Override
    public List<Salle> getSallesDisponibles(Integer capaciteRequise) {
        return salleRepository.findByCapaciteGreaterThanEqual(capaciteRequise);
    }

    @Override
    public List<Salle> getSallesByTypeAndCapacite(String type, Integer capaciteMinimale) {
        return salleRepository.findByTypeAndCapaciteGreaterThanEqual(type, capaciteMinimale);
    }
}
