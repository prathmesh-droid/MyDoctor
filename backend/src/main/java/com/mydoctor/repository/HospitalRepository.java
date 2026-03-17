package com.mydoctor.repository;

import com.mydoctor.model.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    List<Hospital> findByCity(String city);

    @Query("SELECT DISTINCT h.city FROM Hospital h ORDER BY h.city")
    List<String> findAllCities();
}
