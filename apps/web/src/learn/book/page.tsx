import { PartPage } from '../syllabus/part-page';
import { BOOK } from './course';
import { WIDGETS } from './widgets';

export const BookPage = () => <PartPage course={BOOK} widgets={WIDGETS} />;
