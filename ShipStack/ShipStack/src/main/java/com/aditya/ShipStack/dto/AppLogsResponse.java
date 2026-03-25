package com.aditya.ShipStack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder
public class AppLogsResponse {
    private Long appId;
    private String appName;
    private String namespace;
    private String podName;
    private Integer tailLines;
    private String logs;
}