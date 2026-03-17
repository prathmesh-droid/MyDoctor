package com.mydoctor.controller;

import com.mydoctor.dto.*;
import com.mydoctor.model.User;
import com.mydoctor.service.AppointmentService;
import com.mydoctor.service.DoctorService;
import com.mydoctor.service.SlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * Doctor-specific endpoints for managing profile, slots, and appointments.
 */
@RestController
@RequestMapping("/doctor")
@RequiredArgsConstructor
public class DoctorProfileController {

    private final DoctorService doctorService;
    private final SlotService slotService;
    private final AppointmentService appointmentService;

    // --- Profile ---

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<DoctorDTO>> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(doctorService.getDoctorByUserId(user.getId())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<DoctorDTO>> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody UpdateDoctorRequest request) {
        DoctorDTO doctor = doctorService.getDoctorByUserId(user.getId());
        return ResponseEntity.ok(ApiResponse.success(doctorService.updateDoctor(doctor.getId(), request)));
    }

    // --- Slot Management ---

    @PostMapping("/slots")
    public ResponseEntity<ApiResponse<SlotDTO>> createSlot(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody SlotDTO request) {
        return ResponseEntity.ok(ApiResponse.success(slotService.createSlot(user.getId(), request)));
    }

    @PostMapping("/slots/batch")
    public ResponseEntity<ApiResponse<List<SlotDTO>>> createSlots(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody List<SlotDTO> requests) {
        return ResponseEntity.ok(ApiResponse.success(slotService.createSlots(user.getId(), requests)));
    }

    @PutMapping("/slots/{id}")
    public ResponseEntity<ApiResponse<SlotDTO>> updateSlot(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody SlotDTO request) {
        return ResponseEntity.ok(ApiResponse.success(slotService.updateSlot(user.getId(), id, request)));
    }

    @DeleteMapping("/slots/{id}")
    public ResponseEntity<ApiResponse<String>> deleteSlot(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        slotService.deleteSlot(user.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("Slot deleted", null));
    }

    @GetMapping("/slots")
    public ResponseEntity<ApiResponse<List<SlotDTO>>> getMySlots(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        DoctorDTO doctor = doctorService.getDoctorByUserId(user.getId());
        return ResponseEntity.ok(ApiResponse.success(slotService.getSlotsByDate(doctor.getId(), date)));
    }

    @GetMapping("/slots/range")
    public ResponseEntity<ApiResponse<List<SlotDTO>>> getMySlotsByRange(
            @AuthenticationPrincipal User user,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        DoctorDTO doctor = doctorService.getDoctorByUserId(user.getId());
        return ResponseEntity.ok(ApiResponse.success(slotService.getSlotsByDateRange(doctor.getId(), startDate, endDate)));
    }

    // --- Appointments ---

    @GetMapping("/me/appointments")
    public ResponseEntity<ApiResponse<Page<AppointmentDTO>>> getMyAppointments(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getDoctorAppointments(user.getId(), PageRequest.of(page, size))
        ));
    }

    @GetMapping("/me/appointments/today")
    public ResponseEntity<ApiResponse<List<AppointmentDTO>>> getTodayAppointments(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getDoctorAppointmentsByDate(user.getId(), LocalDate.now())
        ));
    }

    @PatchMapping("/appointments/{id}/complete")
    public ResponseEntity<ApiResponse<AppointmentDTO>> completeAppointment(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.completeAppointment(id, user.getId())
        ));
    }

    @GetMapping("/me/patients/count")
    public ResponseEntity<ApiResponse<Long>> getTotalPatients(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.success(
                appointmentService.getTotalPatientsByDoctor(user.getId())
        ));
    }
}
