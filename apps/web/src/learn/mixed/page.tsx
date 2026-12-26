import { PartPage } from '../syllabus/part-page';
import { MIXED } from './course';
import { WIDGETS } from './widgets';

export const MixedPage = () => (
  <PartPage
    course={MIXED}
    widgets={WIDGETS}
    lead="Results come in ten days, and options are dear. You find the idea, test it, price it, size it, trade it, hedge it and live through the night. Your choices stay with you to the end."
  />
);
