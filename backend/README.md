# Backend — API Spring Boot

Responsable du socle : **Personne 1** (création du projet, entités, repositories, code commun).

## Création du projet (Personne 1, jour 1)

Sur [start.spring.io](https://start.spring.io) : Maven, Java 21, groupe `ma.usmba`, artefact `edoctorat`, dépendances Spring Web, Spring Data JPA, MySQL Driver, Validation, Spring Security, OAuth2 Client, Java Mail Sender, Lombok, Spring Boot DevTools. Décompresser le contenu ici, dans `backend/`.

Configuration de base (`src/main/resources/application.properties`) :

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/edoctorat
spring.jpa.hibernate.ddl-auto=validate
server.port=8443
```

Les mots de passe vont dans `application-local.properties` (ignoré par Git).

## Packages et propriétaires

| Package `ma.usmba.edoctorat.…` | Propriétaire |
| --- | --- |
| `entity`, `repository`, `common`, `publics`, `pole`, `ced`, `commission` | Personne 1 |
| `security`, `auth`, `scolarite` | Personne 2 |
| `candidat` | Personne 3 |
| `professeur`, `labo` | Personne 4 |

## Lancer

```bash
cd backend
./mvnw spring-boot:run        # Windows : mvnw.cmd spring-boot:run
```
