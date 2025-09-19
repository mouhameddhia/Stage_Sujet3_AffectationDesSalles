package com.aiservice.service;

import com.aiservice.model.*;
import com.aiservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DonneesExempleService {

    @Autowired
    private ClasseRepository classeRepository;

    @Autowired
    private MatiereRepository matiereRepository;

    @Autowired
    private HoraireRepository horaireRepository;

    @Autowired
    private SalleRepository salleRepository;

    @Autowired
    private AffectationRepository affectationRepository;

    /**
     * Clear all data from database
     */
    public void clearAllData() {
        affectationRepository.deleteAll();
        classeRepository.deleteAll();
        matiereRepository.deleteAll();
        horaireRepository.deleteAll();
        salleRepository.deleteAll();
    }

    /**
     * Get database statistics
     */
    public String getDatabaseStats() {
        long classesCount = classeRepository.count();
        long matieresCount = matiereRepository.count();
        long horairesCount = horaireRepository.count();
        long sallesCount = salleRepository.count();
        long affectationsCount = affectationRepository.count();
        
        return String.format(
            "Database Statistics:\n" +
            "- Classes: %d\n" +
            "- Matieres: %d\n" +
            "- Horaires: %d\n" +
            "- Salles: %d\n" +
            "- Affectations: %d",
            classesCount, matieresCount, horairesCount, sallesCount, affectationsCount
        );
    }
}
