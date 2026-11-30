
package com.example.foodsurplus.service;

import com.example.foodsurplus.entity.Delivery;
import com.example.foodsurplus.entity.FoodDonation;
import com.example.foodsurplus.entity.FoodRequest;
import com.example.foodsurplus.entity.NGO;
import com.example.foodsurplus.entity.User;

import com.example.foodsurplus.repository.DeliveryRepository;
import com.example.foodsurplus.repository.FoodRequestRepository;
import com.example.foodsurplus.repository.FoodDonationRepository;
import com.example.foodsurplus.repository.NGORepository;
import com.example.foodsurplus.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final FoodRequestRepository requestRepository;
    private final FoodDonationRepository donationRepository;
    private final NGORepository ngoRepository;
    private final UserRepository userRepository;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            FoodRequestRepository requestRepository,
            FoodDonationRepository donationRepository,
            NGORepository ngoRepository,
            UserRepository userRepository) {

        this.deliveryRepository = deliveryRepository;
        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.ngoRepository = ngoRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Delivery assignDelivery(Long requestId, Long partnerId) {

        FoodRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!"APPROVED".equals(request.getStatus())) {
            throw new RuntimeException("Only approved requests can be assigned");
        }

        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new RuntimeException("Delivery partner not found"));

        if (!"DELIVERY_PARTNER".equalsIgnoreCase(partner.getRole())) {
            throw new RuntimeException("User is not a delivery partner");
        }

        if (deliveryRepository.findByRequestId(requestId) != null) {
            throw new RuntimeException("Delivery already assigned");
        }

        FoodDonation donation = donationRepository.findById(request.getDonationId())
                .orElseThrow(() -> new RuntimeException("Donation not found"));

        NGO ngo = ngoRepository.findById(request.getNgoId())
                .orElseThrow(() -> new RuntimeException("NGO not found"));

        Delivery delivery = new Delivery();
        delivery.setRequestId(requestId);
        delivery.setDonationId(request.getDonationId());
        delivery.setNgoId(request.getNgoId());
        delivery.setDeliveryPartnerId(partnerId);
        delivery.setPickupAddress(donation.getPickupAddress());
        delivery.setDeliveryAddress(ngo.getAddress());
        delivery.setStatus("ASSIGNED");
        delivery.setAssignedAt(LocalDateTime.now());

        request.setStatus("ASSIGNED");
        requestRepository.save(request);

        return deliveryRepository.save(delivery);
    }

    public List<Delivery> getPartnerDeliveries(Long partnerId) {
        return deliveryRepository.findByDeliveryPartnerId(partnerId);
    }

    public List<Delivery> getNgoDeliveries(Long ngoId) {
        return deliveryRepository.findByNgoId(ngoId);
    }

    @Transactional
    public Delivery updateDeliveryStatus(Long deliveryId, String newStatus) {

        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new RuntimeException("Delivery not found"));

        String currentStatus = delivery.getStatus();

        boolean valid =
                ("ASSIGNED".equals(currentStatus) && "PICKED_UP".equals(newStatus)) ||
                ("PICKED_UP".equals(currentStatus) && "IN_TRANSIT".equals(newStatus)) ||
                ("IN_TRANSIT".equals(currentStatus) && "DELIVERED".equals(newStatus));

        if (!valid) {
            throw new RuntimeException("Invalid delivery status update");
        }

        delivery.setStatus(newStatus);

        if ("DELIVERED".equals(newStatus)) {
            delivery.setDeliveredAt(LocalDateTime.now());
        }

        return deliveryRepository.save(delivery);
    }

    @Transactional
    public Delivery confirmReceipt(Long deliveryId, Long ngoId) {

        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new RuntimeException("Delivery not found"));

        if (!delivery.getNgoId().equals(ngoId)) {
            throw new RuntimeException("This delivery does not belong to this NGO");
        }

        if (!"DELIVERED".equals(delivery.getStatus())) {
            throw new RuntimeException("Food has not been delivered yet");
        }

        if (delivery.isReceiptConfirmed()) {
            throw new RuntimeException("Receipt already confirmed");
        }

        delivery.setReceiptConfirmed(true);

        return deliveryRepository.save(delivery);
    }
}
