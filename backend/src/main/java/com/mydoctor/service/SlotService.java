package com.mydoctor.service;

import com.mydoctor.dto.SlotDTO;
import com.mydoctor.exception.BadRequestException;
import com.mydoctor.exception.ResourceNotFoundException;
import com.mydoctor.model.AppointmentSlot;
import com.mydoctor.model.Doctor;
import com.mydoctor.repository.AppointmentSlotRepository;
import com.mydoctor.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing doctor appointment slots.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SlotService {

    private final AppointmentSlotRepository slotRepository;
    private final DoctorRepository doctorRepository;

    /**
     * Create a new appointment slot for a doctor.
     */
    @Transactional
    public SlotDTO createSlot(Long userId, SlotDTO request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        if (request.getStartTime().isAfter(request.getEndTime()) ||
            request.getStartTime().equals(request.getEndTime())) {
            throw new BadRequestException("Start time must be before end time");
        }

        if (request.getDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot create slots for past dates");
        }

        AppointmentSlot slot = AppointmentSlot.builder()
                .doctor(doctor)
                .date(request.getDate())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .isBooked(false)
                .build();

        slot = slotRepository.save(slot);
        log.info("Slot created for doctor {}: {} {}-{}", doctor.getId(), slot.getDate(), slot.getStartTime(), slot.getEndTime());
        return toDTO(slot);
    }

    /**
     * Create multiple slots at once (batch creation).
     */
    @Transactional
    public List<SlotDTO> createSlots(Long userId, List<SlotDTO> requests) {
        return requests.stream()
                .map(req -> createSlot(userId, req))
                .collect(Collectors.toList());
    }

    /**
     * Update an existing slot.
     */
    @Transactional
    public SlotDTO updateSlot(Long userId, Long slotId, SlotDTO request) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        AppointmentSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("You can only update your own slots");
        }

        if (slot.getIsBooked()) {
            throw new BadRequestException("Cannot update a booked slot");
        }

        if (request.getDate() != null) slot.setDate(request.getDate());
        if (request.getStartTime() != null) slot.setStartTime(request.getStartTime());
        if (request.getEndTime() != null) slot.setEndTime(request.getEndTime());

        slot = slotRepository.save(slot);
        return toDTO(slot);
    }

    /**
     * Delete an unbooked slot.
     */
    @Transactional
    public void deleteSlot(Long userId, Long slotId) {
        Doctor doctor = doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor profile not found"));

        AppointmentSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found"));

        if (!slot.getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("You can only delete your own slots");
        }

        if (slot.getIsBooked()) {
            throw new BadRequestException("Cannot delete a booked slot");
        }

        slotRepository.delete(slot);
        log.info("Slot deleted: {}", slotId);
    }

    /**
     * Get available (unbooked) slots for a doctor on a specific date.
     */
    public List<SlotDTO> getAvailableSlots(Long doctorId, LocalDate date) {
        return slotRepository.findByDoctorIdAndDateAndIsBookedFalse(doctorId, date)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get all slots for a doctor within a date range.
     */
    public List<SlotDTO> getSlotsByDateRange(Long doctorId, LocalDate startDate, LocalDate endDate) {
        return slotRepository.findByDoctorIdAndDateBetween(doctorId, startDate, endDate)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get all slots for a doctor on a specific date.
     */
    public List<SlotDTO> getSlotsByDate(Long doctorId, LocalDate date) {
        return slotRepository.findByDoctorIdAndDate(doctorId, date)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private SlotDTO toDTO(AppointmentSlot slot) {
        return SlotDTO.builder()
                .id(slot.getId())
                .doctorId(slot.getDoctor().getId())
                .date(slot.getDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .isBooked(slot.getIsBooked())
                .build();
    }
}
