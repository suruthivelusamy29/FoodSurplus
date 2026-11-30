
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.repository.FoodDonationRepository;
import com.example.foodsurplus.repository.NGORepository;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class MatchingService {

    private final FoodDonationRepository donationRepository;
    private final NGORepository ngoRepository;

    public MatchingService(
            FoodDonationRepository donationRepository,
            NGORepository ngoRepository) {

        this.donationRepository = donationRepository;
        this.ngoRepository = ngoRepository;
    }

    public List<MatchResult> findMatchingNGOs(Long donationId) {

        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() ->
                        new RuntimeException("Food donation not found"));

        if (!"AVAILABLE".equalsIgnoreCase(donation.getStatus())) {
            throw new RuntimeException("Donation is not available");
        }

        if (donation.getExpiresAt() == null ||
                !donation.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new RuntimeException("Food donation has expired");
        }

        double remainingQuantity =
                donation.getQuantity() - donation.getAllocatedQuantity();

        if (remainingQuantity <= 0) {
            throw new RuntimeException("No food quantity remaining");
        }

        List<NGO> ngos = ngoRepository.findAll();

        List<MatchResult> results = new ArrayList<>();

        for (NGO ngo : ngos) {

            // Match food category
            if (ngo.getPreferredCategory() == null ||
                    !ngo.getPreferredCategory().equalsIgnoreCase(
                            donation.getCategory())) {
                continue;
            }

            // Match measurement unit
            if (ngo.getUnit() == null ||
                    !ngo.getUnit().equalsIgnoreCase(donation.getUnit())) {
                continue;
            }

            if (ngo.getRequiredQuantity() <= 0) {
                continue;
            }

            double allocatedAmount = Math.min(
                    remainingQuantity,
                    ngo.getRequiredQuantity()
            );

            double quantityScore =
                    (allocatedAmount / ngo.getRequiredQuantity()) * 100;

            double distance = calculateDistance(
                    donation.getLatitude(),
                    donation.getLongitude(),
                    ngo.getLatitude(),
                    ngo.getLongitude()
            );

            double distanceScore = calculateDistanceScore(distance);

            double urgencyScore = calculateUrgencyScore(
                    donation.getExpiresAt()
            );

            double totalScore =
                    (quantityScore * 0.40) +
                    (distanceScore * 0.35) +
                    (urgencyScore * 0.25);

            MatchResult result = new MatchResult();

            result.setNgoId(ngo.getId());
            result.setOrganizationName(ngo.getOrganizationName());
            result.setRequiredQuantity(ngo.getRequiredQuantity());
            result.setSuggestedQuantity(allocatedAmount);
            result.setDistanceKm(distance);
            result.setQuantityScore(quantityScore);
            result.setDistanceScore(distanceScore);
            result.setUrgencyScore(urgencyScore);
            result.setTotalScore(totalScore);

            results.add(result);
        }

        // Highest matching score comes first
        results.sort(
                Comparator.comparingDouble(MatchResult::getTotalScore)
                        .reversed()
        );

        return results;
    }

    // Calculate distance using the Haversine formula
    private double calculateDistance(
            Double lat1, Double lon1,
            Double lat2, Double lon2) {

        if (lat1 == null || lon1 == null ||
                lat2 == null || lon2 == null) {
            return -1;
        }

        final int EARTH_RADIUS_KM = 6371;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a =
                Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2)
                * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
        );

        return EARTH_RADIUS_KM * c;
    }

    // Convert distance into a score
    private double calculateDistanceScore(double distance) {

        if (distance < 0) return 0;
        if (distance <= 2) return 100;
        if (distance <= 5) return 80;
        if (distance <= 10) return 60;
        if (distance <= 25) return 40;

        return 20;
    }

    // Calculate urgency based on remaining expiry time
    private double calculateUrgencyScore(LocalDateTime expiresAt) {

        long hoursRemaining =
                java.time.Duration.between(
                        LocalDateTime.now(),
                        expiresAt
                ).toHours();

        if (hoursRemaining <= 2) return 100;
        if (hoursRemaining <= 6) return 80;
        if (hoursRemaining <= 12) return 60;
        if (hoursRemaining <= 24) return 40;

        return 20;
    }

    // Result returned for each matching NGO
    public static class MatchResult {

        private Long ngoId;
        private String organizationName;

        private double requiredQuantity;
        private double suggestedQuantity;

        private double distanceKm;

        private double quantityScore;
        private double distanceScore;
        private double urgencyScore;
        private double totalScore;

        public Long getNgoId() {
            return ngoId;
        }

        public void setNgoId(Long ngoId) {
            this.ngoId = ngoId;
        }

        public String getOrganizationName() {
            return organizationName;
        }

        public void setOrganizationName(String organizationName) {
            this.organizationName = organizationName;
        }

        public double getRequiredQuantity() {
            return requiredQuantity;
        }

        public void setRequiredQuantity(double requiredQuantity) {
            this.requiredQuantity = requiredQuantity;
        }

        public double getSuggestedQuantity() {
            return suggestedQuantity;
        }

        public void setSuggestedQuantity(double suggestedQuantity) {
            this.suggestedQuantity = suggestedQuantity;
        }

        public double getDistanceKm() {
            return distanceKm;
        }

        public void setDistanceKm(double distanceKm) {
            this.distanceKm = distanceKm;
        }

        public double getQuantityScore() {
            return quantityScore;
        }

        public void setQuantityScore(double quantityScore) {
            this.quantityScore = quantityScore;
        }

        public double getDistanceScore() {
            return distanceScore;
        }

        public void setDistanceScore(double distanceScore) {
            this.distanceScore = distanceScore;
        }

        public double getUrgencyScore() {
            return urgencyScore;
        }

        public void setUrgencyScore(double urgencyScore) {
            this.urgencyScore = urgencyScore;
        }

        public double getTotalScore() {
            return totalScore;
        }

        public void setTotalScore(double totalScore) {
            this.totalScore = totalScore;
        }
    }
}
