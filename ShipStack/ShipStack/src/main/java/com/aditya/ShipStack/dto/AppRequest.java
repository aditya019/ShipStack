package com.aditya.ShipStack.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class AppRequest {

    @NotBlank
    private String name;

    @NotBlank
    private String dockerImage;

    @Min(1)
    @Max(8)
    private int replicas;

    @Min(1)
    @Max(65535)
    private int containerPort;

    private List<EnvVarRequest> envVars;
}