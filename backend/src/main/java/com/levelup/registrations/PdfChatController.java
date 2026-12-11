package com.levelup.registrations;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.IOException;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class PdfChatController {
    private final PdfChatService chat;

    PdfChatController(PdfChatService chat) {
        this.chat = chat;
    }

    record Question(@NotBlank @Size(max = 500) String question, @Size(max = 500) String previousQuestion) {}

    @PostMapping("/api/chat")
    ResponseEntity<PdfChatService.Answer> ask(@Valid @RequestBody Question request) throws IOException, InterruptedException {
        String previousQuestion = request.previousQuestion() == null ? "" : request.previousQuestion().strip();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
            .body(chat.answer(request.question().strip(), previousQuestion));
    }

    @ExceptionHandler({IOException.class, InterruptedException.class})
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    Map<String, String> unavailable() {
        return Map.of("message", "The chatbot is temporarily unavailable. Please try again.");
    }
}
