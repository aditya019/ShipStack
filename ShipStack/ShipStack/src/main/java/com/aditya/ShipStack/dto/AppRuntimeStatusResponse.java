package com.aditya.ShipStack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class AppRuntimeStatusResponse {
    private String appName;
    private String namespace;
    private String deploymentName;
    private Integer desiredReplicas;
    private Integer availableReplicas;
    private Integer readyReplicas;
    private Integer runningReplicas;
    private Integer failingReplicas;
    private String runtimeStatus;
}