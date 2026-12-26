import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { CHANCE } from '../chance/course';
import { ChancePage } from '../chance/page';
import { WIDGETS as CHANCE_WIDGETS } from '../chance/widgets';
import { checkSection } from '../course/check-section';
import type { Widgets } from '../course/section-page';
import { resetCourseCache } from '../course/store';
import { asksOf, placed, type Course } from '../course/types';
import { RANDOM_VARIABLES } from '../random-variables/course';
import { RandomVariablesPage } from '../random-variables/page';
import { WIDGETS as VARIABLE_WIDGETS } from '../random-variables/widgets';
import { LIMITS } from '../limits/course';
import { LimitsPage } from '../limits/page';
import { WIDGETS as LIMITS_WIDGETS } from '../limits/widgets';
import { DATA } from '../data/course';
import { DataPage } from '../data/page';
import { WIDGETS as DATA_WIDGETS } from '../data/widgets';
import { PROCESSES } from '../processes/course';
import { ProcessesPage } from '../processes/page';
import { WIDGETS as PROCESSES_WIDGETS } from '../processes/widgets';
import { RIGOUR } from '../rigour/course';
import { RigourPage } from '../rigour/page';
import { WIDGETS as RIGOUR_WIDGETS } from '../rigour/widgets';
import { ITO } from '../ito/course';
import { ItoPage } from '../ito/page';
import { WIDGETS as ITO_WIDGETS } from '../ito/widgets';
import { CONTRACTS } from '../contracts/course';
import { ContractsPage } from '../contracts/page';
import { WIDGETS as CONTRACTS_WIDGETS } from '../contracts/widgets';
import { PRICING_OPTIONS } from '../pricing-options/course';
import { PricingPage } from '../pricing-options/page';
import { WIDGETS as PRICING_OPTIONS_WIDGETS } from '../pricing-options/widgets';
import { GREEKS } from '../greeks/course';
import { GreeksPage } from '../greeks/page';
import { WIDGETS as GREEKS_WIDGETS } from '../greeks/widgets';
import { VOLATILITY_COURSE } from '../volatility-course/course';
import { VolatilityCoursePage } from '../volatility-course/page';
import { WIDGETS as VOLATILITY_COURSE_WIDGETS } from '../volatility-course/widgets';
import { BEYOND } from '../beyond/course';
import { BeyondPage } from '../beyond/page';
import { WIDGETS as BEYOND_WIDGETS } from '../beyond/widgets';
import { RISK } from '../risk/course';
import { RiskPage } from '../risk/page';
import { WIDGETS as RISK_WIDGETS } from '../risk/widgets';
import { MACHINES } from '../machines/course';
import { MachinesPage } from '../machines/page';
import { WIDGETS as MACHINES_WIDGETS } from '../machines/widgets';
import { CROWDS } from '../crowds-course/course';
import { CrowdsCoursePage } from '../crowds-course/page';
import { WIDGETS as CROWDS_WIDGETS } from '../crowds-course/widgets';
import { BOOK } from '../book/course';
import { BookPage } from '../book/page';
import { WIDGETS as BOOK_WIDGETS } from '../book/widgets';
import { EXECUTION } from '../execution/course';
import { ExecutionPage } from '../execution/page';
import { WIDGETS as EXECUTION_WIDGETS } from '../execution/widgets';
import { SEVERAL_VARIABLES } from '../several-variables/course';
import { SeveralVariablesPage } from '../several-variables/page';
import { WIDGETS as SEVERAL_WIDGETS } from '../several-variables/widgets';
import { SyllabusPage } from './syllabus-page';
import { LIVE, LIVE_COUNT, PARTS, TOPICS, topicsOf } from './topics';

