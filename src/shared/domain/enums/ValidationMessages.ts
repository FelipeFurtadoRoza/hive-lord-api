export const ValidationMessages = {
    IS_STRING: "Este campo deve ser um texto válido.",
    IS_NOT_EMPTY: "Este campo não pode estar vazio.",
    IS_NUMBER: "Este campo deve ser um formato numérico válido.",
    IS_POSITIVE: "Este campo deve ser um número positivo maior que zero.",
    IS_EMAIL: "O e-mail fornecido não possui um formato válido.",
    IS_URL: "O link fornecido não é uma URL válida.",
    IS_BOOLEAN: "Este campo deve ser do tipo booleano (verdadeiro ou falso).",
    IS_ARRAY: "Este campo deve ser uma lista (array) de itens.",

    MIN_LENGTH: (min: number) => `Este campo deve conter no mínimo ${min} caracteres.`,
    MAX_LENGTH: (max: number) => `Este campo pode conter no máximo ${max} caracteres.`,
    MIN_VALUE: (min: number) => `O valor mínimo permitido é ${min}.`,
    ARRAY_MIN_SIZE: (min: number) => `A lista deve conter pelo menos ${min} item(s).`,

    PASSWORD_WEAK: "A senha deve conter pelo menos uma letra maiúscula, uma minúscula e um número.",
};