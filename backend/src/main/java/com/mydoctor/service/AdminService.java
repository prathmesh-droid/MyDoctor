package com.mydoctor.service;

import com.mydoctor.dto.DashboardAnalytics;
import com.mydoctor.model.AppointmentStatus;
import com.mydoctor.model.Role;
import com.mydoctor.repository.AppointmentRepository;
import com.mydoctor.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

/**
 * Service for admin dashboard analytics.
 */
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;

    /**
     * Get platform-wide analytics for the admin dashboard.
     */
    public DashboardAnalytics getAnalytics() {
        return DashboardAnalytics.builder()
                .totalDoctors(userRepository.countByRole(Role.DOCTOR))
                .totalPatients(userRepository.countByRole(Role.PATIENT))
                .totalAppointments(appointmentRepository.count())
                .todayAppointments(appointmentRepository.countByDate(LocalDate.now()))
                .completedAppointments(appointmentRepository.countByStatus(AppointmentStatus.COMPLETED))
                .cancelledAppointments(appointmentRepository.countByStatus(AppointmentStatus.CANCELLED))
                .bookedAppointments(appointmentRepository.countByStatus(AppointmentStatus.BOOKED))
                .build();
    }
}
