package com.mydoctor.service;

import com.mydoctor.dto.AppointmentDTO;
import com.mydoctor.dto.BookAppointmentRequest;
import com.mydoctor.dto.RescheduleRequest;
import com.mydoctor.exception.BadRequestException;
import com.mydoctor.exception.ResourceNotFoundException;
import com.mydoctor.model.*;
import com.mydoctor.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for appointment booking, rescheduling, and cancellation.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentSlotRepository slotRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    /**
     * Book a new appointment. Uses pessimistic locking to prevent double-booking.
     */
    @Transactional
    public AppointmentDTO bookAppointment(Long userId, BookAppointmentRequest request) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        // Pessimistic lock on slot to prevent race conditions
        AppointmentSlot slot = slotRepository.findByIdWithLock(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (slot.getIsBooked()) {
            throw new BadRequestException("This slot is no longer available");
        }

        if (!slot.getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("Slot does not belong to the selected doctor");
        }

        if (slot.getDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot book appointments in the past");
        }

        // Mark slot as booked
        slot.setIsBooked(true);
        slotRepository.save(slot);

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .slot(slot)
                .status(AppointmentStatus.BOOKED)
                .notes(request.getNotes())
                .build();

        appointment = appointmentRepository.save(appointment);
        log.info("Appointment booked: patient={}, doctor={}, slot={}", patient.getId(), doctor.getId(), slot.getId());

        return toDTO(appointment);
    }

    /**
     * Reschedule an appointment to a new slot.
     */
    @Transactional
    public AppointmentDTO rescheduleAppointment(Long appointmentId, Long userId, RescheduleRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        // Verify the patient owns this appointment
        if (!appointment.getPatient().getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only reschedule your own appointments");
        }

        if (appointment.getStatus() != AppointmentStatus.BOOKED) {
            throw new BadRequestException("Only booked appointments can be rescheduled");
        }

        // Free the old slot
        AppointmentSlot oldSlot = appointment.getSlot();
        oldSlot.setIsBooked(false);
        slotRepository.save(oldSlot);

        // Lock and book the new slot
        AppointmentSlot newSlot = slotRepository.findByIdWithLock(request.getNewSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("New slot not found"));

        if (newSlot.getIsBooked()) {
            throw new BadRequestException("The new slot is no longer available");
        }

        if (!newSlot.getDoctor().getId().equals(appointment.getDoctor().getId())) {
            throw new BadRequestException("New slot must belong to the same doctor");
        }

        newSlot.setIsBooked(true);
        slotRepository.save(newSlot);

        appointment.setSlot(newSlot);
        appointment.setStatus(AppointmentStatus.RESCHEDULED);
        appointment = appointmentRepository.save(appointment);

        log.info("Appointment rescheduled: {} -> slot {}", appointmentId, newSlot.getId());
        return toDTO(appointment);
    }

    /**
     * Cancel an appointment.
     */
    @Transactional
    public AppointmentDTO cancelAppointment(Long appointmentId, Long userId, String reason) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        // Verify the patient owns this appointment
        if (!appointment.getPatient().getUser().getId().equals(userId)) {
            throw new BadRequestException("You can only cancel your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Appointment is already cancelled");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel a completed appointment");
        }

        // Free the slot
        AppointmentSlot slot = appointment.getSlot();
        slot.setIsBooked(false);
        slotRepository.save(slot);

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancellationReason(reason);
        appointment = appointmentRepository.save(appointment);

        log.info("Appointment cancelled: {}", appointmentId);
        return toDTO(appointment);
    }

    /**
     * Get appointments for a patient with optional status filter.
     */
    public Page<AppointmentDTO> getPatientAppointments(Long userId, AppointmentStatus status, Pageable pageable) {
        Patient patient = patientRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient profile not found"));

        Page<Appointment> appointments;
        if (status != null) {
            appointments = appointmentRepository.findByPatientIdAndStatus(patient.getId(), status, pageable);
        } else {
            appointments = appointmentRepository.findByPatientId(patient.getId(), pageable);
        }
        return appointments.map(this::toDTO);
    }

    /**
     * Get appointments for a doctor.
     */
    public Page<AppointmentDTO> getDoctorAppointments(Long userId, Pageable pageable) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        return appointmentRepository.findByDoctorId(doctor.getId(), pageable)
                .map(this::toDTO);
    }

    /**
     * Get doctor's appointments for a specific date.
     */
    public List<AppointmentDTO> getDoctorAppointmentsByDate(Long userId, LocalDate date) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        return appointmentRepository.findByDoctorIdAndDate(doctor.getId(), date)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get appointments count for analytics.
     */
    public long getTotalPatientsByDoctor(Long userId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));
        return appointmentRepository.countDistinctPatientsByDoctorId(doctor.getId());
    }

    /**
     * Complete an appointment (doctor action).
     */
    @Transactional
    public AppointmentDTO completeAppointment(Long appointmentId, Long userId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getUser().getId().equals(userId)) {
            throw new BadRequestException("Only the assigned doctor can complete this appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.BOOKED &&
            appointment.getStatus() != AppointmentStatus.RESCHEDULED) {
            throw new BadRequestException("Only booked/rescheduled appointments can be completed");
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment = appointmentRepository.save(appointment);

        log.info("Appointment completed: {}", appointmentId);
        return toDTO(appointment);
    }

    private AppointmentDTO toDTO(Appointment appointment) {
        return AppointmentDTO.builder()
                .id(appointment.getId())
                .patientId(appointment.getPatient().getId())
                .patientName(appointment.getPatient().getUser().getName())
                .doctorId(appointment.getDoctor().getId())
                .doctorName(appointment.getDoctor().getUser().getName())
                .specialization(appointment.getDoctor().getSpecialization())
                .hospitalName(appointment.getDoctor().getHospital() != null ?
                        appointment.getDoctor().getHospital().getName() : null)
                .slotId(appointment.getSlot().getId())
                .date(appointment.getSlot().getDate())
                .startTime(appointment.getSlot().getStartTime())
                .endTime(appointment.getSlot().getEndTime())
                .status(appointment.getStatus().name())
                .notes(appointment.getNotes())
                .cancellationReason(appointment.getCancellationReason())
                .createdAt(appointment.getCreatedAt())
                .build();
    }
}
