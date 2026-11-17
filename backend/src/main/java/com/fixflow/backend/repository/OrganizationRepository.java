package com.fixflow.backend.repository;

import com.fixflow.backend.entity.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrganizationRepository
        extends JpaRepository<Organization, Long> {

    boolean existsByEmail(String email);

    boolean existsByOrganizationId(String organizationId);

    Optional<Organization> findByEmail(String email);

    Optional<Organization> findByOrganizationId(String organizationId);
}