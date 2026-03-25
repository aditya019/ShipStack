package com.aditya.ShipStack.service;

import com.aditya.ShipStack.dto.*;
import com.aditya.ShipStack.kubernetes.AppRuntimeInfo;
import com.aditya.ShipStack.kubernetes.KubernetesService;
import com.aditya.ShipStack.model.App;
import com.aditya.ShipStack.model.AppEnvVar;
import com.aditya.ShipStack.model.AppStatus;
import com.aditya.ShipStack.model.User;
import com.aditya.ShipStack.repository.AppRepository;
import com.aditya.ShipStack.repository.UserRepository;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppService {

    private final AppRepository appRepository;
    private final UserRepository userRepository;
    private final KubernetesService kubernetesService;

    public AppService(AppRepository appRepository,
                      UserRepository userRepository,
                      KubernetesService kubernetesService) {
        this.appRepository = appRepository;
        this.userRepository = userRepository;
        this.kubernetesService = kubernetesService;
    }

    public AppResponse createApp(AppRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = App.builder()
                .name(request.getName())
                .dockerImage(request.getDockerImage())
                .containerPort(request.getContainerPort())
                .replicas(request.getReplicas())
                .status(AppStatus.CREATED)
                .url(null)
                .lastError(null)
                .user(user)
                .build();

        List<AppEnvVar> envVarEntities = request.getEnvVars() == null
                ? java.util.List.of()
                : request.getEnvVars().stream()
                .map(env -> AppEnvVar.builder()
                        .envKey(env.getKey())
                        .envValue(env.getValue())
                        .app(app)
                        .build())
                .toList();

        app.setEnvVars(envVarEntities);

        App saved = appRepository.save(app);

        deployAsync(saved.getId());

        return mapToResponse(saved);
    }

    @Async
    public void deployAsync(Long appId) {
        App app = appRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("App not found"));

        try {
            app.setStatus(AppStatus.DEPLOYING);
            app.setLastError(null);
            appRepository.save(app);

            kubernetesService.deployApp(app);

            app.setUrl(kubernetesService.getUrl(app));
            appRepository.save(app);

            syncAppStatusFromKubernetes(app);

        } catch (Exception e) {
            app.setStatus(AppStatus.FAILED);
            app.setLastError(e.getMessage());
            appRepository.save(app);
        }
    }

    public List<AppResponse> getMyApps(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return appRepository.findByUser(user)
                .stream()
                .map(this::syncAppStatusFromKubernetes)
                .map(this::mapToResponse)
                .toList();
    }

    public void deleteMyApp(Long appId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            app.setStatus(AppStatus.DELETING);
            appRepository.save(app);

            kubernetesService.deleteAppResources(app);

            long remainingAppsBeforeDelete = appRepository.countByUser(user);

            if (remainingAppsBeforeDelete <= 1) {
                kubernetesService.waitUntilNamespaceIsEmpty(user, 10, 2000);
                kubernetesService.deleteNamespaceIfExists(user);
            }

            appRepository.delete(app);

        } catch (Exception e) {
            throw new RuntimeException("Failed to delete app resources: " + e.getMessage(), e);
        }
    }

    private AppResponse mapToResponse(App app) {

        AppRuntimeInfo runtimeInfo = null;
        try {
            runtimeInfo = kubernetesService.getAppRuntimeInfo(app);
        } catch (Exception ignored) {
        }

        return AppResponse.builder()
                .id(app.getId())
                .name(app.getName())
                .dockerImage(app.getDockerImage())
                .containerPort(app.getContainerPort())
                .replicas(app.getReplicas())
                .status(app.getStatus())
                .url(app.getUrl())
                .lastError(app.getLastError())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .ownerUsername(app.getUser() != null ? app.getUser().getUsername() : null)
                .envVars(
                        app.getEnvVars() == null
                                ? java.util.List.of()
                                : app.getEnvVars().stream()
                                .map(env -> EnvVarResponse.builder()
                                        .key(env.getEnvKey())
                                        .value(env.getEnvValue())
                                        .build())
                                .toList()
                )
                .runningReplicas(runtimeInfo != null ? runtimeInfo.getRunningReplicas() : 0)
                .failingReplicas(runtimeInfo != null ? runtimeInfo.getFailingReplicas() : 0)
                .namespace(kubernetesService.getNamespace(app.getUser()))
                .deploymentName(kubernetesService.getDeploymentName(app))
                .build();
    }

    public void stopMyApp(Long appId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            kubernetesService.scaleApp(app, 0);
            app.setStatus(AppStatus.STOPPED);
            appRepository.save(app);
        } catch (Exception e) {
            throw new RuntimeException("Failed to stop app: " + e.getMessage(), e);
        }
    }

    public void startMyApp(Long appId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            int replicasToStart = (app.getReplicas() == null || app.getReplicas() < 1) ? 1 : app.getReplicas();
            kubernetesService.scaleApp(app, replicasToStart);
            app.setStatus(AppStatus.RUNNING);
            appRepository.save(app);
        } catch (Exception e) {
            throw new RuntimeException("Failed to start app: " + e.getMessage(), e);
        }
    }

    public void scaleMyApp(Long appId, String username, int replicas) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            kubernetesService.scaleApp(app, replicas);
            app.setReplicas(replicas);
            app.setStatus(replicas == 0 ? AppStatus.STOPPED : AppStatus.RUNNING);
            appRepository.save(app);
        } catch (Exception e) {
            throw new RuntimeException("Failed to scale app: " + e.getMessage(), e);
        }
    }

    private App syncAppStatusFromKubernetes(App app) {
        try {
            var runtimeInfo = kubernetesService.getAppRuntimeInfo(app);

            switch (runtimeInfo.getRuntimeStatus()) {
                case "RUNNING" -> app.setStatus(AppStatus.RUNNING);
                case "STOPPED" -> app.setStatus(AppStatus.STOPPED);
                case "DEPLOYING" -> app.setStatus(AppStatus.DEPLOYING);
                case "FAILED" -> app.setStatus(AppStatus.FAILED);
                case "NOT_FOUND" -> {
                    if (app.getStatus() != AppStatus.DELETING) {
                        app.setStatus(AppStatus.FAILED);
                    }
                }
                default -> app.setStatus(AppStatus.FAILED);
            }

            app.setLastError(runtimeInfo.getLastError());

            if (runtimeInfo.getDesiredReplicas() != null) {
                app.setReplicas(runtimeInfo.getDesiredReplicas());
            }

            return appRepository.save(app);
        } catch (Exception e) {
            app.setStatus(AppStatus.FAILED);
            app.setLastError("Failed to sync runtime status: " + e.getMessage());
            return appRepository.save(app);
        }
    }

    public AppRuntimeStatusResponse getMyAppRuntimeStatus(Long appId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            var runtimeInfo = kubernetesService.getAppRuntimeInfo(app);

            return AppRuntimeStatusResponse.builder()
                    .appName(app.getName())
                    .namespace(kubernetesService.getNamespace(user))
                    .deploymentName(kubernetesService.getDeploymentName(app))
                    .desiredReplicas(runtimeInfo.getDesiredReplicas())
                    .availableReplicas(runtimeInfo.getAvailableReplicas())
                    .readyReplicas(runtimeInfo.getReadyReplicas())
                    .runningReplicas(runtimeInfo.getRunningReplicas())
                    .failingReplicas(runtimeInfo.getFailingReplicas())
                    .runtimeStatus(runtimeInfo.getRuntimeStatus())
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch runtime status: " + e.getMessage(), e);
        }
    }

    public AppLogsResponse getMyAppLogs(Long appId, String username, Integer tailLines) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        App app = appRepository.findByIdAndUser(appId, user)
                .orElseThrow(() -> new RuntimeException("App not found or not owned by user"));

        try {
            return kubernetesService.getAppLogs(app, tailLines);
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch logs: " + e.getMessage(), e);
        }
    }
}