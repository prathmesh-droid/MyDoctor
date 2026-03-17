package com.mydoctor.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Doctor entity linked to a User account.
 * Contains professional details like specialization, experience, and hospital assignment.
 */
@Entity
@Table(name = "doctors", indexes = {
    @Index(name = "idx_doctor_specialization", columnList = "specialization"),
    @Index(name = "idx_doctor_rating", columnList = "rating")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private String specialization;

    private Integer experience;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "hospital_id")
    private Hospital hospital;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Builder.Default
    private Double rating = 0.0;

    @Builder.Default
    @Column(name = "total_ratings")
    private Integer totalRatings = 0;

    @Builder.Default
    @Column(name = "consultation_fee")
    private Double consultationFee = 0.0;
}
