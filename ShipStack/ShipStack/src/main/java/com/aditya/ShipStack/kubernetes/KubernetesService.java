package com.aditya.ShipStack.kubernetes;

import com.aditya.ShipStack.dto.AppLogsResponse;
import com.aditya.ShipStack.model.App;
import com.aditya.ShipStack.model.User;
import io.kubernetes.client.openapi.ApiClient;
import io.kubernetes.client.openapi.apis.AppsV1Api;
import io.kubernetes.client.openapi.apis.CoreV1Api;
import io.kubernetes.client.openapi.apis.NetworkingV1Api;
import io.kubernetes.client.openapi.models.*;
import io.kubernetes.client.util.Yaml;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import io.kubernetes.client.custom.Quantity;
import io.kubernetes.client.openapi.models.V1Container;
import io.kubernetes.client.openapi.models.V1ResourceRequirements;
import java.util.Map;
import io.kubernetes.client.openapi.models.V1EnvVar;
import io.kubernetes.client.openapi.models.V1Deployment;
import io.kubernetes.client.openapi.models.V1ContainerState;
import io.kubernetes.client.openapi.models.V1ContainerStateWaiting;
import io.kubernetes.client.openapi.models.V1Pod;
import io.kubernetes.client.openapi.models.V1PodCondition;
import io.kubernetes.client.openapi.models.V1PodList;

import java.io.IOException;
import java.nio.file.Files;
import java.util.Map;

@Service
public class KubernetesService {

    private final ApiClient apiClient;

    public KubernetesService(ApiClient apiClient) {
        this.apiClient = apiClient;
    }

    public String getNamespace(User user) {
        return "shipstack-user-" + user.getId();
    }

    public String getDeploymentName(App app) {
        return "shipstack-app-" + app.getId();
    }

    public String getServiceName(App app) {
        return "shipstack-svc-" + app.getId();
    }

    public String getIngressName(App app) {
        return "shipstack-ing-" + app.getId();
    }

    public String getHost(App app) {
        return "app-" + app.getId() + ".shipment.127.0.0.1.nip.io";
    }

    public String getUrl(App app) {
        return "http://" + getHost(app);
    }

    public String renderTemplate(String templateName, Map<String, String> values) throws IOException {
        ClassPathResource resource = new ClassPathResource("k8s/" + templateName);
        String content = Files.readString(resource.getFile().toPath());

        for (Map.Entry<String, String> entry : values.entrySet()) {
            content = content.replace("{{" + entry.getKey() + "}}", entry.getValue());
        }

        return content;
    }

    public Map<String, String> buildTemplateValues(App app) {
        return Map.of(
                "APP_NAME", getDeploymentName(app),
                "SERVICE_NAME", getServiceName(app),
                "INGRESS_NAME", getIngressName(app),
                "IMAGE", app.getDockerImage(),
                "REPLICAS", String.valueOf(app.getReplicas()),
                "CONTAINER_PORT", String.valueOf(app.getContainerPort()),
                "HOST", getHost(app)
        );
    }

    public String generateDeploymentManifest(App app) throws IOException {
        return renderTemplate("deployment.yaml", buildTemplateValues(app));
    }

    public String generateServiceManifest(App app) throws IOException {
        return renderTemplate("service.yaml", buildTemplateValues(app));
    }

    public String generateIngressManifest(App app) throws IOException {
        return renderTemplate("ingress.yaml", buildTemplateValues(app));
    }

    public void ensureNamespaceExists(User user) throws Exception {
        String namespace = getNamespace(user);
        CoreV1Api coreV1Api = new CoreV1Api(apiClient);

        try {
            coreV1Api.readNamespace(namespace).execute();
        } catch (Exception ex) {
            V1Namespace ns = new V1Namespace()
                    .metadata(new V1ObjectMeta().name(namespace));

            coreV1Api.createNamespace(ns).execute();
        }
    }

