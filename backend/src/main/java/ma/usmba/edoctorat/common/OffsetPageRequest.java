package ma.usmba.edoctorat.common;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/**
 * Pagination par limit/offset (format de l'ancien front : ?limit=50&offset=0).
 * Utilisation dans un contrôleur :
 *   Pageable pageable = OffsetPageRequest.of(limit, offset);
 */
public class OffsetPageRequest implements Pageable {

    public static final int DEFAULT_LIMIT = 50;
    public static final int MAX_LIMIT = 200;

    private final int limit;
    private final long offset;
    private final Sort sort;

    private OffsetPageRequest(int limit, long offset, Sort sort) {
        this.limit = Math.min(Math.max(limit, 1), MAX_LIMIT);
        this.offset = Math.max(offset, 0);
        this.sort = sort;
    }

    public static OffsetPageRequest of(Integer limit, Integer offset) {
        return of(limit, offset, Sort.by("id"));
    }

    public static OffsetPageRequest of(Integer limit, Integer offset, Sort sort) {
        return new OffsetPageRequest(limit == null ? DEFAULT_LIMIT : limit,
                offset == null ? 0 : offset, sort);
    }

    @Override public int getPageNumber() { return (int) (offset / limit); }
    @Override public int getPageSize() { return limit; }
    @Override public long getOffset() { return offset; }
    @Override public Sort getSort() { return sort; }

    @Override public Pageable next() { return new OffsetPageRequest(limit, offset + limit, sort); }

    @Override public Pageable previousOrFirst() {
        return hasPrevious() ? new OffsetPageRequest(limit, Math.max(offset - limit, 0), sort) : first();
    }

    @Override public Pageable first() { return new OffsetPageRequest(limit, 0, sort); }

    @Override public Pageable withPage(int pageNumber) {
        return new OffsetPageRequest(limit, (long) pageNumber * limit, sort);
    }

    @Override public boolean hasPrevious() { return offset > 0; }
}
