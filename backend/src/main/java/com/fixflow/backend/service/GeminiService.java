
package com.fixflow.backend.service;

import com.fixflow.backend.entity.Complaint;
import com.fixflow.backend.repository.ComplaintRepository;
import com.google.genai.Client;
import com.google.genai.types.GenerateContentResponse;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import org.springframework.stereotype.Service;

import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class GeminiService {

    private final Client geminiClient;
    private final ComplaintRepository complaintRepository;

    private final Gson gson = new Gson();

    public GeminiService(
            Client geminiClient,
            ComplaintRepository complaintRepository) {

        this.geminiClient = geminiClient;
        this.complaintRepository = complaintRepository;
    }

    // Test Gemini connection
    public String testGemini() {

        System.out.println("Sending request to Gemini...");

        String prompt = """
                You are an AI assistant for FixFlow,
                an AI-powered complaint management platform.

                Briefly introduce yourself and explain
                how you can help analyze customer complaints.
                """;

        GenerateContentResponse response =
                geminiClient.models.generateContent(
                        "gemini-3.5-flash-lite",
                        prompt,
                        null
                );

        System.out.println("Gemini response received!");

        return response.text();
    }

    // Generate AI report for an organization
    public Map<String, Object> generateComplaintReport(
            Long organizationId) {

        System.out.println("Fetching organization complaints...");

        List<Complaint> complaints =
                complaintRepository
                        .findByOrganization_IdOrderByCreatedAtDesc(
                                organizationId
                        );

        if (complaints.isEmpty()) {
            return Map.of(
                    "groups", new ArrayList<>(),
                    "message", "No complaints found for this organization."
            );
        }

        // Prepare complaint data for Gemini
        List<Map<String, Object>> complaintData =
                new ArrayList<>();

        for (Complaint complaint : complaints) {

            Map<String, Object> data =
                    new LinkedHashMap<>();

            data.put("id", complaint.getId());
            data.put("title", complaint.getTitle());
            data.put("category", complaint.getCategory());
            data.put("description", complaint.getDescription());
            data.put("status", complaint.getStatus());

            complaintData.add(data);
        }

        String complaintJson = gson.toJson(complaintData);

        String prompt = """
                You are FixFlow's AI complaint analysis system.

                Analyze the following complaints.

                Your tasks:

                1. Identify complaints describing the same or
                   closely related issue.
                2. Group similar complaints together.
                3. Include every complaint ID exactly once.
                4. Generate one meaningful summary for each group.
                5. Classify severity separately from priority.

                Severity means how serious the issue or its impact is.
                Allowed values: LOW, MEDIUM, HIGH, CRITICAL.

                Priority means how urgently the organization
                should address the issue.
                Allowed values: LOW, MEDIUM, HIGH, URGENT.

                Return ONLY valid JSON.
                Do not include markdown or explanations outside JSON.

                Use exactly this structure:

                {
                  "groups": [
                    {
                      "groupTitle": "Issue title",
                      "complaintIds": [1, 2],
                      "summary": "Combined summary of the complaints",
                      "severity": "HIGH",
                      "severityReason": "Reason for severity",
                      "priority": "URGENT",
                      "priorityReason": "Reason for priority"
                    }
                  ]
                }

                Complaint data:
                """ + complaintJson;

        System.out.println("Sending complaint data to Gemini...");

        GenerateContentResponse response =
                geminiClient.models.generateContent(
                        "gemini-3.5-flash-lite",
                        prompt,
                        null
                );

        System.out.println("AI report received!");

        String result = response.text();

        if (result == null || result.isBlank()) {
            throw new RuntimeException(
                    "Gemini returned an empty response."
            );
        }

        // Remove markdown code fences if Gemini adds them
        result = result.trim();

        if (result.startsWith("```")) {
            result = result.replaceFirst("^```(?:json)?\\s*", "");
            result = result.replaceFirst("\\s*```$", "");
        }

        Type responseType =
                new TypeToken<Map<String, Object>>() {}.getType();

        return gson.fromJson(result, responseType);
    }
}
