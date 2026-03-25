package com.aditya.ShipStack.kubernetes;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class AppRuntimeInfo {
    private String runtimeStatus;
    private String lastError;
    private Integer desiredReplicas;
    private Integer availableReplicas;
    private Integer readyReplicas;
    private Integer runningReplicas;
    private Integer failingReplicas;
}