package com.aiservice.service;

import com.aiservice.model.Classe;
import java.util.List;
import java.util.Optional;

public interface ClasseService {
    List<Classe> getAllClasses();
    Optional<Classe> getClasseById(Long id);
    Classe createClasse(Classe classe);
    Classe updateClasse(Long id, Classe classe);
    void deleteClasse(Long id);
}
