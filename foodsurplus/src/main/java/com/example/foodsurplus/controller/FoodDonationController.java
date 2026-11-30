
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.service.FoodDonationService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donations")
@CrossOrigin(origins = "http://localhost:3003")
public class FoodDonationController {

    private final FoodDonationService service;

    public FoodDonationController(FoodDonationService service) {
        this.service = service;
    }

    // Register food donation
    @PostMapping
    public FoodDonation createDonation(@RequestBody FoodDonation donation) {
        return service.createDonation(donation);
    }

    // Get all donations
    @GetMapping
    public List<FoodDonation> getAllDonations() {
        return service.getAllDonations();
    }

    // Get available donations
    @GetMapping("/available")
    public List<FoodDonation> getAvailableDonations() {
        return service.getAvailableDonations();
    }

    // Get donation by ID
    @GetMapping("/{id}")
    public FoodDonation getDonationById(@PathVariable Long id) {
        return service.getDonationById(id);
    }
}
