package ma.usmba.edoctorat.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Enregistre les fichiers envoyés (CV, photo, diplômes...) dans uploads/<dossier>/
 * et renvoie le chemin relatif à mettre en base (pathCv, pathPhoto, pathFile).
 * Les fichiers sont ensuite lisibles sous /media/<chemin> (voir WebConfig).
 *
 * Exemple : String path = fileStorageService.store(cv, "cv");   // -> "cv/3f2a...e1.pdf"
 */
@Service
public class FileStorageService {

    private static final Set<String> EXTENSIONS = Set.of("pdf", "jpg", "jpeg", "png");

    private final Path root;

    public FileStorageService(@Value("${app.upload-dir:uploads}") String uploadDir) throws IOException {
        this.root = Path.of(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    public String store(MultipartFile file, String dossier) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Fichier vide");
        }
        String extension = extension(file.getOriginalFilename());
        if (!EXTENSIONS.contains(extension)) {
            throw new BusinessException("Type de fichier non autorisé (pdf, jpg, jpeg, png)");
        }
        String relative = safeFolder(dossier) + "/" + UUID.randomUUID() + "." + extension;
        Path target = resolve(relative);
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(target.getParent());
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Impossible d'enregistrer le fichier", e);
        }
        return relative;
    }

    /** Supprime un fichier enregistré (ne fait rien si le chemin est vide). */
    public void delete(String relativePath) {
        if (relativePath == null || relativePath.isBlank()) {
            return;
        }
        try {
            Files.deleteIfExists(resolve(relativePath));
        } catch (IOException e) {
            throw new IllegalStateException("Impossible de supprimer le fichier", e);
        }
    }

    public Path getRoot() {
        return root;
    }

    private Path resolve(String relativePath) {
        Path path = root.resolve(relativePath).normalize();
        if (!path.startsWith(root)) {
            throw new BusinessException("Chemin de fichier invalide");
        }
        return path;
    }

    private static String extension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
    }

    private static String safeFolder(String dossier) {
        if (dossier == null || !dossier.matches("[a-z0-9_-]+")) {
            throw new IllegalArgumentException("Nom de dossier invalide : " + dossier);
        }
        return dossier;
    }
}
