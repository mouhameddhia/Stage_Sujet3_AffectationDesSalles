package com.aiservice.service;

import com.aiservice.model.Horaire;
import com.aiservice.repository.HoraireRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class HoraireServiceImpl implements HoraireService {

    @Autowired
    private HoraireRepository horaireRepository;

    @Override
    public List<Horaire> getAllHoraires() {
        return horaireRepository.findAll();
    }

    @Override
    public Optional<Horaire> getHoraireById(Long id) {
        return horaireRepository.findById(id);
    }

    @Override
    public List<Horaire> getHorairesByDate(LocalDate date) {
        return horaireRepository.findByDate(date);
    }

    @Override
    public List<Horaire> getHorairesByJour(String jourSemaine) {
        return horaireRepository.findByJourSemaine(jourSemaine);
    }

    @Override
    public List<Horaire> getHorairesByHeureDebut(LocalTime heureDebut) {
        return horaireRepository.findByHeureDebut(heureDebut);
    }

    @Override
    public List<Horaire> getHorairesByHeureFin(LocalTime heureFin) {
        return horaireRepository.findByHeureFin(heureFin);
    }

    @Override
    public List<Horaire> getHorairesByHeureDebutBetween(LocalTime heureDebutMin, LocalTime heureDebutMax) {
        return horaireRepository.findByHeureDebutBetween(heureDebutMin, heureDebutMax);
    }

    @Override
    public List<Horaire> getHorairesByJourAndHeureDebut(String jourSemaine, LocalTime heureDebut) {
        return horaireRepository.findByJourSemaineAndHeureDebut(jourSemaine, heureDebut);
    }

    @Override
    public List<Horaire> getHorairesByDateAndHeureDebut(LocalDate date, LocalTime heureDebut) {
        return horaireRepository.findByDateAndHeureDebut(date, heureDebut);
    }

    @Override
    public Horaire createHoraire(Horaire horaire) {
        return horaireRepository.save(horaire);
    }

    @Override
    public Horaire updateHoraire(Long id, Horaire horaire) {
        if (horaireRepository.existsById(id)) {
            horaire.setId(id);
            return horaireRepository.save(horaire);
        }
        throw new RuntimeException("Horaire non trouvé avec l'ID: " + id);
    }

    @Override
    public void deleteHoraire(Long id) {
        if (horaireRepository.existsById(id)) {
            horaireRepository.deleteById(id);
        } else {
            throw new RuntimeException("Horaire non trouvé avec l'ID: " + id);
        }
    }

    @Override
    public boolean hasOverlap(Horaire horaire) {
        List<Horaire> existingHoraires = horaireRepository.findByDate(horaire.getDate());
        for (Horaire existing : existingHoraires) {
            if (horaire.chevauche(existing)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public List<Horaire> getAvailableHoraires(LocalDate date) {
        return horaireRepository.findByDate(date);
    }
}


