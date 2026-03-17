package com.mydoctor.controller;

import com.mydoctor.dto.*;
import com.mydoctor.model.AppointmentStatus;
import com.mydoctor.model.User;
import com.mydoctor.service.AppointmentService;
import com.mydoctor.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Patient-specific endpoints for booking, managing appointments, and writing reviews.
 */
@RestController
@RequestMapping("/patients")
@RequiredArgsConstructor
public class PatientController {

    private final AppointmentService appointmentService;
    private final ReviewService reviewService;

    // --- Appointments ---

    @PostMapping("/appointments")
    public ResponseEntity<ApiResponse<AppointmentDTO>> bookAppointment(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody BookAppointmentRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Appointment booked",
                appointmentService.bookAppointment(user.getId(), request)));
    }

    @GetMapping("/me/appointments")
    public ResponseEntity<ApiResponse<Page<AppointmentDTO>>> getMyAppointments(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        AppointmentStatus appointmentStatus = null;
        if (status != null && !status.isEmpty()) {
            appointmentStatus = AppointmentStatus.valueOf(status.toUpperCase());
        }

        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getPatientAppointments(user.getId(), appointmentStatus, PageRequest.of(page, size))
        ));
    }

    @PatchMapping("/appointments/{id}/reschedule")
    public ResponseEntity<ApiResponse<AppointmentDTO>> rescheduleAppointment(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody RescheduleRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Appointment rescheduled",
                appointmentService.rescheduleAppointment(id, user.getId(), request)));
    }

    @PatchMapping("/appointments/{id}/cancel")
    public ResponseEntity<ApiResponse<AppointmentDTO>> cancelAppointment(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestParam(required = false) String reason) {
        return ResponseEntity.ok(ApiResponse.success("Appointment cancelled",
                appointmentService.cancelAppointment(id, user.getId(), reason)));
    }

    // --- Reviews ---

    @PostMapping("/reviews/{doctorId}")
    public ResponseEntity<ApiResponse<ReviewDTO>> createReview(
            @AuthenticationPrincipal User user,
            @PathVariable Long doctorId,
            @Valid @RequestBody ReviewDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Review submitted",
                reviewService.createReview(user.getId(), doctorId, request)));
    }
}
