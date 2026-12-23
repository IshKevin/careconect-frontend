// DRAFT translation written by developers (AI-assisted). Must be reviewed by a native speaker before release.
import type en from './en';
import type { Dict } from '../../types';

const fr: Dict<typeof en> = {
  title: 'Trouver un médecin',
  description: 'Cherchez par nom ou spécialité, puis prenez rendez-vous sur place ou par vidéo.',
  search: 'Rechercher',
  searchPlaceholder: 'Médecin, spécialité ou établissement',
  specialty: 'Spécialité',
  allSpecialties: 'Toutes les spécialités',
  availableOn: 'Disponible ce jour-là',
  errLoad: 'Impossible de charger la liste des médecins.',
  loadingDoctors: 'Chargement des médecins…',
  found: 'Médecins trouvés : {count}',
  book: 'Prendre rendez-vous',
  clearFilters: 'Effacer tous les filtres',
  noMatchQuery: 'Aucun médecin ne correspond à « {query} ».',
  noMatchQueryIn: 'Aucun médecin ne correspond à « {query} » en {specialty}.',
  noDoctors: 'Aucun médecin trouvé. Essayez un autre jour ou effacez les filtres.',
};
export default fr;
