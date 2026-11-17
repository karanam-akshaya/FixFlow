package com.fixflow.backend.service;

import com.fixflow.backend.entity.Organization;
import com.fixflow.backend.repository.OrganizationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.UUID;

@Service
public class OrganizationService {

    private final OrganizationRepository repository;
    private final PasswordEncoder passwordEncoder;

    public OrganizationService(
            OrganizationRepository repository,
            PasswordEncoder passwordEncoder) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Organization register(String name, String email, String password) {

        String normalizedName = name.trim();
        String normalizedEmail = email.trim().toLowerCase();

        if (repository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException(
                    "An organization with this email already exists.");
        }

        Organization organization = new Organization();

        organization.setName(normalizedName);
        organization.setEmail(normalizedEmail);
        organization.setPasswordHash(passwordEncoder.encode(password));

        String generatedId;

        do {
            generatedId = "ORG-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase();
        } while (repository.existsByOrganizationId(generatedId));

        organization.setOrganizationId(generatedId);

        return repository.save(organization);
    }

    public Organization login(String email, String password) {

        String normalizedEmail = email.trim().toLowerCase();

        Organization organization = repository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password."));

        if (organization.getPasswordHash() == null ||
                !passwordEncoder.matches(
                        password,
                        organization.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid email or password.");
        }

        return organization;
    }
}