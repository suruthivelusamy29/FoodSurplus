
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.repository.FoodDonationRepository;

import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
@CrossOrigin(origins = "http://localhost:5173")
public class DonationStatusController {

    private final FoodDonationRepository donationRepository;

    public DonationStatusController(
            FoodDonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

    @GetMapping("/{id}/status")
    public Map<String, Object> getDonationStatus(@PathVariable Long id) {

        FoodDonation donation = donationRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Donation not found"));

        double remainingQuantity =
                donation.getQuantity() - donation.getAllocatedQuantity();

        Map<String, Object> response = new HashMap<>();

        response.put("donationId", donation.getId());
        response.put("foodName", donation.getFoodName());
        response.put("totalQuantity", donation.getQuantity());
        response.put("allocatedQuantity", donation.getAllocatedQuantity());
        response.put("remainingQuantity", remainingQuantity);
        response.put("unit", donation.getUnit());
        response.put("status", donation.getStatus());

        return response;
    }
}
