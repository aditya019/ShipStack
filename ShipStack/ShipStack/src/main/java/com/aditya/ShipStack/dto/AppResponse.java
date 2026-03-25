package com.aditya.ShipStack.dto;

import com.aditya.ShipStack.model.AppStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
@Builder
public class AppResponse {
    private Long id;
    private String name;
    private String dockerImage;
    private Integer containerPort;
    private Integer replicas;
    private AppStatus status;
    private String url;
    private String lastError;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String ownerUsername;
    private List<EnvVarResponse> envVars;
    private Integer runningReplicas;
    private Integer failingReplicas;
    private String namespace;
    private String deploymentName;
}