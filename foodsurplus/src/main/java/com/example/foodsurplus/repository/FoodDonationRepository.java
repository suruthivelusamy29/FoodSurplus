
package com.example.foodsurplus.repository;

import com.example.foodsurplus.entity.FoodDonation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodDonationRepository
        extends JpaRepository<FoodDonation, Long> {

    List<FoodDonation> findByStatus(String status);

    List<FoodDonation> findByCategory(String category);

    List<FoodDonation> findByProviderName(String providerName);
}
