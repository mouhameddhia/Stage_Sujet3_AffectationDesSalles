package com.aiservice.service;

import com.aiservice.model.Salle;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class MockRoomService {
    
    private final List<Salle> mockRooms;
    
    public MockRoomService() {
        this.mockRooms = initializeMockRooms();
    }
    
    public List<Salle> getAllRooms() {
        return new ArrayList<>(mockRooms);
    }
    
    public List<Salle> getRoomsByCapacity(int minCapacity, int maxCapacity) {
        return mockRooms.stream()
            .filter(room -> room.getCapacite() >= minCapacity && room.getCapacite() <= maxCapacity)
            .toList();
    }
    
    public List<Salle> getRoomsByType(String type) {
        return mockRooms.stream()
            .filter(room -> room.getType().toLowerCase().contains(type.toLowerCase()))
            .toList();
    }
    
    public List<Salle> getRoomsByBloc(String bloc) {
        return mockRooms.stream()
            .filter(room -> room.getBlocNom().equalsIgnoreCase(bloc))
            .toList();
    }
    
    private List<Salle> initializeMockRooms() {
        List<Salle> rooms = new ArrayList<>();
        
        // Bloc A - Salles de cours
        rooms.add(new Salle("A101", 30, "Salle de cours", 1L));
        rooms.add(new Salle("A102", 25, "Salle de cours", 1L));
        rooms.add(new Salle("A201", 35, "Salle de cours", 2L));
        rooms.add(new Salle("A202", 40, "Salle de cours", 2L));
        rooms.add(new Salle("A301", 120, "Amphithéâtre", 3L));
        
        // Bloc B - Laboratoires
        rooms.add(new Salle("B101", 20, "Laboratoire informatique", 1L));
        rooms.add(new Salle("B102", 25, "Laboratoire physique", 1L));
        rooms.add(new Salle("B201", 30, "Laboratoire chimie", 2L));
        rooms.add(new Salle("B202", 25, "Laboratoire biologie", 2L));
        
        // Bloc C - Salles spécialisées
        rooms.add(new Salle("C101", 15, "Salle de réunion", 1L));
        rooms.add(new Salle("C102", 50, "Salle de conférence", 1L));
        rooms.add(new Salle("C201", 20, "Salle de projet", 2L));
        rooms.add(new Salle("C202", 35, "Salle de formation", 2L));
        
        // Bloc D - Salles polyvalentes
        rooms.add(new Salle("D101", 45, "Salle polyvalente", 1L));
        rooms.add(new Salle("D102", 40, "Salle polyvalente", 1L));
        rooms.add(new Salle("D201", 60, "Salle de séminaire", 2L));
        rooms.add(new Salle("D202", 80, "Salle de présentation", 2L));
        
        return rooms;
    }
}
