package com.mydoctor.dto;

import lombok.Data;

@Data
public class UpdateDoctorRequest {
    private String name;
    private String phone;
    private String specialization;
    private Integer experience;
    private Long hospitalId;
    private String bio;
    private Double consultationFee;
}
