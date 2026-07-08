export type TvModelId = "elektron" | "rubin" | "yunost"

export interface TvModelSpec {
  id: TvModelId
  /** Название в настройках */
  name: string
  /** Надпись на корпусе */
  brandLabel: string
  /** Класс модели на .tv-case (переопределяет --tv-* переменные) */
  className: string
  /** Градиент корпуса для превью-свотча в настройках */
  swatch: string
}

export const TV_MODELS: Record<TvModelId, TvModelSpec> = {
  elektron: {
    id: "elektron",
    name: "Электрон",
    brandLabel: "Электрон",
    className: "",
    swatch: "linear-gradient(160deg,#b9b3a4,#a49e8f 42%,#8f8a7c)",
  },
  rubin: {
    id: "rubin",
    name: "Рубин",
    brandLabel: "Рубин",
    className: "tv-model-rubin",
    swatch: "linear-gradient(160deg,#7a5230,#5a381d 45%,#3e2512)",
  },
  yunost: {
    id: "yunost",
    name: "Юность",
    brandLabel: "Юность",
    className: "tv-model-yunost",
    swatch: "linear-gradient(160deg,#d8523c,#bf3a28 45%,#992b1d)",
  },
}

export const TV_MODEL_LIST: TvModelSpec[] = Object.values(TV_MODELS)

export const DEFAULT_TV_MODEL: TvModelId = "elektron"

export function isTvModelId(value: unknown): value is TvModelId {
  return typeof value === "string" && value in TV_MODELS
}
