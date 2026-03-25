package com.aditya.ShipStack.repository;

import com.aditya.ShipStack.model.App;
import com.aditya.ShipStack.model.AppEnvVar;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppEnvVarRepository extends JpaRepository<AppEnvVar, Long> {
    List<AppEnvVar> findByApp(App app);
}