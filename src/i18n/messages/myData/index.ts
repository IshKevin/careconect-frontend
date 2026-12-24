import type { Messages } from '../../types';
import en from './en';
import rw from './rw';
import fr from './fr';

const messages: Messages<typeof en> = { en, rw, fr };
export default messages;
