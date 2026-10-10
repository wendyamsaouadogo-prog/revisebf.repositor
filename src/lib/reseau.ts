import { useEffect, useState } from "react";

/** true quand le téléphone a Internet. */
export function useEnLigne() {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const maj = () => setOk(navigator.onLine);
    maj();
    window.addEventListener("online", maj);
    window.addEventListener("offline", maj);
    return () => { window.removeEventListener("online", maj); window.removeEventListener("offline", maj); };
  }, []);
  return ok;
}