    public void deployApp(App app) throws Exception {
        String namespace = getNamespace(app.getUser());

        ensureNamespaceExists(app.getUser());

        String deploymentYaml = generateDeploymentManifest(app);
        String serviceYaml = generateServiceManifest(app);
        String ingressYaml = generateIngressManifest(app);

        V1Deployment deployment = (V1Deployment) Yaml.load(deploymentYaml);

        V1Container container = deployment.getSpec()
                .getTemplate()
                .getSpec()
                .getContainers()
                .get(0);

        V1ResourceRequirements resources = new V1ResourceRequirements()
                .requests(Map.of(
                        "cpu", Quantity.fromString("50m"),
                        "memory", Quantity.fromString("64Mi")
                ))
                .limits(Map.of(
                        "cpu", Quantity.fromString("100m"),
                        "memory", Quantity.fromString("128Mi")
                ));

        container.setResources(resources);

        if (app.getEnvVars() != null && !app.getEnvVars().isEmpty()) {
            java.util.List<V1EnvVar> k8sEnvVars = app.getEnvVars().stream()
                    .map(env -> new V1EnvVar()
                            .name(env.getEnvKey())
                            .value(env.getEnvValue()))
                    .toList();

            container.setEnv(k8sEnvVars);
        }

        V1Service service = (V1Service) Yaml.load(serviceYaml);
        V1Ingress ingress = (V1Ingress) Yaml.load(ingressYaml);

        AppsV1Api appsApi = new AppsV1Api(apiClient);
        CoreV1Api coreApi = new CoreV1Api(apiClient);
        NetworkingV1Api networkingApi = new NetworkingV1Api(apiClient);

        appsApi.createNamespacedDeployment(namespace, deployment).execute();
        coreApi.createNamespacedService(namespace, service).execute();
        networkingApi.createNamespacedIngress(namespace, ingress).execute();
    }

