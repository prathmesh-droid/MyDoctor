package com.mydoctor.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for admin dashboard analytics.
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardAnalytics {
    private long totalDoctors;
    private long totalPatients;
    private long totalAppointments;
    private long todayAppointments;
    private long completedAppointments;
    private long cancelledAppointments;
    private long bookedAppointments;
}
