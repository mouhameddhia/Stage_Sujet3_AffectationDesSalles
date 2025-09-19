package com.aiservice.service;

import com.aiservice.model.Horaire;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface HoraireService {
    
    /**
     * Récupérer tous les horaires
     */
    List<Horaire> getAllHoraires();
    
    /**
     * Récupérer un horaire par son ID
     */
    Optional<Horaire> getHoraireById(Long id);
    
    /**
     * Récupérer tous les horaires par date
     */
    List<Horaire> getHorairesByDate(LocalDate date);
    
    /**
     * Récupérer tous les horaires par jour de semaine
     */
    List<Horaire> getHorairesByJour(String jourSemaine);
    
    /**
     * Récupérer tous les horaires par heure de début
     */
    List<Horaire> getHorairesByHeureDebut(LocalTime heureDebut);
    
    /**
     * Récupérer tous les horaires par heure de fin
     */
    List<Horaire> getHorairesByHeureFin(LocalTime heureFin);
    
    /**
     * Récupérer tous les horaires entre deux heures de début
     */
    List<Horaire> getHorairesByHeureDebutBetween(LocalTime heureDebutMin, LocalTime heureDebutMax);
    
    /**
     * Récupérer tous les horaires par jour et heure de début
     */
    List<Horaire> getHorairesByJourAndHeureDebut(String jourSemaine, LocalTime heureDebut);
    
    /**
     * Récupérer tous les horaires par date et heure de début
     */
    List<Horaire> getHorairesByDateAndHeureDebut(LocalDate date, LocalTime heureDebut);
    
    /**
     * Créer un nouvel horaire
     */
    Horaire createHoraire(Horaire horaire);
    
    /**
     * Mettre à jour un horaire existant
     */
    Horaire updateHoraire(Long id, Horaire horaire);
    
    /**
     * Supprimer un horaire
     */
    void deleteHoraire(Long id);
    
    /**
     * Vérifier si un horaire chevauche un autre
     */
    boolean hasOverlap(Horaire horaire);
    
    /**
     * Récupérer les horaires disponibles pour une date donnée
     */
    List<Horaire> getAvailableHoraires(LocalDate date);
}


