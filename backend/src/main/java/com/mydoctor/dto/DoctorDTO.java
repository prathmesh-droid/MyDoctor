package com.mydoctor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DoctorDTO {
    private Long id;
    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String profileImage;
    private String specialization;
    private Integer experience;
    private String bio;
    private Double rating;
    private Integer totalRatings;
    private Double consultationFee;
    private HospitalDTO hospital;
}
