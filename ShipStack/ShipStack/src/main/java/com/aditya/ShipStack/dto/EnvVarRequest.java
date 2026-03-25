package com.aditya.ShipStack.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EnvVarRequest {

    @NotBlank
    private String key;

    @NotBlank
    private String value;
}