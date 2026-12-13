export const AUTH_FORM_VALIDATION = {
  mode: "onBlur" as const,
};

export const WIZARD_FORM_VALIDATION = {
  mode: "onSubmit" as const,
  reValidateMode: "onChange" as const,
};
