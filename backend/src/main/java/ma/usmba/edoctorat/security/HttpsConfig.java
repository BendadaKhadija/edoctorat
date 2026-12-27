package ma.usmba.edoctorat.security;

import org.apache.catalina.connector.Connector;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * HTTP → HTTPS (seulement si app.https=true).
 *
 * Le port principal (8443) parle HTTPS avec le certificat edoctorat.p12.
 * Un port ne peut pas parler les deux : on ouvre donc un second port en HTTP (app.http-port).
 * SecurityConfig redirige tout ce qui arrive sur ce second port vers HTTPS.
 */
@Configuration
@ConditionalOnProperty(name = "app.https", havingValue = "true")
public class HttpsConfig {

    @Bean
    public WebServerFactoryCustomizer<TomcatServletWebServerFactory> portHttp(
            @Value("${app.http-port}") int httpPort) {
        return tomcat -> {
            Connector http = new Connector(TomcatServletWebServerFactory.DEFAULT_PROTOCOL);
            http.setScheme("http");
            http.setPort(httpPort);
            http.setSecure(false);
            tomcat.addAdditionalConnectors(http);
        };
    }
}
