import { useEffect, useState } from "react";
import { useAppSelector } from "../store/hooks";
import { getTranslations, loadTranslations, Translations } from "../translations";

export const useTranslation = (): Translations => {
  const language = useAppSelector((state) => state.language.language);
  const [t, setT] = useState<Translations>(() => getTranslations(language));

  useEffect(() => {
    if (language === "en") {
      setT(getTranslations("en"));
      return;
    }
    let cancelled = false;
    loadTranslations(language).then((loaded) => {
      if (!cancelled) {
        setT(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  return t;
};
