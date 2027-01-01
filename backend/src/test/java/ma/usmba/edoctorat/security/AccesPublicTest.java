package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.publics.PublicController;
import ma.usmba.edoctorat.publics.PublicService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Avec la vraie sécurité : les pages publiques répondent sans jeton, le reste répond 401. */
@WebMvcTest(PublicController.class)
@Import({SecurityConfig.class, JwtService.class, SecurityErrorWriter.class, FileStorageService.class})
@TestPropertySource(properties = {
        "app.security.dev-mode=false",
        "app.https=false",
        "app.upload-dir=target/test-uploads",
        "app.jwt.secret=qa-only-test-key-that-is-at-least-32-bytes"
})
class AccesPublicTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PublicService publicService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @ParameterizedTest
    @ValueSource(strings = {"/api/formation-doctorale/", "/api/get_labo_candidat/",
            "/api/get-calendrier/", "/api/get-base-config/"})
    void pagePubliqueSansJeton(String url) throws Exception {
        mockMvc.perform(get(url)).andExpect(status().isOk());
    }

    @Test
    void autrePageSansJetonRepond401() throws Exception {
        mockMvc.perform(get("/api/sujets/")).andExpect(status().isUnauthorized());
    }
}
