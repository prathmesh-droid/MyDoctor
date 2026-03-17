package com.mydoctor.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateDoctorRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private String phone;

    @NotBlank(message = "Specialization is required")
    private String specialization;

    private Integer experience;
    private Long hospitalId;
    private String bio;
    private Double consultationFee;
}
