
package com.fixflow.backend.repository;

import com.fixflow.backend.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ClientRepository
        extends JpaRepository<Client, Long> {

    boolean existsByOrganization_IdAndEmail(
            Long organizationId,
            String email
    );

    Optional<Client> findByOrganization_OrganizationIdAndEmail(
            String organizationId,
            String email
    );
}

