package com.mydoctor.service;

import com.mydoctor.dto.HospitalDTO;
import com.mydoctor.exception.ResourceNotFoundException;
import com.mydoctor.model.Hospital;
import com.mydoctor.repository.HospitalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for hospital management.
 */
@Service
@RequiredArgsConstructor
public class HospitalService {

    private final HospitalRepository hospitalRepository;

    public List<HospitalDTO> getAllHospitals() {
        return hospitalRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public HospitalDTO getHospitalById(Long id) {
        Hospital hospital = hospitalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        return toDTO(hospital);
    }

    public HospitalDTO createHospital(HospitalDTO request) {
        Hospital hospital = Hospital.builder()
                .name(request.getName())
                .address(request.getAddress())
                .city(request.getCity())
                .contactNumber(request.getContactNumber())
                .description(request.getDescription())
                .build();
        hospital = hospitalRepository.save(hospital);
        return toDTO(hospital);
    }

    public HospitalDTO updateHospital(Long id, HospitalDTO request) {
        Hospital hospital = hospitalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        if (request.getName() != null) hospital.setName(request.getName());
        if (request.getAddress() != null) hospital.setAddress(request.getAddress());
        if (request.getCity() != null) hospital.setCity(request.getCity());
        if (request.getContactNumber() != null) hospital.setContactNumber(request.getContactNumber());
        if (request.getDescription() != null) hospital.setDescription(request.getDescription());

        hospital = hospitalRepository.save(hospital);
        return toDTO(hospital);
    }

    public List<String> getAllCities() {
        return hospitalRepository.findAllCities();
    }

    private HospitalDTO toDTO(Hospital hospital) {
        return HospitalDTO.builder()
                .id(hospital.getId())
                .name(hospital.getName())
                .address(hospital.getAddress())
                .city(hospital.getCity())
                .contactNumber(hospital.getContactNumber())
                .description(hospital.getDescription())
                .imageUrl(hospital.getImageUrl())
                .build();
    }
}
