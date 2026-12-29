package ma.usmba.edoctorat.security;

import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.publics.PublicController;
import ma.usmba.edoctorat.publics.PublicService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Avec app.https=true, une requête HTTP est redirigée vers HTTPS. */
@WebMvcTest(PublicController.class)
@Import({SecurityConfig.class, JwtService.class, SecurityErrorWriter.class, FileStorageService.class})
@TestPropertySource(properties = {
        "app.https=true",
        "app.http-port=8082",
        "server.port=8443",
        "app.hsts=true",
        "app.upload-dir=target/test-uploads",
        "app.jwt.secret=qa-only-test-key-that-is-at-least-32-bytes"
})
class HttpsRedirectionTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PublicService publicService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void httpEstRedirigeVersHttps() throws Exception {
        mockMvc.perform(get("http://localhost:8082/api/get-calendrier/"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("https://localhost:8443/api/get-calendrier/"));
    }

    @Test
    void httpsRepondDirectementAvecHsts() throws Exception {
        mockMvc.perform(get("https://localhost:8443/api/get-calendrier/"))
                .andExpect(status().isOk())
                .andExpect(header().exists("Strict-Transport-Security"));
    }
}
