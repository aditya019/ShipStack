package com.aditya.ShipStack.controller;

import com.aditya.ShipStack.kubernetes.KubernetesService;
import com.aditya.ShipStack.model.App;
import com.aditya.ShipStack.repository.AppRepository;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/test")
public class TestController {

    private final AppRepository appRepository;
    private final KubernetesService kubernetesService;

    public TestController(AppRepository appRepository, KubernetesService kubernetesService) {
        this.appRepository = appRepository;
        this.kubernetesService = kubernetesService;
    }

    @GetMapping("/manifests/{id}")
    public Map<String, String> testManifests(@PathVariable Long id) throws IOException {
        App app = appRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("App not found with id: " + id));

        String deployment = kubernetesService.generateDeploymentManifest(app);
        String service = kubernetesService.generateServiceManifest(app);
        String ingress = kubernetesService.generateIngressManifest(app);

        return Map.of(
                "deploymentName", kubernetesService.getDeploymentName(app),
                "serviceName", kubernetesService.getServiceName(app),
                "ingressName", kubernetesService.getIngressName(app),
                "host", kubernetesService.getHost(app),
                "url", kubernetesService.getUrl(app),
                "deploymentYaml", deployment,
                "serviceYaml", service,
                "ingressYaml", ingress
        );
    }
}