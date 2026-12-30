import { useCallback, useEffect, useRef, useState } from "react";

const INITIAL_STATE = {
  data: [],
  pagination: { total: 0, page: 1, pages: 0 },
  facets: null,
  summary: null,
  loading: true,
  refreshing: false,
  error: "",
};

// Loads one server-paginated workspace page. A request sequence number ensures
// a slower, older response can never overwrite a newer search/filter/page.
export default function useWorkspaceList(loader, params) {
  const [state, setState] = useState(INITIAL_STATE);
  const [reloadKey, setReloadKey] = useState(0);
  const requestSequence = useRef(0);
  const hasLoaded = useRef(false);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    const requestId = ++requestSequence.current;
    const parsedParams = JSON.parse(paramsKey);
    let active = true;

    setState((current) => ({
      ...current,
      loading: !hasLoaded.current,
      refreshing: hasLoaded.current,
      error: "",
    }));

    Promise.resolve()
      .then(() => loaderRef.current(parsedParams))
      .then((result) => {
        if (!active || requestSequence.current !== requestId) return;
        hasLoaded.current = true;
        setState({
          data: result?.data || [],
          pagination: result?.pagination || {
            total: 0,
            page: parsedParams.page || 1,
            pages: 0,
          },
          facets: result?.facets || null,
          summary: result?.summary || null,
          loading: false,
          refreshing: false,
          error: "",
        });
      })
      .catch((error) => {
        if (!active || requestSequence.current !== requestId) return;
        setState((current) => ({
          ...current,
          loading: false,
          refreshing: false,
          error: error?.message || "Unable to load records.",
        }));
      });

    return () => {
      active = false;
    };
  }, [paramsKey, reloadKey]);

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  return { ...state, reload };
}
