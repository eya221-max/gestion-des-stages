package DevTec.Security;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {})

            .authorizeHttpRequests(auth -> auth

                // Login accessible à tous
                .requestMatchers("/api/comptes/login")
                    .permitAll()

                // Candidat : soumettre une candidature
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/candidatures"
                ).permitAll()

                // Administrateur : gérer les comptes
                .requestMatchers("/api/comptes/**")
                    .hasRole("ADMINISTRATEUR")

                // Mentor : consulter ses stagiaires acceptés
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/candidatures/mes-stagiaires"
                ).hasRole("MENTOR")

                // Agent RH : gérer les candidatures
                .requestMatchers("/api/candidatures/**")
                    .hasRole("AGENT_RH")

                // Agent RH : gérer les conventions
                .requestMatchers("/api/conventions/**")
                    .hasRole("AGENT_RH")

                // Catalogue des projets accessible à tous
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/projets",
                    "/api/projets/*"
                ).permitAll()

                // Agent RH : modifier la date limite
                .requestMatchers(
                    HttpMethod.PATCH,
                    "/api/projets/*/date-limite"
                ).hasRole("AGENT_RH")

                // Mentor : créer et modifier les projets
                .requestMatchers("/api/projets/**")
                    .hasRole("MENTOR")

                // Consultation des tâches
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/taches/**"
                ).hasAnyRole("MENTOR", "AGENT_RH")

                // Mentor : gérer les tâches
                .requestMatchers("/api/taches/**")
                    .hasRole("MENTOR")

                // Consultation des niveaux d'études
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/niveaux/**"
                ).permitAll()

                // Modification des niveaux
                .requestMatchers("/api/niveaux/**")
                    .authenticated()

                // Consultation des compétences
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/competences/**"
                ).permitAll()

                // Candidat : ajouter une nouvelle compétence
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/competences"
                ).permitAll()

                // Consultation des compétences des projets
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/competences-projets/**"
                ).permitAll()

                // Mentor : gérer les compétences des projets
                .requestMatchers("/api/competences-projets/**")
                    .hasRole("MENTOR")

                // Consultation des mentors
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/mentors/**"
                ).hasAnyRole(
                    "MENTOR",
                    "AGENT_RH",
                    "ADMINISTRATEUR"
                )

                // Agent RH : modifier le nom et la spécialité
                // du mentor
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/mentors/*"
                ).hasRole("AGENT_RH")

                // Administrateur : ajouter, supprimer
                // et associer les mentors aux comptes
                .requestMatchers("/api/mentors/**")
                    .hasRole("ADMINISTRATEUR")

                // Autres API
                .anyRequest().authenticated()
            )

            .httpBasic(basic -> {});

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    @Bean
    public UrlBasedCorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of(
            "http://localhost:3000"
        ));

        config.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "DELETE",
            "PATCH",
            "OPTIONS"
        ));

        config.setAllowedHeaders(List.of(
            "Authorization",
            "Content-Type"
        ));

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }
}