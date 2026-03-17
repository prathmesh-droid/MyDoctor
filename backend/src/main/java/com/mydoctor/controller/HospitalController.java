package com.mydoctor.controller;

import com.mydoctor.dto.ApiResponse;
import com.mydoctor.dto.HospitalDTO;
import com.mydoctor.service.HospitalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Public endpoints for viewing hospitals.
 */
@RestController
@RequestMapping("/hospitals")
@RequiredArgsConstructor
public class HospitalController {

    private final HospitalService hospitalService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<HospitalDTO>>> getAllHospitals() {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getAllHospitals()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HospitalDTO>> getHospitalById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getHospitalById(id)));
    }

    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<List<String>>> getCities() {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getAllCities()));
    }
}
