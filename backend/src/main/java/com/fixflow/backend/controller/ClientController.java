
package com.fixflow.backend.controller;

import com.fixflow.backend.entity.Client;
import com.fixflow.backend.service.ClientService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins = "http://localhost:5173")
public class ClientController {

    private final ClientService clientService;

    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }

    public record RegisterRequest(

            @NotBlank(message = "Name is required")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "Password is required")
            @Size(min = 8, max = 72,
                    message = "Password must contain 8 to 72 characters")
            String password,

            @NotBlank(message = "Organization ID is required")
            String organizationId
    ) {}

    public record LoginRequest(

            @NotBlank(message = "Organization ID is required")
            String organizationId,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            String email,

            @NotBlank(message = "Password is required")
            String password
    ) {}

    public record ClientResponse(
            Long id,
            String name,
            String email,
            String organizationId,
            String organizationName,
            LocalDateTime createdAt
    ) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request) {

        try {
            Client client = clientService.register(
                    request.name(),
                    request.email(),
                    request.password(),
                    request.organizationId()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(toResponse(client));

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        try {
            Client client = clientService.login(
                    request.organizationId(),
                    request.email(),
                    request.password()
            );

            return ResponseEntity.ok(toResponse(client));

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(exception.getMessage());
        }
    }

    private ClientResponse toResponse(Client client) {

        return new ClientResponse(
                client.getId(),
                client.getName(),
                client.getEmail(),
                client.getOrganization().getOrganizationId(),
                client.getOrganization().getName(),
                client.getCreatedAt()
        );
    }
}
