package ma.usmba.edoctorat.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Google peut renvoyer un Gmail avec des points ou des majuscules : c'est le meme compte. */
class OAuth2LoginHandlerTest {

    @Test
    void gmailSansPointsNiMajusculesNiPlus() {
        assertEquals("hasnaeelalaoui4@gmail.com", OAuth2LoginHandler.normaliserGmail("Hasnae.ElAlaoui4@gmail.com"));
        assertEquals("hasnaeelalaoui4@gmail.com", OAuth2LoginHandler.normaliserGmail("hasnaeelalaoui4+test@gmail.com"));
        assertEquals("hasnaeelalaoui4@gmail.com", OAuth2LoginHandler.normaliserGmail("hasnaeelalaoui4@googlemail.com"));
    }
}
