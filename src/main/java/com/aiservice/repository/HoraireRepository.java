package com.aiservice.repository;

import com.aiservice.model.Horaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface HoraireRepository extends JpaRepository<Horaire, Long> {
    
    /**
     * Trouver tous les horaires par jour de semaine
     */
    List<Horaire> findByJourSemaine(String jourSemaine);
    
    /**
     * Trouver tous les horaires par date
     */
    List<Horaire> findByDate(LocalDate date);
    
    /**
     * Trouver tous les horaires par heure de début
     */
    List<Horaire> findByHeureDebut(LocalTime heureDebut);
    
    /**
     * Trouver tous les horaires par heure de fin
     */
    List<Horaire> findByHeureFin(LocalTime heureFin);
    
    /**
     * Trouver tous les horaires entre deux heures de début
     */
    List<Horaire> findByHeureDebutBetween(LocalTime heureDebutMin, LocalTime heureDebutMax);
    
    /**
     * Trouver tous les horaires par jour et heure de début
     */
    List<Horaire> findByJourSemaineAndHeureDebut(String jourSemaine, LocalTime heureDebut);
    
    /**
     * Trouver tous les horaires par date et heure de début
     */
    List<Horaire> findByDateAndHeureDebut(LocalDate date, LocalTime heureDebut);
}
