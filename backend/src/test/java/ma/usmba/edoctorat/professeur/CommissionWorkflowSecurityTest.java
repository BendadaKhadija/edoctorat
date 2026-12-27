package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.professeur.dto.SelectionDto;
import ma.usmba.edoctorat.security.JwtService;
import ma.usmba.edoctorat.security.MethodSecurityConfig;
import ma.usmba.edoctorat.security.Roles;
import ma.usmba.edoctorat.security.SecurityConfig;
import ma.usmba.edoctorat.security.SecurityErrorWriter;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.io.IOException;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CommissionWorkflowController.class)
@Import({SecurityConfig.class, MethodSecurityConfig.class, JwtService.class, SecurityErrorWriter.class,
        CommissionWorkflowSecurityTest.TestBeans.class})
@TestPropertySource(properties = {
        "app.security.dev-mode=false",
        "app.https=false",
        "app.jwt.secret=qa-only-test-key-that-is-at-least-32-bytes",
        "app.frontend-urls=http://localhost:5173"
})
class CommissionWorkflowSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private CommissionWorkflowService service;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void requeteAnonymeEstRefuseeAvec401() throws Exception {
        mockMvc.perform(get("/api/commissions/1/sujets/2/selection/"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(service);
    }

    @Test
    void professeurAvecJwtPeutAccederAuControleur() throws Exception {
        when(service.candidatsSelection(1L, 2L))
                .thenReturn(new SelectionDto(1L, 2L, false, List.of()));

        mockMvc.perform(get("/api/commissions/1/sujets/2/selection/")
                        .header("Authorization", bearer(Roles.depuisGroupe("professeur"))))
                .andExpect(status().isOk());
        verify(service).candidatsSelection(1L, 2L);
    }

    @Test
    void directeurDeLaboNePeutPasAppelerLeWorkflowProfesseur() throws Exception {
        mockMvc.perform(get("/api/commissions/1/sujets/2/selection/")
                        .header("Authorization", bearer("ROLE_DIRECTEUR_LABO")))
                .andExpect(status().isForbidden());
        verifyNoInteractions(service);
    }

    private String bearer(String role) {
        return "Bearer " + jwtService.creerAccess("qa-user", List.of(role));
    }

    @TestConfiguration
    static class TestBeans {
        @Bean
        FileStorageService fileStorageService() throws IOException {
            return new FileStorageService("target/test-uploads");
        }
    }
}
