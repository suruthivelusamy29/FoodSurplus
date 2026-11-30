
package com.example.foodsurplus.controller;

import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.service.NGOService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ngos")
@CrossOrigin(origins = "http://localhost:5173")
public class NGOController {

    private final NGOService service;

    public NGOController(NGOService service) {
        this.service = service;
    }

    // Register NGO
    @PostMapping
    public NGO registerNGO(@RequestBody NGO ngo) {
        return service.registerNGO(ngo);
    }

    // Get all NGOs
    @GetMapping
    public List<NGO> getAllNGOs() {
        return service.getAllNGOs();
    }

    // Get NGO by ID
    @GetMapping("/{id}")
    public NGO getNGOById(@PathVariable Long id) {
        return service.getNGOById(id);
    }

    // Get NGOs by preferred food category
    @GetMapping("/category/{category}")
    public List<NGO> getNGOsByCategory(
            @PathVariable String category) {
        return service.getNGOsByCategory(category);
    }
}
