package com.mydoctor.controller;

import com.mydoctor.dto.*;
import com.mydoctor.service.AdminService;
import com.mydoctor.service.DoctorService;
import com.mydoctor.service.HospitalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Admin endpoints for managing doctors, hospitals, and viewing analytics.
 */
@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final DoctorService doctorService;
    private final HospitalService hospitalService;

    // --- Analytics ---

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<DashboardAnalytics>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAnalytics()));
    }

    // --- Doctor Management ---

    @GetMapping("/doctors")
    public ResponseEntity<ApiResponse<Page<DoctorDTO>>> getAllDoctors(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(
                doctorService.searchDoctors(null, null, null, null, PageRequest.of(page, size))
        ));
    }

    @PostMapping("/doctors")
    public ResponseEntity<ApiResponse<DoctorDTO>> createDoctor(
            @Valid @RequestBody CreateDoctorRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Doctor created",
                doctorService.createDoctor(request)));
    }

    @PutMapping("/doctors/{id}")
    public ResponseEntity<ApiResponse<DoctorDTO>> updateDoctor(
            @PathVariable Long id,
            @RequestBody UpdateDoctorRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Doctor updated",
                doctorService.updateDoctor(id, request)));
    }

    @DeleteMapping("/doctors/{id}")
    public ResponseEntity<ApiResponse<String>> deleteDoctor(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        return ResponseEntity.ok(ApiResponse.success("Doctor removed", null));
    }

    // --- Hospital Management ---

    @GetMapping("/hospitals")
    public ResponseEntity<ApiResponse<List<HospitalDTO>>> getAllHospitals() {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getAllHospitals()));
    }

    @PostMapping("/hospitals")
    public ResponseEntity<ApiResponse<HospitalDTO>> createHospital(
            @Valid @RequestBody HospitalDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Hospital created",
                hospitalService.createHospital(request)));
    }

    @PutMapping("/hospitals/{id}")
    public ResponseEntity<ApiResponse<HospitalDTO>> updateHospital(
            @PathVariable Long id,
            @RequestBody HospitalDTO request) {
        return ResponseEntity.ok(ApiResponse.success("Hospital updated",
                hospitalService.updateHospital(id, request)));
    }
}
