
package com.expensetracker.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.entity.User;
import com.expensetracker.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(
            String firstName,
            String lastName,
            String username,
            String password) {

        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Username is already taken."
            );
        }

        User user = new User();

        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setUsername(username);

        // Never save the original password.
        user.setPasswordHash(passwordEncoder.encode(password));

        user.setAuthProvider(User.AuthProvider.LOCAL);

        return userRepository.save(user);
    }


public User login(String username, String password) {
    User user = userRepository.findByUsername(username)
        .orElseThrow(() -> new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Invalid username or password."
        ));

    if (user.getPasswordHash() == null ||
        !passwordEncoder.matches(password, user.getPasswordHash())) {

        throw new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Invalid username or password."
        );
    }

    return user;
}

}
