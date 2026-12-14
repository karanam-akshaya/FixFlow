
package com.fixflow.backend.controller;

import com.fixflow.backend.service.GeminiService;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class GeminiTestController {

    private final GeminiService geminiService;

    public GeminiTestController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    // Test Gemini connection
    @GetMapping("/test")
    public Map<String, String> testGemini() {

        String response = geminiService.testGemini();

        return Map.of("message", response);
    }

    // Generate complaint report
    @GetMapping("/organization/{organizationId}/report")
    public Map<String, Object> generateReport(
            @PathVariable Long organizationId) {

        return geminiService.generateComplaintReport(
                organizationId
        );
    }
}

