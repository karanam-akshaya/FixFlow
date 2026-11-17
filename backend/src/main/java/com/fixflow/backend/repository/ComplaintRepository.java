
package com.fixflow.backend.repository;

import com.fixflow.backend.entity.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintRepository
        extends JpaRepository<Complaint, Long> {

    List<Complaint> findByClient_IdOrderByCreatedAtDesc(Long clientId);

    List<Complaint> findByOrganization_IdOrderByCreatedAtDesc(
            Long organizationId
    );
}
