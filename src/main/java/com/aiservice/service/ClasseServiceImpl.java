package com.aiservice.service;

import com.aiservice.model.Classe;
import com.aiservice.repository.ClasseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ClasseServiceImpl implements ClasseService {

    @Autowired
    private ClasseRepository classeRepository;

    @Override
    public List<Classe> getAllClasses() {
        return classeRepository.findAll();
    }

    @Override
    public Optional<Classe> getClasseById(Long id) {
        return classeRepository.findById(id);
    }

    @Override
    public Classe createClasse(Classe classe) {
        return classeRepository.save(classe);
    }

    @Override
    public Classe updateClasse(Long id, Classe classe) {
        if (classeRepository.existsById(id)) {
            classe.setId(id);
            return classeRepository.save(classe);
        }
        throw new RuntimeException("Classe not found with id: " + id);
    }

    @Override
    public void deleteClasse(Long id) {
        if (classeRepository.existsById(id)) {
            classeRepository.deleteById(id);
        } else {
            throw new RuntimeException("Classe not found with id: " + id);
        }
    }
}
