
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.Delivery;
import com.example.foodsurplus.service.DeliveryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/deliveries")
@CrossOrigin(origins = "http://localhost:3000")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @PostMapping("/assign")
    public ResponseEntity<?> assignDelivery(
            @RequestBody Map<String, Long> data) {

        try {
            Delivery delivery = deliveryService.assignDelivery(
                    data.get("requestId"),
                    data.get("partnerId")
            );

            return ResponseEntity.ok(delivery);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/partner/{partnerId}")
    public ResponseEntity<List<Delivery>> getPartnerDeliveries(
            @PathVariable Long partnerId) {

        return ResponseEntity.ok(
                deliveryService.getPartnerDeliveries(partnerId));
    }

    @GetMapping("/ngo/{ngoId}")
    public ResponseEntity<List<Delivery>> getNgoDeliveries(
            @PathVariable Long ngoId) {

        return ResponseEntity.ok(
                deliveryService.getNgoDeliveries(ngoId));
    }
}
