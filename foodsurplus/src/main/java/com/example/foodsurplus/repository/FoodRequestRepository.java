
package com.example.foodsurplus.repository;

import com.example.foodsurplus.entity.FoodRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodRequestRepository extends JpaRepository<FoodRequest, Long> {

    List<FoodRequest> findByNgoId(Long ngoId);

    List<FoodRequest> findByDonationId(Long donationId);

    List<FoodRequest> findByStatus(String status);

    List<FoodRequest> findByDonationIdAndStatus(Long donationId, String status);
    java.util.Optional<FoodRequest> findById(Long id);
    List<FoodRequest> findByNgoIdAndStatus(Long ngoId, String status);
}
