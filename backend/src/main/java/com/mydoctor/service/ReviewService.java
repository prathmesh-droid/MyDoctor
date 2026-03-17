package com.mydoctor.service;

import com.mydoctor.dto.ReviewDTO;
import com.mydoctor.exception.BadRequestException;
import com.mydoctor.exception.DuplicateResourceException;
import com.mydoctor.exception.ResourceNotFoundException;
import com.mydoctor.model.Doctor;
import com.mydoctor.model.Patient;
import com.mydoctor.model.Review;
import com.mydoctor.repository.DoctorRepository;
import com.mydoctor.repository.PatientRepository;
import com.mydoctor.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for managing doctor reviews and auto-calculating ratings.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    /**
     * Create a review for a doctor. Updates doctor's average rating.
     */
    @Transactional
    public ReviewDTO createReview(Long userId, Long doctorId, ReviewDTO request) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        if (reviewRepository.existsByDoctorIdAndPatientId(doctorId, patient.getId())) {
            throw new DuplicateResourceException("You have already reviewed this doctor");
        }

        if (request.getRating() < 1 || request.getRating() > 5) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }

        Review review = Review.builder()
                .doctor(doctor)
                .patient(patient)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        review = reviewRepository.save(review);

        // Update doctor's average rating
        updateDoctorRating(doctor);

        log.info("Review created for doctor {}: rating={}", doctorId, request.getRating());
        return toDTO(review);
    }

    /**
     * Get reviews for a doctor with pagination.
     */
    public Page<ReviewDTO> getDoctorReviews(Long doctorId, Pageable pageable) {
        return reviewRepository.findByDoctorId(doctorId, pageable)
                .map(this::toDTO);
    }

    /**
     * Recalculate and update doctor's average rating.
     */
    private void updateDoctorRating(Doctor doctor) {
        Double avgRating = reviewRepository.findAverageRatingByDoctorId(doctor.getId());
        Integer totalRatings = reviewRepository.countByDoctorId(doctor.getId());

        doctor.setRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);
        doctor.setTotalRatings(totalRatings != null ? totalRatings : 0);
        doctorRepository.save(doctor);
    }

    private ReviewDTO toDTO(Review review) {
        return ReviewDTO.builder()
                .id(review.getId())
                .doctorId(review.getDoctor().getId())
                .patientId(review.getPatient().getId())
                .patientName(review.getPatient().getUser().getName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
