
package com.example.foodsurplus.repository;

import com.example.foodsurplus.entity.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    List<Delivery> findByDeliveryPartnerId(Long deliveryPartnerId);

    List<Delivery> findByNgoId(Long ngoId);

    Delivery findByRequestId(Long requestId);

    List<Delivery> findByStatus(String status);

    List<Delivery> findByDeliveryPartnerIdAndStatus(Long deliveryPartnerId, String status);
}
