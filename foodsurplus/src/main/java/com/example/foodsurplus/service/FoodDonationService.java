
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.repository.FoodDonationRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FoodDonationService {

    private final FoodDonationRepository repository;

    public FoodDonationService(FoodDonationRepository repository) {
        this.repository = repository;
    }

    // Register a new food donation
    public FoodDonation createDonation(FoodDonation donation) {

        if (donation.getQuantity() <= 0) {
            throw new RuntimeException("Quantity must be greater than zero");
        }

        if (donation.getExpiresAt() == null ||
            !donation.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Expiry time must be in the future");
        }

        donation.setStatus("AVAILABLE");

        return repository.save(donation);
    }

    // Get all donations
    public List<FoodDonation> getAllDonations() {
        return repository.findAll();
    }

    // Get available donations
    public List<FoodDonation> getAvailableDonations() {
        return repository.findByStatus("AVAILABLE");
    }

    // Get donation by ID
    public FoodDonation getDonationById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Food donation not found"));
    }
}