const COURSES: readonly { course: Course; widgets: Widgets; page: ReactElement }[] = [
  { course: CHANCE, widgets: CHANCE_WIDGETS, page: <ChancePage /> },
  { course: RANDOM_VARIABLES, widgets: VARIABLE_WIDGETS, page: <RandomVariablesPage /> },
  { course: SEVERAL_VARIABLES, widgets: SEVERAL_WIDGETS, page: <SeveralVariablesPage /> },
  { course: EXECUTION, widgets: EXECUTION_WIDGETS, page: <ExecutionPage /> },
  { course: BOOK, widgets: BOOK_WIDGETS, page: <BookPage /> },
  { course: CROWDS, widgets: CROWDS_WIDGETS, page: <CrowdsCoursePage /> },
  { course: MACHINES, widgets: MACHINES_WIDGETS, page: <MachinesPage /> },
  { course: RISK, widgets: RISK_WIDGETS, page: <RiskPage /> },
  { course: BEYOND, widgets: BEYOND_WIDGETS, page: <BeyondPage /> },
  { course: VOLATILITY_COURSE, widgets: VOLATILITY_COURSE_WIDGETS, page: <VolatilityCoursePage /> },
  { course: GREEKS, widgets: GREEKS_WIDGETS, page: <GreeksPage /> },
  { course: PRICING_OPTIONS, widgets: PRICING_OPTIONS_WIDGETS, page: <PricingPage /> },
  { course: CONTRACTS, widgets: CONTRACTS_WIDGETS, page: <ContractsPage /> },
  { course: ITO, widgets: ITO_WIDGETS, page: <ItoPage /> },
  { course: RIGOUR, widgets: RIGOUR_WIDGETS, page: <RigourPage /> },
  { course: PROCESSES, widgets: PROCESSES_WIDGETS, page: <ProcessesPage /> },
  { course: DATA, widgets: DATA_WIDGETS, page: <DataPage /> },
  { course: LIMITS, widgets: LIMITS_WIDGETS, page: <LimitsPage /> },
];

beforeEach(() => {
  localStorage.clear();
  resetCourseCache();
});

describe('the syllabus', () => {
  it('has 142 topics and counts the live ones', () => {
    expect(TOPICS).toHaveLength(142);
    // Every address belongs to a real topic.
    expect(LIVE_COUNT).toBe(Object.keys(LIVE).length);
    render(<SyllabusPage />, { wrapper: MemoryRouter });
    expect(screen.getByRole('progressbar', { name: 'Syllabus built so far' })).toHaveAttribute(
      'aria-valuenow',
      String(LIVE_COUNT),
    );
    expect(screen.queryAllByText('Soon')).toHaveLength(142 - LIVE_COUNT);
  });

  it.each(COURSES.map((c) => [c.course.id, c.course] as const))(
    'opens exactly the finished topics of %s, at their first section',
    (id, course) => {
      const part = PARTS.find((p) => p.id === id);
      const live = part ? topicsOf(part).filter((t) => t.to?.startsWith(`/learn/${id}/`)) : [];
      expect(live.map((t) => [`${t.n} ${t.name}`, t.to])).toEqual(
        course.parts.map((p) => [p.name, `/learn/${id}/${p.sections[0]?.id}`]),
      );
    },
  );
});

describe.each(COURSES)('$course.title', ({ course, widgets, page }) => {
  const all = placed(course);
  const open = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={`/learn/${course.id}`} element={page} />
          <Route path={`/learn/${course.id}/:section`} element={page} />
        </Routes>
      </MemoryRouter>,
    );

  it('lists its sections, each with its own id', () => {
    expect(new Set(all.map((p) => p.section.id)).size).toBe(all.length);
    open(`/learn/${course.id}`);
    for (const { section } of all)
      expect(screen.getByRole('link', { name: new RegExp(section.title) })).toHaveAttribute(
        'href',
        `/learn/${course.id}/${section.id}`,
      );
  });

  it.each(all.map((p) => [p.section.id, p.section] as const))(
    '%s is complete and opens with everything shown',
    async (id, s) => {
      checkSection(s, widgets);
      expect(s.problems.length).toBeGreaterThanOrEqual(5);
      localStorage.setItem(
        'nexingale.course.v1',
        JSON.stringify(Object.fromEntries(asksOf(course.id, s).map((k) => [k, 'self']))),
      );
      resetCourseCache();
      open(`/learn/${course.id}/${id}`);
      expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(s.title);
    },
  );
});
