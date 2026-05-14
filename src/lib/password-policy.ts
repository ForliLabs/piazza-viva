export const PASSWORD_MIN_LENGTH = 10;

const PASSWORD_RULES = [
  {
    id: "length",
    label: `Almeno ${PASSWORD_MIN_LENGTH} caratteri`,
    test: (password: string) => password.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "lowercase",
    label: "Una lettera minuscola",
    test: (password: string) => /[a-z]/.test(password),
  },
  {
    id: "uppercase",
    label: "Una lettera maiuscola",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    id: "number",
    label: "Un numero",
    test: (password: string) => /\d/.test(password),
  },
] as const;

export type PasswordRuleStatus = {
  id: (typeof PASSWORD_RULES)[number]["id"];
  label: string;
  met: boolean;
};

export function getPasswordRuleStatuses(password: string): PasswordRuleStatus[] {
  return PASSWORD_RULES.map((rule) => ({
    id: rule.id,
    label: rule.label,
    met: rule.test(password),
  }));
}

export function isStrongPassword(password: string): boolean {
  return getPasswordRuleStatuses(password).every((rule) => rule.met);
}

export function getPasswordPolicyMessage(password: string): string {
  const unmetRules = getPasswordRuleStatuses(password)
    .filter((rule) => !rule.met)
    .map((rule) => rule.label.toLowerCase());

  if (unmetRules.length === 0) {
    return "Password valida.";
  }

  return `La password deve includere: ${unmetRules.join(", ")}.`;
}
