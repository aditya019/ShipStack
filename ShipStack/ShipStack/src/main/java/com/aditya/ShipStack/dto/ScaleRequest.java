package com.aditya.ShipStack.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ScaleRequest {

    @Min(1)
    @Max(8)
    private int replicas;
}