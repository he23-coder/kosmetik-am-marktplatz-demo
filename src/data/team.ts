/** Team laut veröffentlichter Seite „Das Team“. Es werden keine Personen ergänzt. */
export interface Member {
  readonly name: string;
  readonly role: string;
  readonly since: string;
  readonly focus: string;
}

export const team: readonly Member[] = [
  {
    name: "Nadja Gambino",
    role: "Dipl. Kosmetikerin und Gründerin des Studios",
    since: "Diplom seit 2000",
    focus: "Individuelle Beautybehandlungen, Maria Galland Behandlungen",
  },
  {
    name: "Susanne Eckert",
    role: "Dipl. Kosmetikerin",
    since: "Diplom seit 1982",
    focus: "Individuelle Beautybehandlungen, Maria Galland Behandlungen",
  },
];

export const teamIntro =
  "Unsere freundlichen Mitarbeiterinnen freuen sich, Sie in unserem Studio begrüßen zu dürfen.";
