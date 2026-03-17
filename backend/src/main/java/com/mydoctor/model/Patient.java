package com.mydoctor.model;

import jakarta.persistence.*;
import lombok.*;

/**
 * Patient entity linked to a User account.
 * Stores demographic and medical information.
 */
@Entity
@Table(name = "patients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private Integer age;

    private String gender;

    @Column(name = "blood_group")
    private String bloodGroup;

    @Column(name = "medical_notes", columnDefinition = "TEXT")
    private String medicalNotes;

    private String address;
}
