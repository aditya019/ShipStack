package com.aditya.ShipStack.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "app_env_vars")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppEnvVar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "env_key", nullable = false, length = 100)
    private String envKey;

    @Column(name = "env_value", nullable = false, columnDefinition = "TEXT")
    private String envValue;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id", nullable = false)
    @JsonIgnore
    private App app;
}