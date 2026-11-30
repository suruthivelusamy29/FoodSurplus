
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.repository.NGORepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NGOService {

    private final NGORepository repository;

    public NGOService(NGORepository repository) {
        this.repository = repository;
    }

    // Register a new NGO
    public NGO registerNGO(NGO ngo) {

        if (ngo.getOrganizationName() == null ||
            ngo.getOrganizationName().isBlank()) {
            throw new RuntimeException("Organization name is required");
        }

        if (ngo.getRequiredQuantity() <= 0) {
            throw new RuntimeException(
                "Required quantity must be greater than zero");
        }

        if (ngo.getPreferredCategory() == null ||
            ngo.getPreferredCategory().isBlank()) {
            throw new RuntimeException("Food category is required");
        }

        return repository.save(ngo);
    }

    // Get all NGOs
    public List<NGO> getAllNGOs() {
        return repository.findAll();
    }

    // Get NGO by ID
    public NGO getNGOById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("NGO not found"));
    }

    // Search NGOs by food category
    public List<NGO> getNGOsByCategory(String category) {
        return repository.findByPreferredCategory(category);
    }
}
