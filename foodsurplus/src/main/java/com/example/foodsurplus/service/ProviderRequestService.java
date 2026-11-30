
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.entity.FoodRequest;
import com.example.foodsurplus.repository.FoodDonationRepository;
import com.example.foodsurplus.repository.FoodRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ProviderRequestService {

    private final FoodRequestRepository requestRepository;
    private final FoodDonationRepository donationRepository;

    public ProviderRequestService(
            FoodRequestRepository requestRepository,
            FoodDonationRepository donationRepository) {

        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
    }

    @Transactional
    public FoodRequest approveRequest(Long requestId) {

        // Find request
        FoodRequest request = requestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Food request not found"));

        // Only pending requests can be approved
        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "Only pending requests can be approved");
        }

        // Find donation
        FoodDonation donation = donationRepository
                .findById(request.getDonationId())
                .orElseThrow(() ->
                        new RuntimeException("Food donation not found"));

        // Check donation availability
        if (!"AVAILABLE".equalsIgnoreCase(donation.getStatus())) {
            throw new RuntimeException(
                    "This food donation is no longer available");
        }

        // Check expiry
        if (donation.getExpiresAt() == null ||
                !donation.getExpiresAt().isAfter(LocalDateTime.now())) {

            throw new RuntimeException(
                    "Food donation has expired");
        }

        // Calculate remaining quantity
        double remainingFood =
                donation.getQuantity() - donation.getAllocatedQuantity();

        if (request.getRequestedQuantity() <= 0 ||
                request.getRequestedQuantity() > remainingFood) {

            throw new RuntimeException(
                    "Not enough food quantity available to approve this request");
        }

        // Allocate requested quantity
        double newAllocatedQuantity =
                donation.getAllocatedQuantity()
                        + request.getRequestedQuantity();

        donation.setAllocatedQuantity(newAllocatedQuantity);

        // Update donation status if fully allocated
        if (newAllocatedQuantity >= donation.getQuantity()) {
            donation.setStatus("ALLOCATED");
        }

        // Save donation allocation
        donationRepository.save(donation);

        // Approve request
        request.setStatus("APPROVED");

        return requestRepository.save(request);
    }

    @Transactional
    public FoodRequest rejectRequest(Long requestId) {

        FoodRequest request = requestRepository.findById(requestId)
                .orElseThrow(() ->
                        new RuntimeException("Food request not found"));

        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new RuntimeException(
                    "Only pending requests can be rejected");
        }

        request.setStatus("REJECTED");

        return requestRepository.save(request);
    }
}
