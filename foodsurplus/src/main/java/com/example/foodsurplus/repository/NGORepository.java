
package com.example.foodsurplus.repository;

import com.example.foodsurplus.entity.NGO;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NGORepository extends JpaRepository<NGO, Long> {

    List<NGO> findByPreferredCategory(String preferredCategory);

    List<NGO> findByOrganizationNameContainingIgnoreCase(
            String organizationName);

    List<NGO> findByRequiredQuantityGreaterThan(double quantity);
}
