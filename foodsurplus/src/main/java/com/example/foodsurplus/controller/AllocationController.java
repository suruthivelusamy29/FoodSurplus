
package com.example.foodsurplus.controller;

import com.example.foodsurplus.service.AllocationService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/allocations")
@CrossOrigin(origins = "http://localhost:5173")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(AllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @PostMapping
    public String allocateFood(@RequestBody AllocationRequest request) {

        return allocationService.allocateFood(
                request.getDonationId(),
                request.getNgoId(),
                request.getQuantity()
        );
    }

    // Request data class
    public static class AllocationRequest {

        private Long donationId;
        private Long ngoId;
        private double quantity;

        public Long getDonationId() {
            return donationId;
        }

        public void setDonationId(Long donationId) {
            this.donationId = donationId;
        }

        public Long getNgoId() {
            return ngoId;
        }

        public void setNgoId(Long ngoId) {
            this.ngoId = ngoId;
        }

        public double getQuantity() {
            return quantity;
        }

        public void setQuantity(double quantity) {
            this.quantity = quantity;
        }
    }
}
