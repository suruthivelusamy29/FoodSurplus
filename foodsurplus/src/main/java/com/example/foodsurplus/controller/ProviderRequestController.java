
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.FoodRequest;
import com.example.foodsurplus.service.ProviderRequestService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/provider-requests")
@CrossOrigin(origins = "http://localhost:3000")
public class ProviderRequestController {

    private final ProviderRequestService providerRequestService;

    public ProviderRequestController(
            ProviderRequestService providerRequestService) {
        this.providerRequestService = providerRequestService;
    }

    @PutMapping("/{requestId}/approve")
    public ResponseEntity<?> approveRequest(
            @PathVariable Long requestId) {

        try {
            FoodRequest request =
                    providerRequestService.approveRequest(requestId);

            return ResponseEntity.ok(request);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{requestId}/reject")
    public ResponseEntity<?> rejectRequest(
            @PathVariable Long requestId) {

        try {
            FoodRequest request =
                    providerRequestService.rejectRequest(requestId);

            return ResponseEntity.ok(request);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }
}
