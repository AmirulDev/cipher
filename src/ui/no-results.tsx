import { useListQuery } from "../lib/list-query";
import { Button } from "./button";
import { type EmptyGhost, type EmptySize, EmptyState } from "./empty";

/** The empty slot of a list searched or filtered to nothing, with an action that clears the narrowing. */
export const NoResultsState = ({
  filters,
  onClear,
  size,
  ghost,
}: {
  /** Names filters rather than the search. Inside a ListQueryScope it defaults to whether a FilterBar filter is applied. */
  filters?: boolean;
  /** Clears the search and filters. Without it there is no action. */
  onClear?: () => void;
  size?: EmptySize;
  ghost?: EmptyGhost;
}) => {
  const query = useListQuery();
  const byFilters = filters ?? Boolean(query && query.filters > 0);
  return (
    <EmptyState
      size={size}
      ghost={ghost}
      icon="search"
      title={
        byFilters
          ? "No results match your filters"
          : "No results match your search"
      }
      actions={
        onClear && (
          <Button variant="outline" onClick={onClear}>
            {byFilters ? "Clear filters" : "Clear search"}
          </Button>
        )
      }
    />
  );
};
