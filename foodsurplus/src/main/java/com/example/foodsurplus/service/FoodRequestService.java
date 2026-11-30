
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.entity.FoodRequest;
import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.repository.FoodDonationRepository;
import com.example.foodsurplus.repository.FoodRequestRepository;
import com.example.foodsurplus.repository.NGORepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class FoodRequestService {

    private final FoodRequestRepository requestRepository;
    private final FoodDonationRepository donationRepository;
    private final NGORepository ngoRepository;

    public FoodRequestService(
            FoodRequestRepository requestRepository,
            FoodDonationRepository donationRepository,
            NGORepository ngoRepository) {

        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.ngoRepository = ngoRepository;
    }

    @Transactional
    public FoodRequest createRequest(
            Long donationId,
            Long ngoId,
            double quantity) {

        // Find donation
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() ->
                        new RuntimeException("Food donation not found"));

        // Find NGO
        NGO ngo = ngoRepository.findById(ngoId)
                .orElseThrow(() ->
                        new RuntimeException("NGO not found"));

        // Validate quantity
        if (quantity <= 0) {
            throw new RuntimeException(
                    "Quantity must be greater than zero");
        }

        // Check availability
        if (!"AVAILABLE".equalsIgnoreCase(donation.getStatus())) {
            throw new RuntimeException("Food is not available");
        }

        // Check expiry
        if (donation.getExpiresAt() == null ||
                !donation.getExpiresAt().isAfter(LocalDateTime.now())) {

            throw new RuntimeException(
                    "Food donation has expired");
        }

        // Calculate remaining donation quantity
        double remainingFood =
                donation.getQuantity() - donation.getAllocatedQuantity();

        if (quantity > remainingFood) {
            throw new RuntimeException(
                    "Requested quantity exceeds available food");
        }

        // Ensure donation has a valid unit
        if (donation.getUnit() == null ||
                donation.getUnit().trim().isEmpty()) {

            throw new RuntimeException(
                    "Food donation measurement unit is missing");
        }

        /*
         * NGO registration category, preferred unit and
         * registered requirement quantity are not used
         * to restrict individual donation requests.
         *
         * Each request uses the donation's own unit.
         */

        // Create request
        FoodRequest request = new FoodRequest();

        request.setDonationId(donationId);
        request.setNgoId(ngoId);
        request.setRequestedQuantity(quantity);
        request.setUnit(donation.getUnit());
        request.setStatus("PENDING");
        request.setRequestedAt(LocalDateTime.now());

        return requestRepository.save(request);
    }

    // Get requests by NGO
    public List<FoodRequest> getRequestsByNgo(Long ngoId) {
        return requestRepository.findByNgoId(ngoId);
    }

    // Get requests by donation
    public List<FoodRequest> getRequestsByDonation(Long donationId) {
        return requestRepository.findByDonationId(donationId);
    }
}
