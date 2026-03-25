package com.aditya.ShipStack.controller;

import com.aditya.ShipStack.dto.AppLogsResponse;
import com.aditya.ShipStack.dto.AppRequest;
import com.aditya.ShipStack.dto.AppResponse;
import com.aditya.ShipStack.service.AppService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.aditya.ShipStack.dto.ScaleRequest;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/apps")
public class AppController {

    private final AppService appService;

    public AppController(AppService appService) {
        this.appService = appService;
    }

    @PostMapping
    public ResponseEntity<AppResponse> createApp(@Valid @RequestBody AppRequest request,
                                                 Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(appService.createApp(request, username));
    }

    @GetMapping
    public ResponseEntity<List<AppResponse>> getMyApps(Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(appService.getMyApps(username));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteApp(@PathVariable Long id,
                                            Authentication authentication) {
        String username = authentication.getName();
        appService.deleteMyApp(id, username);
        return ResponseEntity.ok("App deleted successfully");
    }

    @PostMapping("/{id}/stop")
    public ResponseEntity<String> stopApp(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        appService.stopMyApp(id, username);
        return ResponseEntity.ok("App stopped successfully");
    }

    @PostMapping("/{id}/start")
    public ResponseEntity<String> startApp(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        appService.startMyApp(id, username);
        return ResponseEntity.ok("App started successfully");
    }

    @PostMapping("/{id}/scale")
    public ResponseEntity<String> scaleApp(@PathVariable Long id,
                                           @Valid @RequestBody ScaleRequest request,
                                           Authentication authentication) {
        String username = authentication.getName();
        appService.scaleMyApp(id, username, request.getReplicas());
        return ResponseEntity.ok("App scaled successfully");
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<AppLogsResponse> getLogs(@PathVariable Long id,
                                                   @RequestParam(defaultValue = "200") Integer tail,
                                                   Authentication authentication) {
        String username = authentication.getName();
        return ResponseEntity.ok(appService.getMyAppLogs(id, username, tail));
    }

}
