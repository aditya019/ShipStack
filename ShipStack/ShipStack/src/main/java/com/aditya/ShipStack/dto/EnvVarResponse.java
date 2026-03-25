package com.aditya.ShipStack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class EnvVarResponse {
    private String key;
    private String value;
}