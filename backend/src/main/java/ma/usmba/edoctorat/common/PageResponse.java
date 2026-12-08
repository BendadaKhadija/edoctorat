package ma.usmba.edoctorat.common;

import org.springframework.data.domain.Page;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.function.Function;

/**
 * Réponse paginée commune : {count, next, previous, results}
 * (même format que Result<T> de l'ancien front Angular).
 *
 * Exemple dans un contrôleur :
 *   Page<Sujet> page = sujetRepository.findByPublierTrue(OffsetPageRequest.of(limit, offset));
 *   return PageResponse.of(page, SujetDto::from);
 */
public record PageResponse<T>(long count, String next, String previous, List<T> results) {

    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        List<T> results = page.getContent().stream().map(mapper).toList();
        long offset = page.getPageable().getOffset();
        int limit = page.getPageable().getPageSize();
        long total = page.getTotalElements();

        String next = offset + limit < total ? link(limit, offset + limit) : null;
        String previous = offset > 0 ? link(limit, Math.max(offset - limit, 0)) : null;
        return new PageResponse<>(total, next, previous, results);
    }

    public static <T> PageResponse<T> of(Page<T> page) {
        return of(page, Function.identity());
    }

    private static String link(int limit, long offset) {
        return ServletUriComponentsBuilder.fromCurrentRequest()
                .replaceQueryParam("limit", limit)
                .replaceQueryParam("offset", offset)
                .toUriString();
    }
}
