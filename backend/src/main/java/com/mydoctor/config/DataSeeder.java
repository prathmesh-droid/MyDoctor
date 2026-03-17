package com.mydoctor.config;

import com.mydoctor.model.*;
import com.mydoctor.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Seeds the database with sample data on first run.
 * Only seeds if the users table is empty.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final HospitalRepository hospitalRepository;
    private final AppointmentSlotRepository slotRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping.");
            return;
        }

        log.info("Seeding database with sample data...");

        // --- Hospitals ---
        Hospital hospital1 = hospitalRepository.save(Hospital.builder()
                .name("City General Hospital")
                .address("123 Main Street")
                .city("Mumbai")
                .contactNumber("+91-22-12345678")
                .description("A leading multi-specialty hospital providing world-class healthcare services.")
                .build());

        Hospital hospital2 = hospitalRepository.save(Hospital.builder()
                .name("Apollo Health Center")
                .address("456 Park Avenue")
                .city("Delhi")
                .contactNumber("+91-11-87654321")
                .description("State-of-the-art medical facility with advanced diagnostic capabilities.")
                .build());

        Hospital hospital3 = hospitalRepository.save(Hospital.builder()
                .name("Sunrise Medical Institute")
                .address("789 Lake Road")
                .city("Bangalore")
                .contactNumber("+91-80-11223344")
                .description("Premier healthcare institution specializing in cardiac and neurology care.")
                .build());

        Hospital hospital4 = hospitalRepository.save(Hospital.builder()
                .name("Green Valley Hospital")
                .address("321 Garden Lane")
                .city("Pune")
                .contactNumber("+91-20-55667788")
                .description("Modern hospital focused on patient-centric care and wellness.")
                .build());

        // --- Admin ---
        User admin = userRepository.save(User.builder()
                .name("Admin User")
                .email("admin@mydoctor.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .phone("+91-9876543210")
                .build());

        // --- Doctors ---
        User doctorUser1 = userRepository.save(User.builder()
                .name("Dr. Priya Sharma")
                .email("priya.sharma@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543211")
                .build());

        Doctor doctor1 = doctorRepository.save(Doctor.builder()
                .user(doctorUser1)
                .specialization("Cardiology")
                .experience(12)
                .hospital(hospital1)
                .bio("Experienced cardiologist with expertise in interventional cardiology and cardiac imaging. Former chief of cardiology at National Heart Institute.")
                .rating(4.8)
                .totalRatings(45)
                .consultationFee(1500.0)
                .build());

        User doctorUser2 = userRepository.save(User.builder()
                .name("Dr. Rajesh Patel")
                .email("rajesh.patel@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543212")
                .build());

        Doctor doctor2 = doctorRepository.save(Doctor.builder()
                .user(doctorUser2)
                .specialization("Dermatology")
                .experience(8)
                .hospital(hospital2)
                .bio("Board-certified dermatologist specializing in cosmetic dermatology and skin cancer treatment.")
                .rating(4.5)
                .totalRatings(32)
                .consultationFee(1200.0)
                .build());

        User doctorUser3 = userRepository.save(User.builder()
                .name("Dr. Anita Desai")
                .email("anita.desai@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543213")
                .build());

        Doctor doctor3 = doctorRepository.save(Doctor.builder()
                .user(doctorUser3)
                .specialization("Pediatrics")
                .experience(15)
                .hospital(hospital3)
                .bio("Renowned pediatrician with 15 years of experience in child healthcare and developmental medicine.")
                .rating(4.9)
                .totalRatings(67)
                .consultationFee(1000.0)
                .build());

        User doctorUser4 = userRepository.save(User.builder()
                .name("Dr. Vikram Singh")
                .email("vikram.singh@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543214")
                .build());

        Doctor doctor4 = doctorRepository.save(Doctor.builder()
                .user(doctorUser4)
                .specialization("Orthopedics")
                .experience(10)
                .hospital(hospital1)
                .bio("Sports medicine specialist and orthopedic surgeon with expertise in joint replacement and arthroscopy.")
                .rating(4.6)
                .totalRatings(28)
                .consultationFee(1800.0)
                .build());

        User doctorUser5 = userRepository.save(User.builder()
                .name("Dr. Meera Krishnan")
                .email("meera.krishnan@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543215")
                .build());

        Doctor doctor5 = doctorRepository.save(Doctor.builder()
                .user(doctorUser5)
                .specialization("Neurology")
                .experience(20)
                .hospital(hospital3)
                .bio("Leading neurologist specializing in stroke management, epilepsy, and neurodegenerative disorders.")
                .rating(4.7)
                .totalRatings(52)
                .consultationFee(2000.0)
                .build());

        User doctorUser6 = userRepository.save(User.builder()
                .name("Dr. Arjun Mehta")
                .email("arjun.mehta@mydoctor.com")
                .password(passwordEncoder.encode("doctor123"))
                .role(Role.DOCTOR)
                .phone("+91-9876543216")
                .build());

        Doctor doctor6 = doctorRepository.save(Doctor.builder()
                .user(doctorUser6)
                .specialization("General Medicine")
                .experience(6)
                .hospital(hospital4)
                .bio("General physician with comprehensive expertise in internal medicine and preventive healthcare.")
                .rating(4.3)
                .totalRatings(21)
                .consultationFee(800.0)
                .build());

        // --- Patients ---
        User patientUser1 = userRepository.save(User.builder()
                .name("Amit Kumar")
                .email("amit.kumar@gmail.com")
                .password(passwordEncoder.encode("patient123"))
                .role(Role.PATIENT)
                .phone("+91-9876543220")
                .build());

        patientRepository.save(Patient.builder()
                .user(patientUser1)
                .age(30)
                .gender("Male")
                .bloodGroup("O+")
                .build());

        User patientUser2 = userRepository.save(User.builder()
                .name("Sneha Reddy")
                .email("sneha.reddy@gmail.com")
                .password(passwordEncoder.encode("patient123"))
                .role(Role.PATIENT)
                .phone("+91-9876543221")
                .build());

        patientRepository.save(Patient.builder()
                .user(patientUser2)
                .age(25)
                .gender("Female")
                .bloodGroup("A+")
                .build());

        // --- Appointment Slots (for the next 7 days) ---
        List<Doctor> doctors = List.of(doctor1, doctor2, doctor3, doctor4, doctor5, doctor6);
        LocalDate today = LocalDate.now();

        for (Doctor doctor : doctors) {
            for (int day = 0; day < 7; day++) {
                LocalDate slotDate = today.plusDays(day);
                // Morning slots
                createSlot(doctor, slotDate, LocalTime.of(9, 0), LocalTime.of(9, 30));
                createSlot(doctor, slotDate, LocalTime.of(9, 30), LocalTime.of(10, 0));
                createSlot(doctor, slotDate, LocalTime.of(10, 0), LocalTime.of(10, 30));
                createSlot(doctor, slotDate, LocalTime.of(10, 30), LocalTime.of(11, 0));
                createSlot(doctor, slotDate, LocalTime.of(11, 0), LocalTime.of(11, 30));
                createSlot(doctor, slotDate, LocalTime.of(11, 30), LocalTime.of(12, 0));
                // Afternoon slots
                createSlot(doctor, slotDate, LocalTime.of(14, 0), LocalTime.of(14, 30));
                createSlot(doctor, slotDate, LocalTime.of(14, 30), LocalTime.of(15, 0));
                createSlot(doctor, slotDate, LocalTime.of(15, 0), LocalTime.of(15, 30));
                createSlot(doctor, slotDate, LocalTime.of(15, 30), LocalTime.of(16, 0));
            }
        }

        log.info("Database seeded successfully!");
        log.info("Admin: admin@mydoctor.com / admin123");
        log.info("Doctor: priya.sharma@mydoctor.com / doctor123");
        log.info("Patient: amit.kumar@gmail.com / patient123");
    }

    private void createSlot(Doctor doctor, LocalDate date, LocalTime start, LocalTime end) {
        slotRepository.save(AppointmentSlot.builder()
                .doctor(doctor)
                .date(date)
                .startTime(start)
                .endTime(end)
                .isBooked(false)
                .build());
    }
}
