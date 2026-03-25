package com.aditya.ShipStack.repository;

import com.aditya.ShipStack.model.App;
import com.aditya.ShipStack.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppRepository extends JpaRepository<App, Long> {
    List<App> findByUser(User user);
    Optional<App> findByIdAndUser(Long id, User user);
    long countByUser(User user);
}