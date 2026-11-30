
package com.example.foodsurplus.controller;

import com.example.foodsurplus.service.MatchingService;
import com.example.foodsurplus.service.MatchingService.MatchResult;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matching")
@CrossOrigin(origins = "http://localhost:5173")
public class MatchingController {

    private final MatchingService matchingService;

    public MatchingController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    @GetMapping("/donation/{donationId}")
    public List<MatchResult> findMatchingNGOs(
            @PathVariable Long donationId) {

        return matchingService.findMatchingNGOs(donationId);
    }
}
