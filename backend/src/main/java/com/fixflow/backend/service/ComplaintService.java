
package com.fixflow.backend.service;

import com.fixflow.backend.entity.Client;
import com.fixflow.backend.entity.Complaint;
import com.fixflow.backend.repository.ClientRepository;
import com.fixflow.backend.repository.ComplaintRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ClientRepository clientRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            ClientRepository clientRepository) {

        this.complaintRepository = complaintRepository;
        this.clientRepository = clientRepository;
    }

    @Transactional
    public Complaint submitComplaint(
            Long clientId,
            String title,
            String category,
            String description) {

        Client client = clientRepository.findById(clientId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Client account not found."
                        ));

        Complaint complaint = new Complaint();

        complaint.setTitle(title.trim());
        complaint.setCategory(category.trim());
        complaint.setDescription(description.trim());
        complaint.setStatus("PENDING");

        complaint.setClient(client);
        complaint.setOrganization(client.getOrganization());

        return complaintRepository.save(complaint);
    }

    @Transactional(readOnly = true)
    public List<Complaint> getClientComplaints(Long clientId) {

        if (!clientRepository.existsById(clientId)) {
            throw new IllegalArgumentException(
                    "Client account not found."
            );
        }

        return complaintRepository
                .findByClient_IdOrderByCreatedAtDesc(clientId);
    }

    @Transactional(readOnly = true)
    public List<Complaint> getOrganizationComplaints(Long organizationId) {

        return complaintRepository
                .findByOrganization_IdOrderByCreatedAtDesc(organizationId);
    }

    // Update complaint status
    @Transactional
    public Complaint updateComplaintStatus(
            Long organizationId,
            Long complaintId,
            String newStatus) {

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Complaint not found."
                        ));

        // Make sure this complaint belongs to the organization
        if (complaint.getOrganization() == null ||
                !Objects.equals(
                        complaint.getOrganization().getId(),
                        organizationId
                )) {

            throw new IllegalArgumentException(
                    "This complaint does not belong to your organization."
            );
        }

        String currentStatus = complaint.getStatus().toUpperCase();
        String requestedStatus = newStatus.trim().toUpperCase();

        // Allow only the required status transitions
        if (currentStatus.equals("PENDING")
                && requestedStatus.equals("IN_PROGRESS")) {

            complaint.setStatus("IN_PROGRESS");

        } else if (currentStatus.equals("IN_PROGRESS")
                && requestedStatus.equals("RESOLVED")) {

            complaint.setStatus("RESOLVED");

        } else {

            throw new IllegalArgumentException(
                    "Invalid status change. Complaints can only move from "
                    + "Pending to In Progress, and In Progress to Resolved."
            );
        }

        return complaintRepository.save(complaint);
    }
}
