package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.FileStorageService;
import ma.usmba.edoctorat.entity.Professeur;
import ma.usmba.edoctorat.professeur.dto.ProfilProfesseurDto;
import ma.usmba.edoctorat.professeur.dto.ProfilRequest;
import ma.usmba.edoctorat.repository.SujetRepository;
import ma.usmba.edoctorat.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

/** Profil de l'utilisateur connecté : le même enregistrement pour l'espace professeur et l'espace laboratoire. */
@Service
@Transactional(readOnly = true)
public class ProfilService {

    private final CurrentUserService currentUserService;
    private final SujetRepository sujetRepository;
    private final FileStorageService fileStorageService;

    public ProfilService(CurrentUserService currentUserService, SujetRepository sujetRepository,
                         FileStorageService fileStorageService) {
        this.currentUserService = currentUserService;
        this.sujetRepository = sujetRepository;
        this.fileStorageService = fileStorageService;
    }

    public ProfilProfesseurDto profil() {
        return dto(currentUserService.getCurrentProfesseur());
    }

    @Transactional
    public ProfilProfesseurDto modifier(ProfilRequest requete, MultipartFile photo) {
        Professeur professeur = currentUserService.getCurrentProfesseur();
        String anciennePhoto = professeur.getPathPhoto();
        boolean nouvellePhoto = photo != null && !photo.isEmpty();
        if (nouvellePhoto) {
            verifierImage(photo);
            professeur.setPathPhoto(fileStorageService.store(photo, "photos"));
        } else if (Boolean.TRUE.equals(requete.supprimerPhoto())) {
            professeur.setPathPhoto(null);
        }
        professeur.getUser().setLastName(requete.nom().trim());
        professeur.getUser().setFirstName(requete.prenom().trim());
        professeur.setTelProfesseur(texte(requete.telephone()));
        professeur.setGrade(texte(requete.grade()));
        professeur.setSpecialite(texte(requete.specialite()));
        if (nouvellePhoto || professeur.getPathPhoto() == null) {
            fileStorageService.delete(anciennePhoto);
        }
        return dto(professeur);
    }

    private ProfilProfesseurDto dto(Professeur professeur) {
        return ProfilProfesseurDto.from(professeur, sujetRepository.countByProfesseurId(professeur.getId()));
    }

    /** L'extension ne suffit pas : on vérifie que le contenu est bien une image. */
    private static void verifierImage(MultipartFile photo) {
        String nom = photo.getOriginalFilename() == null ? "" : photo.getOriginalFilename().toLowerCase(Locale.ROOT);
        try (InputStream contenu = photo.getInputStream()) {
            if (nom.matches(".*\\.(jpg|jpeg|png)") && ImageIO.read(contenu) != null) return;
        } catch (IOException e) {
            // image illisible : même réponse qu'un mauvais format
        }
        throw new BusinessException("La photo doit être une image JPG ou PNG");
    }

    private static String texte(String valeur) {
        return valeur == null || valeur.isBlank() ? null : valeur.trim();
    }
}
