package com.aiservice.repository;

import com.aiservice.model.Classe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ClasseRepository extends JpaRepository<Classe, Long> {
    // Basic CRUD operations are automatically provided by JpaRepository
}
