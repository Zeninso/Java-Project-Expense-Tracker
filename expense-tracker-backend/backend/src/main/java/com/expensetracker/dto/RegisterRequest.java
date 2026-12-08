
package com.expensetracker.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

    @NotBlank(message = "First name is required.")
    String firstName,

    @NotBlank(message = "Last name is required.")
    String lastName,

    @NotBlank(message = "Username is required.")
    @Size(min = 3, max = 50)
    String username,

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 100)
    String password

) {}
