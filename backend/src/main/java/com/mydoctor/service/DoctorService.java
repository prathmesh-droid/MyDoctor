package com.mydoctor.service;

import com.mydoctor.dto.*;
import com.mydoctor.exception.BadRequestException;
import com.mydoctor.exception.DuplicateResourceException;
import com.mydoctor.exception.ResourceNotFoundException;
import com.mydoctor.model.*;
import com.mydoctor.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service layer for doctor management operations.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    /**
     * Search doctors with optional filters and pagination.
     */
    public Page<DoctorDTO> searchDoctors(String specialization, String city,
                                          Long hospitalId, String name, Pageable pageable) {
        return doctorRepository.searchDoctors(specialization, city, hospitalId, name, pageable)
                .map(this::toDTO);
    }

    /**
     * Get a single doctor by ID.
     */
    public DoctorDTO getDoctorById(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
        return toDTO(doctor);
    }

    /**
     * Get doctor profile by user ID.
     */
    public DoctorDTO getDoctorByUserId(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found for user: " + userId));
        return toDTO(doctor);
    }

    /**
     * Admin creates a new doctor account.
     */
    @Transactional
    public DoctorDTO createDoctor(CreateDoctorRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already registered: " + request.getEmail());
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.DOCTOR)
                .phone(request.getPhone())
                .build();
        user = userRepository.save(user);

        Hospital hospital = null;
        if (request.getHospitalId() != null) {
            hospital = hospitalRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        }

        Doctor doctor = Doctor.builder()
                .user(user)
                .specialization(request.getSpecialization())
                .experience(request.getExperience())
                .hospital(hospital)
                .bio(request.getBio())
                .consultationFee(request.getConsultationFee() != null ? request.getConsultationFee() : 0.0)
                .build();
        doctor = doctorRepository.save(doctor);

        log.info("Doctor created: {} ({})", user.getName(), user.getEmail());
        return toDTO(doctor);
    }

    /**
     * Update doctor details (by admin or doctor themselves).
     */
    @Transactional
    public DoctorDTO updateDoctor(Long doctorId, UpdateDoctorRequest request) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        if (request.getName() != null) {
            doctor.getUser().setName(request.getName());
            userRepository.save(doctor.getUser());
        }
        if (request.getPhone() != null) {
            doctor.getUser().setPhone(request.getPhone());
            userRepository.save(doctor.getUser());
        }
        if (request.getSpecialization() != null) {
            doctor.setSpecialization(request.getSpecialization());
        }
        if (request.getExperience() != null) {
            doctor.setExperience(request.getExperience());
        }
        if (request.getBio() != null) {
            doctor.setBio(request.getBio());
        }
        if (request.getConsultationFee() != null) {
            doctor.setConsultationFee(request.getConsultationFee());
        }
        if (request.getHospitalId() != null) {
            Hospital hospital = hospitalRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
            doctor.setHospital(hospital);
        }

        doctor = doctorRepository.save(doctor);
        log.info("Doctor updated: {}", doctor.getId());
        return toDTO(doctor);
    }

    /**
     * Delete a doctor (admin only). Soft deletes the user account.
     */
    @Transactional
    public void deleteDoctor(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        doctor.getUser().setIsActive(false);
        userRepository.save(doctor.getUser());
        log.info("Doctor deactivated: {}", doctorId);
    }

    /**
     * Get all unique specializations.
     */
    public List<String> getAllSpecializations() {
        return doctorRepository.findAllSpecializations();
    }

    /**
     * Convert Doctor entity to DTO.
     */
    public DoctorDTO toDTO(Doctor doctor) {
        HospitalDTO hospitalDTO = null;
        if (doctor.getHospital() != null) {
            hospitalDTO = HospitalDTO.builder()
                    .id(doctor.getHospital().getId())
                    .name(doctor.getHospital().getName())
                    .address(doctor.getHospital().getAddress())
                    .city(doctor.getHospital().getCity())
                    .contactNumber(doctor.getHospital().getContactNumber())
                    .build();
        }

        return DoctorDTO.builder()
                .id(doctor.getId())
                .userId(doctor.getUser().getId())
                .name(doctor.getUser().getName())
                .email(doctor.getUser().getEmail())
                .phone(doctor.getUser().getPhone())
                .profileImage(doctor.getUser().getProfileImage())
                .specialization(doctor.getSpecialization())
                .experience(doctor.getExperience())
                .bio(doctor.getBio())
                .rating(doctor.getRating())
                .totalRatings(doctor.getTotalRatings())
                .consultationFee(doctor.getConsultationFee())
                .hospital(hospitalDTO)
                .build();
    }
}
