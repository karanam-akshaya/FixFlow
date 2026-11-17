
package com.fixflow.backend.service;

import com.fixflow.backend.entity.Client;
import com.fixflow.backend.entity.Organization;
import com.fixflow.backend.repository.ClientRepository;
import com.fixflow.backend.repository.OrganizationRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;

    public ClientService(
            ClientRepository clientRepository,
            OrganizationRepository organizationRepository,
            PasswordEncoder passwordEncoder) {

        this.clientRepository = clientRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Client register(
            String name,
            String email,
            String password,
            String organizationId) {

        String normalizedName = name.trim();
        String normalizedEmail = email.trim().toLowerCase();
        String normalizedOrganizationId =
                organizationId.trim().toUpperCase();

        Organization organization =
                organizationRepository
                        .findByOrganizationId(normalizedOrganizationId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid Organization ID."
                                ));

        if (clientRepository.existsByOrganization_IdAndEmail(
                organization.getId(),
                normalizedEmail)) {

            throw new IllegalArgumentException(
                    "You are already registered with this organization."
            );
        }

        Client client = new Client();

        client.setName(normalizedName);
        client.setEmail(normalizedEmail);
        client.setPasswordHash(
                passwordEncoder.encode(password)
        );
        client.setOrganization(organization);

        return clientRepository.save(client);
    }

    public Client login(
            String organizationId,
            String email,
            String password) {

        String normalizedOrganizationId =
                organizationId.trim().toUpperCase();

        String normalizedEmail =
                email.trim().toLowerCase();

        Client client = clientRepository
                .findByOrganization_OrganizationIdAndEmail(
                        normalizedOrganizationId,
                        normalizedEmail
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid Organization ID, email or password."
                        ));

        if (!passwordEncoder.matches(
                password,
                client.getPasswordHash())) {

            throw new IllegalArgumentException(
                    "Invalid Organization ID, email or password."
            );
        }

        return client;
    }
}
