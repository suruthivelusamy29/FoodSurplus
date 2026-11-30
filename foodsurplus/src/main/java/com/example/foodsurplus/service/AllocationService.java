
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.repository.FoodDonationRepository;
import com.example.foodsurplus.repository.NGORepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AllocationService {

    private final FoodDonationRepository donationRepository;
    private final NGORepository ngoRepository;

    public AllocationService(
            FoodDonationRepository donationRepository,
            NGORepository ngoRepository) {

        this.donationRepository = donationRepository;
        this.ngoRepository = ngoRepository;
    }

    @Transactional
    public String allocateFood(Long donationId, Long ngoId, double quantity) {

        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() ->
                        new RuntimeException("Food donation not found"));

        NGO ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() ->
                        new RuntimeException("NGO not found"));

        if (quantity <= 0) {
            throw new RuntimeException(
                    "Allocation quantity must be greater than zero");
        }

        if (!"AVAILABLE".equalsIgnoreCase(donation.getStatus())) {
            throw new RuntimeException("Donation is not available");
        }

        if (donation.getExpiresAt() == null ||
                !donation.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Food donation has expired");
        }

        if (donation.getCategory() == null ||
                ngo.getPreferredCategory() == null ||
                !donation.getCategory().equalsIgnoreCase(
                        ngo.getPreferredCategory())) {
            throw new RuntimeException("Food category does not match");
        }

        if (donation.getUnit() == null ||
                ngo.getUnit() == null ||
                !donation.getUnit().equalsIgnoreCase(ngo.getUnit())) {
            throw new RuntimeException("Food quantity unit does not match");
        }

        double remainingQuantity =
                donation.getQuantity() - donation.getAllocatedQuantity();

        if (quantity > remainingQuantity) {
            throw new RuntimeException(
                    "Insufficient food quantity available");
        }

        if (quantity > ngo.getRequiredQuantity()) {
            throw new RuntimeException(
                    "Allocation exceeds NGO required quantity");
        }

        donation.setAllocatedQuantity(
                donation.getAllocatedQuantity() + quantity);

        ngo.setRequiredQuantity(
                ngo.getRequiredQuantity() - quantity);

        if (donation.getAllocatedQuantity() >= donation.getQuantity()) {
            donation.setStatus("ALLOCATED");
        }

        donationRepository.save(donation);
        ngoRepository.save(ngo);

        return "Food successfully allocated to "
                + ngo.getOrganizationName()
                + ". Allocated quantity: "
                + quantity
                + " "
                + donation.getUnit();
    }
}
