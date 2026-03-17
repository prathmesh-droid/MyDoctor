package com.mydoctor.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Hospital entity representing a medical facility.
 * Doctors can be assigned to hospitals.
 */
@Entity
@Table(name = "hospitals", indexes = {
    @Index(name = "idx_hospital_city", columnList = "city")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Hospital {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String address;

    @Column(nullable = false)
    private String city;

    @Column(name = "contact_number")
    private String contactNumber;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url")
    private String imageUrl;
}
