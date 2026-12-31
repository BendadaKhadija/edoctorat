package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.entity.AuthUser;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.professeur.dto.ProfilRequest;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ProfilServiceTest {

    private final CurrentUserService currentUser = mock(CurrentUserService.class);
    private final FileStorageService fichiers = mock(FileStorageService.class);
    private final ProfilService service = new ProfilService(currentUser, mock(SujetRepository.class), fichiers);
    private final Professeur professeur = new Professeur();

    @BeforeEach
    void preparer() {
        AuthUser user = new AuthUser();
        user.setEmail("prof@usmba.ac.ma");
        user.setLastName("Ancien");
        user.setFirstName("Nom");
        professeur.setId(7L);
        professeur.setUser(user);
        professeur.setPathPhoto("photos/ancienne.png");
        when(currentUser.getCurrentProfesseur()).thenReturn(professeur);
        when(fichiers.store(any(), eq("photos"))).thenReturn("photos/nouvelle.png");
    }

    private static ProfilRequest requete(Boolean supprimerPhoto) {
        return new ProfilRequest(" El Alaoui ", "Hasnae", " ", "PES", "Informatique", supprimerPhoto);
    }

    private static MockMultipartFile image() throws IOException {
        ByteArrayOutputStream png = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2, 2, BufferedImage.TYPE_INT_RGB), "png", png);
        return new MockMultipartFile("photo", "moi.PNG", "image/png", png.toByteArray());
    }

    @Test
    void modifieLesChampsEtConserveLaPhotoEtLEmail() {
        var profil = service.modifier(requete(null), null);

        assertEquals("El Alaoui", profil.nom());
        assertEquals("Informatique", profil.specialite());
        assertNull(profil.telephone());
        assertEquals("prof@usmba.ac.ma", profil.email());
        assertEquals("photos/ancienne.png", profil.pathPhoto());
        verify(fichiers, never()).delete(any());
    }

    @Test
    void remplaceLaPhotoPuisSupprimeLAncienne() throws IOException {
        assertEquals("photos/nouvelle.png", service.modifier(requete(null), image()).pathPhoto());
        verify(fichiers).delete("photos/ancienne.png");
    }

    @Test
    void supprimeLaPhoto() {
        assertNull(service.modifier(requete(true), null).pathPhoto());
        verify(fichiers).delete("photos/ancienne.png");
    }

    @Test
    void refuseUnFichierQuiNEstPasUneImage() {
        var faux = new MockMultipartFile("photo", "moi.png", "image/png", "pas une image".getBytes());

        assertThrows(BusinessException.class, () -> service.modifier(requete(null), faux));
        verify(fichiers, never()).store(any(), any());
        assertEquals("photos/ancienne.png", professeur.getPathPhoto());
    }
}
