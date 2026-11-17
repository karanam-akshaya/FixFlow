
package com.fixflow.backend.controller;

import com.fixflow.backend.entity.Complaint;
import com.fixflow.backend.service.ComplaintService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "http://localhost:5173")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    public record SubmitRequest(
            @NotNull(message = "Client ID is required")
            Long clientId,

            @NotBlank(message = "Complaint title is required")
            @Size(max = 255)
            String title,

            @NotBlank(message = "Category is required")
            String category,

            @NotBlank(message = "Description is required")
            @Size(max = 3000)
            String description
    ) {}

    public record UpdateStatusRequest(
            @NotBlank(message = "Status is required")
            String status
    ) {}

    public record ComplaintResponse(
            Long id,
            String title,
            String category,
            String description,
            String status,
            LocalDateTime createdAt,
            String organizationName
    ) {}

    // Response for organization dashboard
    public record OrganizationComplaintResponse(
            Long id,
            String title,
            String category,
            String description,
            String status,
            LocalDateTime createdAt,
            String clientName,
            String clientEmail
    ) {}

    @PostMapping
    public ResponseEntity<?> submitComplaint(
            @Valid @RequestBody SubmitRequest request) {

        try {
            Complaint complaint =
                    complaintService.submitComplaint(
                            request.clientId(),
                            request.title(),
                            request.category(),
                            request.description()
                    );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(toResponse(complaint));

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<?> getClientComplaints(
            @PathVariable Long clientId) {

        try {
            List<ComplaintResponse> complaints =
                    complaintService.getClientComplaints(clientId)
                            .stream()
                            .map(this::toResponse)
                            .toList();

            return ResponseEntity.ok(complaints);

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    // Get all complaints for an organization
    @GetMapping("/organization/{organizationId}")
    public ResponseEntity<List<OrganizationComplaintResponse>>
    getOrganizationComplaints(
            @PathVariable Long organizationId) {

        List<OrganizationComplaintResponse> complaints =
                complaintService
                        .getOrganizationComplaints(organizationId)
                        .stream()
                        .map(this::toOrganizationResponse)
                        .toList();

        return ResponseEntity.ok(complaints);
    }

    // Update complaint status
    @PutMapping("/organization/{organizationId}/{complaintId}/status")
    public ResponseEntity<?> updateComplaintStatus(
            @PathVariable Long organizationId,
            @PathVariable Long complaintId,
            @Valid @RequestBody UpdateStatusRequest request) {

        try {
            Complaint complaint =
                    complaintService.updateComplaintStatus(
                            organizationId,
                            complaintId,
                            request.status()
                    );

            return ResponseEntity.ok(
                    toOrganizationResponse(complaint)
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    private OrganizationComplaintResponse toOrganizationResponse(
            Complaint complaint) {

        return new OrganizationComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getCategory(),
                complaint.getDescription(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                complaint.getClient().getName(),
                complaint.getClient().getEmail()
        );
    }

    private ComplaintResponse toResponse(Complaint complaint) {

        return new ComplaintResponse(
                complaint.getId(),
                complaint.getTitle(),
                complaint.getCategory(),
                complaint.getDescription(),
                complaint.getStatus(),
                complaint.getCreatedAt(),
                complaint.getOrganization().getName()
        );
    }
}
