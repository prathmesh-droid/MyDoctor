package com.mydoctor.repository;

import com.mydoctor.model.Doctor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUserId(Long userId);

    @Query("SELECT d FROM Doctor d JOIN d.user u WHERE u.isActive = true " +
           "AND (:specialization IS NULL OR d.specialization = :specialization) " +
           "AND (:city IS NULL OR d.hospital.city = :city) " +
           "AND (:hospitalId IS NULL OR d.hospital.id = :hospitalId) " +
           "AND (:name IS NULL OR LOWER(u.name) LIKE LOWER(CONCAT('%', :name, '%')))")
    Page<Doctor> searchDoctors(
        @Param("specialization") String specialization,
        @Param("city") String city,
        @Param("hospitalId") Long hospitalId,
        @Param("name") String name,
        Pageable pageable
    );

    @Query("SELECT DISTINCT d.specialization FROM Doctor d")
    java.util.List<String> findAllSpecializations();
}
