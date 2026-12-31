package ma.usmba.edoctorat.professeur;

import ma.usmba.edoctorat.common.BusinessException;
import ma.usmba.edoctorat.common.GlobalExceptionHandler;
import ma.usmba.edoctorat.common.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

class P4HttpStatusTest {

    @Test
    void suppressionProfesseurRetourne204() throws Exception {
        ProfesseurService service = mock(ProfesseurService.class);
        MockMvc mockMvc = standaloneSetup(new ProfesseurController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        mockMvc.perform(delete("/api/sujets/25/"))
                .andExpect(status().isNoContent());

        verify(service).supprimerSujet(25L);
    }

    @Test
    void ressourceAbsenteRetourne404() throws Exception {
        ProfesseurService service = mock(ProfesseurService.class);
        when(service.pvSujet(99L, null, LanguePv.FR)).thenThrow(ResourceNotFoundException.of("Sujet", 99L));
        MockMvc mockMvc = standaloneSetup(new ProfesseurController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        mockMvc.perform(get("/api/pv/sujet/99/"))
                .andExpect(status().isNotFound());
    }

    @Test
    void langueDePvInconnueRetourne400() throws Exception {
        MockMvc mockMvc = standaloneSetup(new ProfesseurController(mock(ProfesseurService.class)))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        mockMvc.perform(get("/api/pv/sujet/33/").param("langue", "xx"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void validationVerrouilleeRetourne409() throws Exception {
        CommissionWorkflowService service = mock(CommissionWorkflowService.class);
        when(service.validerEtNotifier(1L, 2L))
                .thenThrow(new BusinessException(HttpStatus.CONFLICT, "Selection verrouillee"));
        MockMvc mockMvc = standaloneSetup(new CommissionWorkflowController(service))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        mockMvc.perform(post("/api/commissions/1/sujets/2/selection/valider/"))
                .andExpect(status().isConflict());
    }
}