    public void deleteAppResources(App app) throws Exception {
        String namespace = getNamespace(app.getUser());

        AppsV1Api appsApi = new AppsV1Api(apiClient);
        CoreV1Api coreApi = new CoreV1Api(apiClient);
        NetworkingV1Api networkingApi = new NetworkingV1Api(apiClient);

        try {
            System.out.println("Deleting ingress: " + getIngressName(app) + " in namespace: " + namespace);
            var response = networkingApi.deleteNamespacedIngress(getIngressName(app), namespace).execute();
            System.out.println("Ingress delete accepted: " + response);
        } catch (Exception e) {
            System.out.println("Failed to delete ingress: " + e.getMessage());
            e.printStackTrace();
        }

        try {
            System.out.println("Deleting service: " + getServiceName(app) + " in namespace: " + namespace);
            var response = coreApi.deleteNamespacedService(getServiceName(app), namespace).execute();
            System.out.println("Service delete accepted: " + response);
        } catch (Exception e) {
            System.out.println("Failed to delete service: " + e.getMessage());
            e.printStackTrace();
        }

        try {
            System.out.println("Deleting deployment: " + getDeploymentName(app) + " in namespace: " + namespace);
            var response = appsApi.deleteNamespacedDeployment(getDeploymentName(app), namespace).execute();
            System.out.println("Deployment delete accepted: " + response);
        } catch (Exception e) {
            System.out.println("Failed to delete deployment: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public boolean namespaceHasAppResources(User user) throws Exception {
        String namespace = getNamespace(user);

        AppsV1Api appsApi = new AppsV1Api(apiClient);
        CoreV1Api coreApi = new CoreV1Api(apiClient);
        NetworkingV1Api networkingApi = new NetworkingV1Api(apiClient);

        boolean hasDeployments = !appsApi.listNamespacedDeployment(namespace).execute().getItems().isEmpty();
        boolean hasServices = coreApi.listNamespacedService(namespace).execute().getItems().stream()
                .anyMatch(svc -> !"kubernetes".equals(svc.getMetadata().getName()));
        boolean hasIngresses = !networkingApi.listNamespacedIngress(namespace).execute().getItems().isEmpty();

        return hasDeployments || hasServices || hasIngresses;
    }

    public void waitUntilNamespaceIsEmpty(User user, int maxAttempts, long delayMillis) throws Exception {
        String namespace = getNamespace(user);

        for (int i = 1; i <= maxAttempts; i++) {
            boolean hasResources = namespaceHasAppResources(user);

            System.out.println("Polling namespace " + namespace + " attempt " + i + "/" + maxAttempts +
                    " -> has resources: " + hasResources);

            if (!hasResources) {
                return;
            }

            Thread.sleep(delayMillis);
        }

        throw new RuntimeException("Namespace " + namespace + " still has resources after waiting.");
    }

    public void deleteNamespaceIfExists(User user) throws Exception {
        String namespace = getNamespace(user);
        CoreV1Api coreV1Api = new CoreV1Api(apiClient);

        try {
            System.out.println("Deleting namespace: " + namespace);
            var response = coreV1Api.deleteNamespace(namespace).execute();
            System.out.println("Namespace delete accepted: " + response);
        } catch (Exception e) {
            System.out.println("Failed to delete namespace: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public void scaleApp(App app, int replicas) throws Exception {
        String namespace = getNamespace(app.getUser());

        AppsV1Api appsApi = new AppsV1Api(apiClient);

        V1Deployment deployment = appsApi
                .readNamespacedDeployment(getDeploymentName(app), namespace)
                .execute();

        deployment.getSpec().setReplicas(replicas);

        appsApi.replaceNamespacedDeployment(
                getDeploymentName(app),
                namespace,
                deployment
        ).execute();
    }

    public AppRuntimeInfo getAppRuntimeInfo(App app) throws Exception {
        String namespace = getNamespace(app.getUser());
        String deploymentName = getDeploymentName(app);
        String labelSelector = "app=" + deploymentName;

        AppsV1Api appsApi = new AppsV1Api(apiClient);
        CoreV1Api coreApi = new CoreV1Api(apiClient);

        V1Deployment deployment;
        try {
            deployment = appsApi.readNamespacedDeployment(deploymentName, namespace).execute();
        } catch (Exception e) {
            return AppRuntimeInfo.builder()
                    .runtimeStatus("NOT_FOUND")
                    .lastError("Deployment not found")
                    .desiredReplicas(0)
                    .availableReplicas(0)
                    .readyReplicas(0)
                    .runningReplicas(0)
                    .failingReplicas(0)
                    .build();
        }

        Integer desired = deployment.getSpec() != null && deployment.getSpec().getReplicas() != null
                ? deployment.getSpec().getReplicas()
                : 0;

        Integer available = deployment.getStatus() != null && deployment.getStatus().getAvailableReplicas() != null
                ? deployment.getStatus().getAvailableReplicas()
                : 0;

        Integer ready = deployment.getStatus() != null && deployment.getStatus().getReadyReplicas() != null
                ? deployment.getStatus().getReadyReplicas()
                : 0;

        V1PodList podList = coreApi.listNamespacedPod(namespace)
                .labelSelector(labelSelector)
                .execute();

        String detectedError = null;
        int runningReplicas = 0;
        int failingReplicas = 0;

        if (podList.getItems() != null) {
            for (V1Pod pod : podList.getItems()) {
                boolean podRunning = false;
                boolean podFailing = false;

                if (pod.getStatus() != null) {
                    String phase = pod.getStatus().getPhase();
                    if ("Running".equalsIgnoreCase(phase)) {
                        podRunning = true;
                    }

                    if (pod.getStatus().getContainerStatuses() != null) {
                        for (var containerStatus : pod.getStatus().getContainerStatuses()) {
                            var state = containerStatus.getState();
                            if (state != null && state.getWaiting() != null) {
                                String reason = state.getWaiting().getReason();
                                String message = state.getWaiting().getMessage();

                                if (reason != null && (
                                        reason.equals("ImagePullBackOff") ||
                                                reason.equals("ErrImagePull") ||
                                                reason.equals("CrashLoopBackOff") ||
                                                reason.equals("CreateContainerConfigError") ||
                                                reason.equals("RunContainerError")
                                )) {
                                    podFailing = true;
                                    if (detectedError == null) {
                                        detectedError = reason + (message != null ? (": " + message) : "");
                                    }
                                }
                            }

                            if (containerStatus.getReady() != null && containerStatus.getReady()) {
                                podRunning = true;
                            }
                        }
                    }
                }

                if (podFailing) {
                    failingReplicas++;
                } else if (podRunning) {
                    runningReplicas++;
                }
            }
        }

        if (detectedError != null) {
            return AppRuntimeInfo.builder()
                    .runtimeStatus("FAILED")
                    .lastError(detectedError)
                    .desiredReplicas(desired)
                    .availableReplicas(available)
                    .readyReplicas(ready)
                    .runningReplicas(runningReplicas)
                    .failingReplicas(failingReplicas)
                    .build();
        }

        String runtimeStatus;
        if (desired == 0) {
            runtimeStatus = "STOPPED";
        } else if (ready != null && desired != null && ready.equals(desired) && desired > 0) {
            runtimeStatus = "RUNNING";
        } else {
            runtimeStatus = "DEPLOYING";
        }

        return AppRuntimeInfo.builder()
                .runtimeStatus(runtimeStatus)
                .lastError(null)
                .desiredReplicas(desired)
                .availableReplicas(available)
                .readyReplicas(ready)
                .runningReplicas(runningReplicas)
                .failingReplicas(failingReplicas)
                .build();
    }
    public AppLogsResponse getAppLogs(App app, Integer tailLines) throws Exception {
        String namespace = getNamespace(app.getUser());
        String labelSelector = "app=" + getDeploymentName(app);
        int lines = (tailLines == null || tailLines <= 0) ? 200 : tailLines;

        CoreV1Api coreApi = new CoreV1Api(apiClient);

        V1PodList podList = coreApi.listNamespacedPod(namespace)
                .labelSelector(labelSelector)
                .execute();

        if (podList.getItems() == null || podList.getItems().isEmpty()) {
            return AppLogsResponse.builder()
                    .appId(app.getId())
                    .appName(app.getName())
                    .namespace(namespace)
                    .podName(null)
                    .tailLines(lines)
                    .logs("No pods found for this app.")
                    .build();
        }

        V1Pod selectedPod = null;

        for (V1Pod pod : podList.getItems()) {
            boolean failing = false;

            if (pod.getStatus() != null && pod.getStatus().getContainerStatuses() != null) {
                for (var containerStatus : pod.getStatus().getContainerStatuses()) {
                    var state = containerStatus.getState();
                    if (state != null && state.getWaiting() != null) {
                        String reason = state.getWaiting().getReason();
                        if (reason != null && (
                                reason.equals("ImagePullBackOff") ||
                                        reason.equals("ErrImagePull") ||
                                        reason.equals("CrashLoopBackOff") ||
                                        reason.equals("CreateContainerConfigError") ||
                                        reason.equals("RunContainerError")
                        )) {
                            failing = true;
                            break;
                        }
                    }
                }
            }

            if (failing) {
                selectedPod = pod;
                break;
            }
        }

        if (selectedPod == null) {
            selectedPod = podList.getItems().get(0);
        }

        String podName = selectedPod.getMetadata().getName();

        String logs;
        try {
            logs = coreApi.readNamespacedPodLog(podName, namespace)
                    .tailLines(lines)
                    .execute();
        } catch (Exception e) {
            logs = "Failed to fetch logs: " + e.getMessage();
        }

        return AppLogsResponse.builder()
                .appId(app.getId())
                .appName(app.getName())
                .namespace(namespace)
                .podName(podName)
                .tailLines(lines)
                .logs(logs)
                .build();
    }

}