package com.aiservice.service;

import com.aiservice.model.Matiere;
import com.aiservice.repository.MatiereRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MatiereServiceImpl implements MatiereService {

    @Autowired
    private MatiereRepository matiereRepository;

    @Override
    public List<Matiere> getAllMatieres() {
        return matiereRepository.findAll();
    }

    @Override
    public Optional<Matiere> getMatiereById(Long id) {
        return matiereRepository.findById(id);
    }

    @Override
    public Optional<Matiere> getMatiereByCode(String code) {
        return Optional.ofNullable(matiereRepository.findByCode(code));
    }

    @Override
    public List<Matiere> getMatieresByType(String type) {
        return matiereRepository.findByType(type);
    }

    @Override
    public List<Matiere> getMatieresByProfesseur(String professeur) {
        return matiereRepository.findByProfesseur(professeur);
    }

    @Override
    public List<Matiere> getMatieresByCapacite(Integer capacite) {
        return matiereRepository.findByCapacite(capacite);
    }

    @Override
    public List<Matiere> getMatieresByTypeSalleRequise(String typeSalleRequise) {
        return matiereRepository.findByTypeSalleRequise(typeSalleRequise);
    }

    @Override
    public List<Matiere> getMatieresByPriorite(Integer priorite) {
        return matiereRepository.findByPriorite(priorite);
    }

    @Override
    public List<Matiere> getMatieresByNiveau(String niveau) {
        return matiereRepository.findByNiveau(niveau);
    }

    @Override
    public List<Matiere> searchMatieresByNom(String nom) {
        return matiereRepository.findByNomContainingIgnoreCase(nom);
    }

    @Override
    public List<Matiere> searchMatieresByCode(String code) {
        return matiereRepository.findByCodeContainingIgnoreCase(code);
    }

    @Override
    public Matiere createMatiere(Matiere matiere) {
        return matiereRepository.save(matiere);
    }

    @Override
    public Matiere updateMatiere(Long id, Matiere matiere) {
        if (matiereRepository.existsById(id)) {
            matiere.setId(id);
            return matiereRepository.save(matiere);
        }
        throw new RuntimeException("Matière non trouvée avec l'ID: " + id);
    }

    @Override
    public void deleteMatiere(Long id) {
        if (matiereRepository.existsById(id)) {
            matiereRepository.deleteById(id);
        } else {
            throw new RuntimeException("Matière non trouvée avec l'ID: " + id);
        }
    }

    @Override
    public boolean existsByCode(String code) {
        return matiereRepository.findByCode(code) != null;
    }

    @Override
    public List<Matiere> getMatieresByClasse(Long classeId) {
        return matiereRepository.findByClasseId(classeId);
    }

    @Override
    public List<Matiere> getMatieresByClasse(com.aiservice.model.Classe classe) {
        return matiereRepository.findByClasse(classe);
    }
}
