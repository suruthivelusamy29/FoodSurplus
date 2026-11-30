
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.FoodRequest;
import com.example.foodsurplus.service.FoodRequestService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = "http://localhost:3000")
public class FoodRequestController {

    private final FoodRequestService requestService;

    public FoodRequestController(FoodRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    public ResponseEntity<?> createRequest(
            @RequestBody Map<String, Object> requestData) {

        try {
            Long donationId = Long.valueOf(
                    requestData.get("donationId").toString());

            Long ngoId = Long.valueOf(
                    requestData.get("ngoId").toString());

            double quantity = Double.parseDouble(
                    requestData.get("quantity").toString());

            FoodRequest request = requestService.createRequest(
                    donationId, ngoId, quantity);

            return ResponseEntity.status(HttpStatus.CREATED).body(request);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/ngo/{ngoId}")
    public ResponseEntity<List<FoodRequest>> getNgoRequests(
            @PathVariable Long ngoId) {

        return ResponseEntity.ok(
                requestService.getRequestsByNgo(ngoId));
    }

    @GetMapping("/donation/{donationId}")
    public ResponseEntity<List<FoodRequest>> getDonationRequests(
            @PathVariable Long donationId) {

        return ResponseEntity.ok(
                requestService.getRequestsByDonation(donationId));
    }
}
