import { useState, useEffect } from "react";
import api from "../services/api";
export default function useData(path) {
  const [rev, set] = useState(0),
    [state, save] = useState({});
  useEffect(() => {
    let live = true;
    if (path)
      api
        .get(path)
        .then((data) => live && save({ data, path, rev }))
        .catch((e) => live && save({ error: e.message, path, rev }));
    return () => {
      live = false;
    };
  }, [path, rev]);
  return {
    ...(state.path === path && state.rev === rev ? state : {}),
    reload: () => set((v) => v + 1),
  };
}
