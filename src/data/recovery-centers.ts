// Centre de recuperare din adicții în România.
// Sursa: lista publică CETTT „Sf. Stelian" (centru terapeutic de stat acreditat)
// + date proprii verificate. Fără nume de persoane. Verificat telefonic de
// administrator înainte de publicare — datele se pot schimba, disclaimer în UI.
// Refresh manual: editează acest fișier (sursele externe nu au API).

export type CenterKind = 'rezidential' | 'ambulatoriu' | 'postcura' | 'preventie'

export interface RecoveryCenter {
  id: string
  name: string
  city: string
  address: string
  phones: string[]
  email?: string
  website?: string
  kind: CenterKind
  audience: string // bărbați / femei / mixt / tineri
  description: string
}

export const RECOVERY_CENTERS: RecoveryCenter[] = [
  {
    id: 'cora-iasi',
    name: 'CORA „Sf. Maximilian” — Centrul Ortodox de Recuperare din Adicții',
    city: 'Iași',
    address: 'Str. Vasile Lupu 40',
    phones: [],
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Proiect al Arhiepiscopiei Iașilor. Tratament și suport pentru dependențe: alcool, jocuri de noroc, droguri.',
  },
  {
    id: 'oxigen-bacau',
    name: 'Centrul Oxigen',
    city: 'Luncani, jud. Bacău',
    address: '607317',
    phones: ['0749 775 819', '0755 855 397'],
    email: 'centruloxigen@yahoo.com',
    website: 'https://centruloxigen.ro',
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Tratament rezidențial pentru dependențe de alcool, droguri și jocuri de noroc. Suport pentru depresie și anxietate.',
  },
  {
    id: 'izvorul-tamaduirii-bacau',
    name: 'Centrul Rezidențial Izvorul Tămăduirii',
    city: 'Bacău (Bogdan Vodă, Săucești)',
    address: 'Str. 9 Mai 94',
    phones: ['0744 156 183'],
    email: 'contact@centrulizvorultamaduirii.ro',
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Centru rezidențial de recuperare post-cură.',
  },
  {
    id: 'nazaret-sibiu',
    name: 'Centrul de Tratament „Nazaret”',
    city: 'Șura Mică (Sibiu)',
    address: 'Șos. Sibiului 141',
    phones: ['0269 577 316', '0269 560 960'],
    email: 'office@tratament-dependenta.ro',
    website: 'https://tratament-dependenta.ro',
    kind: 'rezidential',
    audience: 'bărbați și femei',
    description: 'Tratament pentru bărbați și femei cu dependențe.',
  },
  {
    id: 'teen-challenge-gradistea',
    name: 'Teen Challenge (bărbați)',
    city: 'Grădiștea (Ilfov)',
    address: 'Str. Primăriei 31',
    phones: ['0746 243 968', '0730 071 681'],
    kind: 'rezidential',
    audience: 'bărbați',
    description: 'Program rezidențial de recuperare pentru bărbați.',
  },
  {
    id: 'house-of-joy-balotesti',
    name: '„House of Joy” — centru pentru fete (Teen Challenge)',
    city: 'Balotești (Ilfov)',
    address: '',
    phones: ['0759 044 129', '0729 676 158'],
    kind: 'rezidential',
    audience: 'femei',
    description: 'Program rezidențial de recuperare pentru femei.',
  },
  {
    id: 'teen-challenge-cluj',
    name: 'Teen Challenge Cluj (băieți)',
    city: 'Cluj-Napoca',
    address: 'Str. Baladei 25',
    phones: ['0748 792 455', '0743 762 922'],
    kind: 'rezidential',
    audience: 'bărbați',
    description: 'Program rezidențial de recuperare pentru băieți/tineri.',
  },
  {
    id: 'tc-smart-bucuresti',
    name: 'TC Smart — prevenție pentru tineri (Teen Challenge)',
    city: 'București, sector 3',
    address: 'Str. Ion Minulescu 67–93',
    phones: ['0752 567 155', '0758 823 828'],
    kind: 'preventie',
    audience: 'tineri',
    description: 'Program de prevenție și educare împotriva dependențelor pentru tineri.',
  },
  {
    id: 'tc-smart-satu-mare',
    name: 'TC Smart Satu Mare (Teen Challenge)',
    city: 'Satu Mare',
    address: '',
    phones: ['0726 101 377'],
    kind: 'preventie',
    audience: 'tineri',
    description: 'Program de prevenție și educare împotriva dependențelor.',
  },
  {
    id: 'social-med-targu-mures',
    name: 'Social Med',
    city: 'Târgu Mureș',
    address: 'Str. Posada 35',
    phones: ['0771 003 000'],
    email: 'help@narcomani.ro',
    kind: 'ambulatoriu',
    audience: 'mixt',
    description: 'Asistență pentru persoane cu dependențe.',
  },
  {
    id: 'laura-catana-pianu',
    name: 'Centrul Medical Laura Cătană',
    city: 'Pianu de Jos (Alba)',
    address: 'Str. Horea 148A',
    phones: ['0746 287 101'],
    email: 'office@doctor-psi.ro',
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Centru medical pentru tratamentul dependențelor.',
  },
  {
    id: 'eurosan-cluj',
    name: 'Eurosan Clinic 1',
    city: 'Cluj-Napoca',
    address: 'Aleea Nectarului 8',
    phones: ['0364 267 902', '0773 996 048'],
    email: 'receptie.eurosanclinic@yahoo.com',
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Clinică privată pentru tratamentul dependențelor.',
  },
  {
    id: 'eurosan-slanic',
    name: 'Eurosan Clinic 2',
    city: 'Slănic-Moldova',
    address: 'Str. Ion Creangă 1',
    phones: ['0771 182 598'],
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Clinică privată pentru tratamentul dependențelor.',
  },
  {
    id: 'codrii-vlasinului-ciucea',
    name: 'Centrul de Terapie Post-cură Resort Codrii Vlăsinului',
    city: 'Vânători-Ciucea (Cluj)',
    address: 'Str. Principală 74A',
    phones: ['0773 996 048'],
    kind: 'postcura',
    audience: 'mixt',
    description: 'Terapie post-cură și recuperare.',
  },
  {
    id: 'clinica-independent-prahova',
    name: 'Clinica Independent (Chitorani)',
    city: 'Bucov, Valea Orlei (Prahova)',
    address: 'Nr. 42',
    phones: ['0744 533 833'],
    email: 'clinica.independent@gmail.com',
    website: 'https://www.clinicaindependent.com',
    kind: 'rezidential',
    audience: 'mixt',
    description: 'Clinică privată de dezintoxicare și recuperare.',
  },
  {
    id: 'creaativ-campina',
    name: 'CREAATiV — recuperare și educație împotriva adicțiilor',
    city: 'Câmpina (Prahova)',
    address: 'Str. Voila 114',
    phones: ['0344 101 118'],
    email: 'secretariat@spitalulvoila.ro',
    kind: 'rezidential',
    audience: 'tineri',
    description: 'Centru de recuperare și educație pentru adolescenți și tineri.',
  },
  {
    id: 'casa-alba-sfdimitrie',
    name: 'Centrul de zi „Casa Albă” — Programul Sf. Dimitrie',
    city: 'Cluj-Napoca',
    address: 'Str. Salcâmului 20',
    phones: ['0755 683 330'],
    email: 'contact@sfdimitrie.ro',
    website: 'https://sfdimitrie.ro',
    kind: 'ambulatoriu',
    audience: 'mixt',
    description: 'Consiliere în adicții, centru de zi — 25 de ani de experiență. Program ambulatoriu + grupuri de suport.',
  },
]

export function mapsQuery(c: RecoveryCenter): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${c.address ? c.address + ', ' : ''}${c.city}, România`,
  )}`
}

export const CENTERS_SOURCE = 'https://cetttsfantulstelian.ro/lista-centrelor-post-cura-si-recuperare-dupa-adictii/'
