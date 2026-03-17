package com.mydoctor.repository;

import com.mydoctor.model.AppointmentSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentSlotRepository extends JpaRepository<AppointmentSlot, Long> {

    List<AppointmentSlot> findByDoctorIdAndDateAndIsBookedFalse(Long doctorId, LocalDate date);

    List<AppointmentSlot> findByDoctorIdAndDateBetween(Long doctorId, LocalDate startDate, LocalDate endDate);

    List<AppointmentSlot> findByDoctorIdAndDate(Long doctorId, LocalDate date);

    /**
     * Pessimistic lock to prevent double-booking of slots.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM AppointmentSlot s WHERE s.id = :id")
    Optional<AppointmentSlot> findByIdWithLock(@Param("id") Long id);
}
