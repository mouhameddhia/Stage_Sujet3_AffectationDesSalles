package com.aiservice.service;

import com.aiservice.dto.CreateAffectationRequestRequest;
import com.aiservice.model.*;
import com.aiservice.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AffectationRequestServiceImpl implements AffectationRequestService {
    @Autowired private AffectationRequestRepository requestRepository;
    @Autowired private ClasseService classeService;
    @Autowired private HoraireService horaireService;
    @Autowired private SalleService salleService;
    @Autowired private AffectationService affectationService;
    @Autowired private AffectationRepository affectationRepository;

    @Override
    public AffectationRequest create(CreateAffectationRequestRequest req) {
        AffectationRequest r = new AffectationRequest();
        var classe = classeService.getClasseById(req.classeId)
                .orElseThrow(() -> new RuntimeException("Classe non trouvée"));
        var horaire = horaireService.getHoraireById(req.horaireId)
                .orElseThrow(() -> new RuntimeException("Horaire non trouvé"));
        r.setClasse(classe);
        r.setHoraire(horaire);
        if (req.salleId != null) {
            salleService.getSalleById(req.salleId).ifPresent(r::setSalle);
        }
        r.setDate(req.date);
        if (req.status != null) r.setStatus(req.status);
        r.setEstReunion(Boolean.TRUE.equals(req.estReunion));
        if (req.typeAffectation != null) r.setTypeAffectation(req.typeAffectation);
        r.setTitle(req.title);
        r.setNotes(req.notes);
        return requestRepository.save(r);
    }

    @Override
    public java.util.List<AffectationRequest> listAll() { return requestRepository.findAll(); }

    @Override
    public java.util.Optional<AffectationRequest> getById(Long id) { return requestRepository.findById(id); }

    @Override
    public AffectationRequest approve(Long id, Long assignedSalleId) {
        var req = requestRepository.findById(id).orElseThrow(() -> new RuntimeException("Demande introuvable"));
        // Convert to Affectation (uses generic matiere if needed)
        Affectation a = new Affectation();
        a.setClasse(req.getClasse());
        a.setHoraire(req.getHoraire());
        a.setDate(req.getDate());
        a.setStatus("APPROVED");
        a.setEstReunion(Boolean.TRUE.equals(req.getEstReunion()));
        a.setTypeAffectation(req.getTypeAffectation());
        if (assignedSalleId != null) {
            salleService.getSalleById(assignedSalleId).ifPresent(s -> { a.setSalle(s); a.setSalleId(s.getId()); });
        } else if (req.getSalle() != null) {
            a.setSalle(req.getSalle());
            a.setSalleId(req.getSalle().getId());
        }
        // Persist affectation
        Affectation saved = affectationRepository.save(a);
        // Mark request approved
        req.setStatus("APPROVED");
        return requestRepository.save(req);
    }

    @Override
    public AffectationRequest refuse(Long id, String reason) {
        var req = requestRepository.findById(id).orElseThrow(() -> new RuntimeException("Demande introuvable"));
        req.setStatus("REJECTED");
        if (reason != null && (req.getNotes() == null || req.getNotes().isBlank())) {
            req.setNotes(reason);
        }
        return requestRepository.save(req);
    }

    @Override
    public java.util.List<AffectationRequest> getByRequesterId(Long requesterId) {
        // For now, return all requests since we don't have user tracking yet
        // In a real app, you'd filter by requesterId or add a requesterId field to AffectationRequest
        return requestRepository.findAll();
    }
}


