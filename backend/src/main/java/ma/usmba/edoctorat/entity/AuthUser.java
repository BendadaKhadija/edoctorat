package ma.usmba.edoctorat.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "auth_user")
@Getter @Setter @NoArgsConstructor
public class AuthUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 128)
    private String password;

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    @Column(name = "is_superuser", nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean superuser = false;

    @Column(nullable = false, length = 150)
    private String username;

    @Column(name = "first_name", nullable = false, length = 150)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 150)
    private String lastName;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(name = "is_staff", nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean staff = false;

    @Column(name = "is_active", nullable = false, columnDefinition = "TINYINT(1)")
    private Boolean active = true;

    @Column(name = "date_joined", nullable = false)
    private LocalDateTime dateJoined;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "auth_user_groups",
            joinColumns = @JoinColumn(name = "user_id"),
            inverseJoinColumns = @JoinColumn(name = "group_id"))
    private Set<AuthGroup> groups = new HashSet<>();
}
